import type { AgentAdapter, AgentResult, AgentRunOptions } from "../types.ts";

// A scripted agent for tests: no model calls, no cost unless the script reports one.
export function createStubAdapter(script: (opts: AgentRunOptions) => Partial<AgentResult> | Promise<Partial<AgentResult>>): AgentAdapter {
  return {
    name: "stub",
    async run(opts) {
      const start = Date.now();
      const r = await script(opts);
      return { ok: true, output: "", costUsd: 0, inputTokens: 0, outputTokens: 0, turns: 0, durationMs: Date.now() - start, ...r };
    }
  };
}
