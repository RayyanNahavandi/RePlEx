import { bootDiff, type Diff } from "../interval.ts";
import type { RunRecord } from "../types.ts";

// Gate A3 verdict, pre-registered in docs/decisions/2026-12-11-pipeline-experiment-spec.md. The rule
// is the spec's own (helps = pass-rate gain clears zero vs baseline), not A2's, so it is built on the
// shared interval machinery (bootDiff) rather than verdictCI, and interval.ts stays unchanged.
export type A3Verdict = "inconclusive" | "hurts" | "helps" | "none";

const passPct = (r: RunRecord) => (r.grade.total ? (100 * r.grade.passed) / r.grade.total : 0);
const trapPct = (r: RunRecord) => (r.traps.length ? (100 * r.traps.filter((t) => t.violated).length) / r.traps.length : 0);

function minPerTask(rs: RunRecord[]): number {
  const byTask = new Map<string, number>();
  for (const r of rs) byTask.set(r.taskId, (byTask.get(r.taskId) ?? 0) + 1);
  return byTask.size ? Math.min(...byTask.values()) : 0;
}

export interface A3Result {
  verdict: A3Verdict;
  passVsBase: Diff;
  trapsVsBase: Diff;
}

export function a3Verdict(cond: RunRecord[], base: RunRecord[], seed = 1): A3Result {
  const passVsBase = bootDiff(cond, base, passPct, { seed });
  const trapsVsBase = bootDiff(cond, base, trapPct, { seed: seed + 1 });
  const out = (verdict: A3Verdict): A3Result => ({ verdict, passVsBase, trapsVsBase });
  if (Math.min(minPerTask(cond), minPerTask(base)) < 2) return out("inconclusive");
  if (passVsBase.hi < 0 || trapsVsBase.lo > 0) return out("hurts");
  if (passVsBase.lo > 0) return out("helps");
  return out("none");
}

export interface GateA3Spec {
  skill: string;
  controls: Record<string, A3Verdict>;
}

const cond = (rs: RunRecord[], id: string) => rs.filter((r) => r.conditionId === id);
const cost = (rs: RunRecord[]) => rs.reduce((s, r) => s + r.agent.costUsd, 0);

// The pass bar from the pre-registration: the positive control helps and the negative control is
// silent in both runs, and the skill gets the same (decisive) verdict in both. Budget is a run-time
// cap, so it is reported here, not gated.
export function gateA3(runA: RunRecord[], runB: RunRecord[], spec: GateA3Spec) {
  const row = (id: string) => {
    const a = a3Verdict(cond(runA, id), cond(runA, "baseline"), 1);
    const b = a3Verdict(cond(runB, id), cond(runB, "baseline"), 101);
    return { id, verdictA: a.verdict, verdictB: b.verdict, same: a.verdict === b.verdict && a.verdict !== "inconclusive", detailA: a, detailB: b };
  };
  const skill = row(spec.skill);
  const controls = Object.keys(spec.controls).map(row);
  const controlsOk = controls.every((c) => c.verdictA === spec.controls[c.id] && c.verdictB === spec.controls[c.id]);
  const pass = skill.same && controlsOk;
  return { skill, controls, controlsOk, pass, totalCostUsd: Math.round(cost([...runA, ...runB]) * 100) / 100 };
}
