import { test } from "node:test";
import assert from "node:assert/strict";
import { gateA } from "../../lab/gate-a.ts";
import type { RunRecord } from "../../lab/types.ts";

// Two tasks x two repeats per condition, so no verdict is inconclusive unless a condition is missing.
function runs(conditionId: string, passRate: number, tokens = 1000, cost = 0.5): RunRecord[] {
  return ["t1", "t2"].flatMap((taskId) => [1, 2].map((repeat) => ({
    runId: "x", taskId, conditionId, repeat, model: "m", agentName: "stub",
    agent: { ok: true, output: "", costUsd: cost, inputTokens: tokens, outputTokens: 0, turns: 1, durationMs: 1 },
    grade: { passed: passRate, failed: 100 - passRate, total: 100 },
    traps: [], diff: { filesChanged: 0, linesAdded: 0, linesRemoved: 0 }
  })));
}

const tips = ["a", "b", "c", "d", "e"];
const neutral = (id: string) => [...runs(`tip:${id}`, 50), ...runs(`placebo:${id}`, 50)];

test("passes when at least 4 of 5 tips repeat their verdict and each costs under $10", () => {
  const A = [...runs("baseline", 50), ...tips.flatMap(neutral)];
  const B = [...runs("baseline", 50), ...tips.slice(0, 4).flatMap(neutral), ...runs("tip:e", 90), ...runs("placebo:e", 50)];
  const g = gateA(A, B, tips);
  assert.equal(g.rows.find((r) => r.tip === "e")!.same, false);
  assert.equal(g.rows.find((r) => r.tip === "a")!.verdictA, "none");
  assert.equal(g.matches, 4);
  assert.equal(g.pass, true);
});

test("fails when two tips flip", () => {
  const A = [...runs("baseline", 50), ...tips.flatMap(neutral)];
  const B = [...runs("baseline", 50), ...tips.slice(0, 3).flatMap(neutral), ...["d", "e"].flatMap((id) => [...runs(`tip:${id}`, 10), ...runs(`placebo:${id}`, 50)])];
  assert.equal(gateA(A, B, tips).pass, false);
});

test("inconclusive twice does not count as a match", () => {
  const A = [...runs("baseline", 50), ...tips.slice(0, 4).flatMap(neutral)];
  const g = gateA(A, A, tips);
  const e = g.rows.find((r) => r.tip === "e")!;
  assert.equal(e.verdictA, "inconclusive");
  assert.equal(e.same, false);
  assert.equal(g.matches, 4);
});

test("cost per tip is its tip and placebo runs plus a share of baseline, across both runs", () => {
  const A = [...runs("baseline", 50, 1000, 0.5), ...tips.flatMap(neutral)];
  const g = gateA(A, A, tips);
  // tip + placebo: 2 x 4 runs x $0.50 per run set, twice; baseline: 4 x $0.50 twice, split 5 ways
  assert.equal(g.rows[0].costUsd, 8 + 4 / 5);
  assert.equal(g.pass, true);
  const pricey = gateA(A.map((r) => ({ ...r, agent: { ...r.agent, costUsd: 1 } })), A, tips);
  assert.equal(pricey.pass, false);
});
