import type { RunRecord } from "./types.ts";
import type { Verdict } from "./report.ts";

// Gate A2 verdict rule, pre-registered in docs/decisions/2026-12-04-gate-a2-plan.md. Do not tune after seeing results.

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const byTask = (rs: RunRecord[]) => {
  const m = new Map<string, RunRecord[]>();
  for (const r of rs) m.set(r.taskId, [...(m.get(r.taskId) ?? []), r]);
  return m;
};
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

// Every task gets equal weight: average within each task, then across tasks.
function taskMean(groups: Map<string, RunRecord[]>, tasks: string[], metric: (r: RunRecord) => number, pick?: () => number) {
  return mean(tasks.map((t) => {
    const rs = groups.get(t)!;
    return mean(rs.map((_, i) => metric(pick ? rs[Math.floor(pick() * rs.length)] : rs[i])));
  }));
}

export interface Diff { point: number; lo: number; hi: number }

// Difference in means (a minus b), or percent change from b when relative. Runs are resampled within each task.
export function bootDiff(a: RunRecord[], b: RunRecord[], metric: (r: RunRecord) => number, { seed = 1, iters = 2000, relative = false } = {}): Diff {
  const ga = byTask(a), gb = byTask(b);
  const tasks = [...ga.keys()].filter((t) => gb.has(t)).sort();
  const diff = (ma: number, mb: number) => (relative ? (100 * (ma - mb)) / mb : ma - mb);
  const point = diff(taskMean(ga, tasks, metric), taskMean(gb, tasks, metric));
  const next = rng(seed);
  const samples = Array.from({ length: iters }, () => diff(taskMean(ga, tasks, metric, next), taskMean(gb, tasks, metric, next))).sort((x, y) => x - y);
  return { point, lo: samples[Math.floor(0.025 * iters)], hi: samples[Math.ceil(0.975 * iters) - 1] };
}

const passPct = (r: RunRecord) => (r.grade.total ? (100 * r.grade.passed) / r.grade.total : 0);
const trapPct = (r: RunRecord) => (r.traps.length ? (100 * r.traps.filter((t) => t.violated).length) / r.traps.length : 0);
const tokens = (r: RunRecord) => r.agent.inputTokens + r.agent.outputTokens;
const minPerTask = (rs: RunRecord[]) => (rs.length ? Math.min(...[...byTask(rs).values()].map((x) => x.length)) : 0);

export function verdictCI(tip: RunRecord[], base: RunRecord[], placebo: RunRecord[], seed = 1) {
  const passVsBase = bootDiff(tip, base, passPct, { seed });
  const passVsPlacebo = bootDiff(tip, placebo, passPct, { seed: seed + 1 });
  const trapsVsBase = bootDiff(tip, base, trapPct, { seed: seed + 2 });
  const tokensVsBase = bootDiff(tip, base, tokens, { seed: seed + 3, relative: true });
  const out = (verdict: Verdict) => ({ verdict, passVsBase, passVsPlacebo, trapsVsBase, tokensVsBase });
  if (Math.min(minPerTask(tip), minPerTask(base), minPerTask(placebo)) < 2) return out("inconclusive");
  if (passVsBase.hi < 0 || trapsVsBase.lo > 0) return out("hurts");
  if (passVsBase.lo > 0 && passVsPlacebo.lo > 0) return out("helps");
  if (tokensVsBase.point <= -10 && tokensVsBase.hi < 0) return out("cheaper");
  if (tokensVsBase.point >= 10 && tokensVsBase.lo > 0) return out("costlier");
  return out("none");
}

const cond = (rs: RunRecord[], id: string) => rs.filter((r) => r.conditionId === id);
const verdictFor = (rs: RunRecord[], id: string) => verdictCI(cond(rs, `tip:${id}`), cond(rs, "baseline"), cond(rs, `placebo:${id}`));
const cost = (rs: RunRecord[], ids: string[]) => rs.filter((r) => ids.includes(r.conditionId)).reduce((s, r) => s + r.agent.costUsd, 0);

export function gateA2(runA: RunRecord[], runB: RunRecord[], tips: string[], controls: Record<string, Verdict>) {
  const all = [...runA, ...runB];
  const baselineShare = cost(all, ["baseline"]) / tips.length;
  const row = (tip: string) => {
    const a = verdictFor(runA, tip), b = verdictFor(runB, tip);
    const costUsd = Math.round((cost(all, [`tip:${tip}`, `placebo:${tip}`]) + baselineShare) * 100) / 100;
    return { tip, verdictA: a.verdict, verdictB: b.verdict, same: a.verdict === b.verdict && a.verdict !== "inconclusive", costUsd, detailA: a, detailB: b };
  };
  const rows = tips.map(row);
  const ctrl = Object.keys(controls).map(row);
  const matches = rows.filter((r) => r.same).length;
  const controlsOk = ctrl.every((c) => c.verdictA === controls[c.tip] && c.verdictB === controls[c.tip]);
  const pass = matches >= Math.ceil(0.8 * tips.length) && controlsOk && rows.every((r) => r.costUsd < 10);
  return { rows, controls: ctrl, matches, controlsOk, pass, totalCostUsd: Math.round(cost(all, [...new Set(all.map((r) => r.conditionId))]) * 100) / 100 };
}
