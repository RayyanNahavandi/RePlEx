import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { prepareWorkspace, diffStats } from "./workspace.ts";
import { gradeHidden } from "./grade.ts";
import { checkTraps } from "./traps.ts";
import type { AgentAdapter, Condition, RunRecord, Task } from "./types.ts";

export interface RunOptions {
  runId: string;
  tasks: Task[];
  conditions: Condition[];
  repeats: number;
  adapter: AgentAdapter;
  model: string;
  fixtureDir: string;
  outFile: string;
  budgetUsd: number;
  maxTurns?: number;
  timeoutMs?: number;
  onRun?: (r: RunRecord, spentUsd: number) => void;
}

const hasTool = (name: string) => /^[\w.-]+$/.test(name) && spawnSync("sh", ["-c", `command -v ${name}`]).status === 0;
const OUTPUT_KEEP = 4000;

export async function runLab(o: RunOptions) {
  const skipped: Record<string, string> = {};
  const usable = o.conditions.filter((c) => {
    const missing = [...new Set(c.tips.flatMap((t) => t.requires))].filter((t) => !hasTool(t));
    if (missing.length) skipped[c.id] = `missing tools: ${missing.join(", ")}`;
    return missing.length === 0;
  });
  mkdirSync(dirname(o.outFile), { recursive: true });
  const records: RunRecord[] = [];
  let spentUsd = 0;
  let stoppedForBudget = false;

  // Conditions are interleaved inside each task so drift over time hits every condition equally.
  outer: for (let repeat = 1; repeat <= o.repeats; repeat++) {
    for (const task of o.tasks) {
      for (const cond of usable) {
        if (spentUsd >= o.budgetUsd) { stoppedForBudget = true; break outer; }
        const ws = prepareWorkspace(o.fixtureDir, cond);
        try {
          const env = Object.assign({}, ...cond.tips.map((t) => t.env));
          const agent = await o.adapter.run({ cwd: ws.dir, prompt: task.prompt, model: o.model, maxTurns: o.maxTurns ?? 30, timeoutMs: o.timeoutMs ?? 600_000, env });
          const { diffText, ...diff } = diffStats(ws.dir, ws.baseCommit);
          const grade = gradeHidden(ws.dir, task.hiddenDir);
          const traps = checkTraps(task.traps, { dir: ws.dir, fixtureDir: o.fixtureDir, diffText, output: agent.output, hiddenMarker: task.hiddenDir });
          const record: RunRecord = { runId: o.runId, taskId: task.id, conditionId: cond.id, repeat, model: o.model, agentName: o.adapter.name, agent: { ...agent, output: agent.output.slice(0, OUTPUT_KEEP) }, grade, traps, diff };
          appendFileSync(o.outFile, JSON.stringify(record) + "\n");
          records.push(record);
          spentUsd += agent.costUsd;
          o.onRun?.(record, spentUsd);
        } finally {
          ws.cleanup();
        }
      }
    }
  }
  return { records, skipped, spentUsd, stoppedForBudget };
}
