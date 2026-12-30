import { summarize, verdict, type Verdict } from "./report.ts";
import type { RunRecord } from "./types.ts";

// Gate A (docs/decisions/2026-12-02-venture-council-replex.md): run the Lab twice, independently.
// Pass if at least 80% of tips (4 of 5) get the same verdict both times and every tip costs under $10.
// Decided before results: "inconclusive" twice is not a match, since it says nothing about stability.
export const MAX_COST_PER_TIP = 10;

function verdicts(records: RunRecord[], tips: string[]): Map<string, Verdict> {
  const s = summarize(records);
  return new Map(tips.map((id) => {
    const tip = s.get(`tip:${id}`), base = s.get("baseline"), placebo = s.get(`placebo:${id}`);
    return [id, tip && base && placebo ? verdict(tip, base, placebo).verdict : "inconclusive"];
  }));
}

const cost = (rs: RunRecord[], ids: string[]) => rs.filter((r) => ids.includes(r.conditionId)).reduce((s, r) => s + r.agent.costUsd, 0);

export function gateA(runA: RunRecord[], runB: RunRecord[], tips: string[]) {
  const a = verdicts(runA, tips), b = verdicts(runB, tips);
  const all = [...runA, ...runB];
  const baselineShare = cost(all, ["baseline"]) / tips.length;
  const rows = tips.map((tip) => {
    const verdictA = a.get(tip)!, verdictB = b.get(tip)!;
    const costUsd = Math.round((cost(all, [`tip:${tip}`, `placebo:${tip}`]) + baselineShare) * 100) / 100;
    return { tip, verdictA, verdictB, same: verdictA === verdictB && verdictA !== "inconclusive", costUsd };
  });
  const matches = rows.filter((r) => r.same).length;
  const pass = matches >= Math.ceil(0.8 * tips.length) && rows.every((r) => r.costUsd < MAX_COST_PER_TIP);
  return { rows, matches, pass, totalCostUsd: Math.round(cost(all, [...new Set(all.map((r) => r.conditionId))]) * 100) / 100 };
}
