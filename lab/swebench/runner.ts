import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { predictInstance, writePredictions, type Prediction, type PredictTarget } from "./predict.ts";
import { evaluate, type EvalRun } from "./evaluate.ts";
import { gradeReport, locateReport, readReport } from "./report.ts";
import { toRunRecord } from "./experiment.ts";
import type { AgentAdapter, AgentResult, Condition, Grade, RunRecord } from "../types.ts";

export interface A3Instance extends PredictTarget {
  patch: string;
  failToPass: string[];
  passToPass: string[];
}

export interface A3RunOptions {
  instances: A3Instance[];
  streams: string[];
  conditionsFor: (inst: A3Instance) => Condition[];
  adapter: AgentAdapter;
  model: string;
  outDir: string;
  budgetUsd: number;
  datasetName: string;
  harnessCommand?: string[];
  // Pull images for this platform before grading. Set on arm64 hosts, see EvaluateOptions.prePull.
  pullPlatform?: string;
  repoSource?: (inst: A3Instance) => string;
  maxTurns?: number;
  timeoutMs?: number;
  log?: (line: string) => void;
}

export interface InfraFailure {
  runId: string;
  conditionId: string;
  instanceId: string;
  reason: string;
  costUsd: number;
}

interface Predicted {
  inst: A3Instance;
  conditionId: string;
  prediction: Prediction;
  agent: AgentResult;
  diff: RunRecord["diff"];
}

const CREDIT = /limit|credit balance/i;
const OUTPUT_KEEP = 4000;

// The Gate A3 run. Phase 1 predicts, with every stream in parallel on its own share of the budget, so
// a cap that hits leaves runs A and B the same size and time drift hits both alike (as in Gate A2).
// Phase 2 grades everything that was predicted with the official harness. A run the harness couldn't
// grade is an infra failure, kept out of scoring and logged to infra.jsonl, never a silent zero.
export async function runA3(o: A3RunOptions) {
  const log = o.log ?? (() => {});
  mkdirSync(join(o.outDir, "predictions"), { recursive: true });
  const infra: InfraFailure[] = [];
  const fail = (f: InfraFailure) => {
    infra.push(f);
    appendFileSync(join(o.outDir, "infra.jsonl"), JSON.stringify(f) + "\n");
    log(`${f.runId} ${f.instanceId} ${f.conditionId} INFRA ${f.reason}`);
  };

  // Built once per instance, since the cheatsheet writes files, then shared by every stream.
  const conds = new Map(o.instances.map((i) => [i.instanceId, o.conditionsFor(i)]));
  const perStream = o.budgetUsd / o.streams.length;
  const stoppedStreams: string[] = [];
  let creditStop = false;
  let spentUsd = 0;

  const predicted = await Promise.all(o.streams.map(async (stream) => {
    const out: Predicted[] = [];
    let spent = 0;
    for (const inst of o.instances) {
      for (const cond of conds.get(inst.instanceId)!) {
        if (creditStop) return out;
        if (spent >= perStream) {
          stoppedStreams.push(stream);
          log(`${stream} stopped at its $${perStream.toFixed(2)} cap`);
          return out;
        }
        let r;
        try {
          r = await predictInstance(inst, {
            adapter: o.adapter, model: o.model, condition: cond, repoSource: o.repoSource?.(inst), maxTurns: o.maxTurns, timeoutMs: o.timeoutMs
          });
        } catch (e) {
          fail({ runId: stream, conditionId: cond.id, instanceId: inst.instanceId, reason: `predict error: ${(e as Error).message.slice(0, 200)}`, costUsd: 0 });
          continue;
        }
        const p = { inst, conditionId: cond.id, prediction: r.prediction, agent: r.agent, diff: r.diff };
        out.push(p);
        // Kept as it is made, so a crash before grading doesn't lose paid work.
        appendFileSync(join(o.outDir, "predictions", `${stream}-made.jsonl`), JSON.stringify(p) + "\n");
        spent += r.agent.costUsd;
        spentUsd += r.agent.costUsd;
        const err = r.agent.error ? ` ERR ${r.agent.error.slice(0, 80)}` : "";
        log(`${stream} ${inst.instanceId} ${cond.id} ${r.diff.filesChanged}f +${r.diff.linesAdded} ${r.agent.turns}t $${r.agent.costUsd.toFixed(4)} (stream $${spent.toFixed(2)})${err}`);
        if (!r.agent.ok && CREDIT.test(`${r.agent.output} ${r.agent.error ?? ""}`)) {
          creditStop = true;
          log(`Stopping all streams: ${r.agent.output.slice(0, 200)}`);
          return out;
        }
      }
    }
    return out;
  }));

  const records: RunRecord[] = [];
  o.streams.forEach((stream, si) => {
    const byCond = new Map<string, Predicted[]>();
    for (const p of predicted[si]) byCond.set(p.conditionId, [...(byCond.get(p.conditionId) ?? []), p]);
    for (const [conditionId, ps] of byCond) {
      const runId = `${stream}-${conditionId}`;
      // The harness skips empty patches and writes no report for them, so an agent that changed
      // nothing is scored zero here rather than mistaken for an infra failure.
      const withPatch = ps.filter((p) => p.prediction.model_patch.trim() !== "");
      let run: EvalRun | null = null;
      if (withPatch.length) {
        const predictionsPath = join(o.outDir, "predictions", `${runId}.jsonl`);
        writePredictions(predictionsPath, withPatch.map((p) => p.prediction));
        const prePull = o.pullPlatform ? { instanceIds: withPatch.map((p) => p.inst.instanceId), platform: o.pullPlatform } : undefined;
        run = evaluate({ predictionsPath, runId, datasetName: o.datasetName, command: o.harnessCommand, cwd: o.outDir, prePull });
        if (run.pullErrors.length) log(`${runId}: couldn't pull images for ${run.pullErrors.join(", ")}`);
        if (!run.ok) log(`${runId}: harness exit ${run.status}. ${run.stderr.slice(0, 200)}`);
      }
      for (const p of ps) {
        const instanceId = p.inst.instanceId;
        const targets = { failToPass: p.inst.failToPass, passToPass: p.inst.passToPass };
        let grade: Grade;
        if (p.prediction.model_patch.trim() === "") {
          grade = gradeReport(null, targets);
        } else {
          const path = locateReport(run!.runRoot, instanceId);
          const report = path ? readReport(path, instanceId) : null;
          if (!report || report.infra_failure) {
            const reason = report ? "infra_failure" : run!.ok ? "no report.json" : `harness exit ${run!.status}`;
            fail({ runId: stream, conditionId, instanceId, reason, costUsd: p.agent.costUsd });
            continue;
          }
          grade = gradeReport(report, targets);
        }
        const rec = toRunRecord({
          runId: stream, instanceId, conditionId, repeat: 1, model: o.model, agentName: o.adapter.name,
          grade, agent: { ...p.agent, output: p.agent.output.slice(0, OUTPUT_KEEP) }, diff: p.diff
        });
        records.push(rec);
        appendFileSync(join(o.outDir, `${stream}.jsonl`), JSON.stringify(rec) + "\n");
      }
    }
  });

  return { records, infra, stoppedStreams, creditStop, spentUsd };
}
