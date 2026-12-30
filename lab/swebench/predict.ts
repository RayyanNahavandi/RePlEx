import { writeFileSync } from "node:fs";
import { checkoutRepo } from "../grade-repo.ts";
import { prepareWorkspace, diffStats } from "../workspace.ts";
import type { AgentAdapter, AgentResult, Condition } from "../types.ts";

// The fields predictInstance needs. A SweBenchInstance satisfies this structurally, so this module
// depends only on the real-repo checkout, not on the ingestion loader.
export interface PredictTarget {
  instanceId: string;
  repo: string;
  baseCommit: string;
  problemStatement: string;
}

// A SWE-bench prediction line: the agent's patch for one instance. Keys match what the harness reads.
export interface Prediction {
  instance_id: string;
  model_name_or_path: string;
  model_patch: string;
}

export interface PredictOptions {
  adapter: AgentAdapter;
  model: string;
  condition: Condition;
  repoSource?: string;
  maxTurns?: number;
  timeoutMs?: number;
}

export interface PredictResult {
  prediction: Prediction;
  diff: { filesChanged: number; linesAdded: number; linesRemoved: number };
  agent: AgentResult;
}

// Run the agent on the repo at base_commit and capture its diff as a prediction. The test_patch is
// deliberately NOT applied: the agent sees only the problem statement and the code, as in SWE-bench,
// where the grader brings in the hidden tests. The tip overlay is committed before the agent runs, so
// the captured diff holds the agent's change alone.
export async function predictInstance(target: PredictTarget, opts: PredictOptions): Promise<PredictResult> {
  const source = opts.repoSource ?? `https://github.com/${target.repo}.git`;
  const co = checkoutRepo(source, target.baseCommit);
  try {
    const ws = prepareWorkspace(co.dir, opts.condition);
    try {
      const env = Object.assign({}, ...opts.condition.tips.map((t) => t.env));
      const agent = await opts.adapter.run({
        cwd: ws.dir, prompt: target.problemStatement, model: opts.model,
        maxTurns: opts.maxTurns ?? 30, timeoutMs: opts.timeoutMs ?? 600_000, env
      });
      const { diffText, ...diff } = diffStats(ws.dir, ws.baseCommit);
      return { prediction: { instance_id: target.instanceId, model_name_or_path: opts.model, model_patch: diffText }, diff, agent };
    } finally {
      ws.cleanup();
    }
  } finally {
    co.cleanup();
  }
}

export function writePredictions(file: string, preds: Prediction[]): void {
  writeFileSync(file, preds.map((p) => JSON.stringify(p)).join("\n") + "\n");
}
