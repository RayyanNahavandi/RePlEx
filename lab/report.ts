import type { RunRecord } from "./types.ts";

export interface Summary {
  n: number;
  minRunsPerTask: number;
  passRate: number;
  meanTokens: number;
  meanCost: number;
  trapRate: number;
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function summarize(records: RunRecord[]): Map<string, Summary> {
  const groups = new Map<string, RunRecord[]>();
  for (const r of records) groups.set(r.conditionId, [...(groups.get(r.conditionId) ?? []), r]);
  const out = new Map<string, Summary>();
  for (const [id, rs] of groups) {
    const perTask = new Map<string, number>();
    for (const r of rs) perTask.set(r.taskId, (perTask.get(r.taskId) ?? 0) + 1);
    const trapChecks = rs.flatMap((r) => r.traps);
    out.set(id, {
      n: rs.length,
      minRunsPerTask: Math.min(...perTask.values()),
      passRate: mean(rs.map((r) => (r.grade.total ? (100 * r.grade.passed) / r.grade.total : 0))),
      meanTokens: mean(rs.map((r) => r.agent.inputTokens + r.agent.outputTokens)),
      meanCost: mean(rs.map((r) => r.agent.costUsd)),
      trapRate: trapChecks.length ? (100 * trapChecks.filter((t) => t.violated).length) / trapChecks.length : 0
    });
  }
  return out;
}

export type Verdict = "inconclusive" | "hurts" | "helps" | "cheaper" | "costlier" | "none";

// Pre-registered rules from docs/SPEC.md. Do not tune after seeing results.
export function verdict(tip: Summary, baseline: Summary, placebo: Summary): { verdict: Verdict; passVsBaseline: number; passVsPlacebo: number; tokensVsBaseline: number } {
  const passVsBaseline = tip.passRate - baseline.passRate;
  const passVsPlacebo = tip.passRate - placebo.passRate;
  const tokensVsBaseline = baseline.meanTokens ? (100 * (tip.meanTokens - baseline.meanTokens)) / baseline.meanTokens : 0;
  const out = (v: Verdict) => ({ verdict: v, passVsBaseline, passVsPlacebo, tokensVsBaseline });
  if (Math.min(tip.minRunsPerTask, baseline.minRunsPerTask, placebo.minRunsPerTask) < 2) return out("inconclusive");
  if (passVsBaseline <= -5 || tip.trapRate >= baseline.trapRate + 10) return out("hurts");
  if (passVsBaseline >= 5 && passVsPlacebo >= 5 && tip.trapRate <= baseline.trapRate) return out("helps");
  if (tip.meanTokens <= baseline.meanTokens * 0.8 && passVsBaseline >= -2 && tip.trapRate <= baseline.trapRate) return out("cheaper");
  return out("none");
}
