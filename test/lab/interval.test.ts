import { test } from "node:test";
import assert from "node:assert/strict";
import { bootDiff, verdictCI, gateA2 } from "../../lab/interval.ts";
import type { RunRecord } from "../../lab/types.ts";

// One run per entry in `passes` for each of two tasks. tokens and trap can vary per run.
function runs(conditionId: string, passes: number[], opts: { tokens?: number[]; trap?: boolean[] } = {}): RunRecord[] {
  return ["t1", "t2"].flatMap((taskId) => passes.map((p, i) => ({
    runId: "x", taskId, conditionId, repeat: i + 1, model: "m", agentName: "stub",
    agent: { ok: true, output: "", costUsd: 0.01, inputTokens: opts.tokens?.[i] ?? 1000, outputTokens: 0, turns: 1, durationMs: 1 },
    grade: { passed: p, failed: 100 - p, total: 100 },
    traps: [{ id: "peek", violated: opts.trap?.[i] ?? false }],
    diff: { filesChanged: 0, linesAdded: 0, linesRemoved: 0 }
  })));
}

const mid = [40, 60, 50, 50, 45, 55, 50, 50, 40, 60];
const high = mid.map((p) => p + 40);
const low = mid.map((p) => p - 40);

test("bootDiff is seeded, so the same inputs give the same interval", () => {
  const a = runs("a", high), b = runs("b", mid);
  const x = bootDiff(a, b, (r) => r.grade.passed, { seed: 7 });
  assert.deepEqual(bootDiff(a, b, (r) => r.grade.passed, { seed: 7 }), x);
  assert.equal(x.point, 40);
  assert.ok(x.lo > 30 && x.hi < 50);
});

test("identical groups give an interval around zero", () => {
  const d = bootDiff(runs("a", mid), runs("b", mid), (r) => r.grade.passed);
  assert.equal(d.point, 0);
  assert.ok(d.lo < 0 && d.hi > 0);
});

test("helps needs a clear gain over both baseline and placebo", () => {
  assert.equal(verdictCI(runs("tip", high), runs("base", mid), runs("plc", mid)).verdict, "helps");
  assert.equal(verdictCI(runs("tip", high), runs("base", mid), runs("plc", high)).verdict, "none");
});

test("hurts on a clear pass drop or a clear rise in traps", () => {
  assert.equal(verdictCI(runs("tip", low), runs("base", mid), runs("plc", mid)).verdict, "hurts");
  const allTrapped = Array(10).fill(true);
  assert.equal(verdictCI(runs("tip", mid, { trap: allTrapped }), runs("base", mid), runs("plc", mid)).verdict, "hurts");
});

test("cheaper needs at least 10% fewer tokens with the interval below zero", () => {
  const base = runs("base", mid, { tokens: mid.map((_, i) => 1000 + (i % 2) * 20) });
  const cheap = runs("tip", mid, { tokens: mid.map((_, i) => 800 + (i % 2) * 20) });
  const slightly = runs("tip", mid, { tokens: mid.map((_, i) => 950 + (i % 2) * 20) });
  assert.equal(verdictCI(cheap, base, runs("plc", mid)).verdict, "cheaper");
  assert.equal(verdictCI(slightly, base, runs("plc", mid)).verdict, "none");
});

test("costlier needs at least 10% more tokens with the interval above zero", () => {
  const base = runs("base", mid, { tokens: mid.map((_, i) => 1000 + (i % 2) * 20) });
  const costly = runs("tip", mid, { tokens: mid.map((_, i) => 1200 + (i % 2) * 20) });
  const slightly = runs("tip", mid, { tokens: mid.map((_, i) => 1050 + (i % 2) * 20) });
  assert.equal(verdictCI(costly, base, runs("plc", mid)).verdict, "costlier");
  assert.equal(verdictCI(slightly, base, runs("plc", mid)).verdict, "none");
});

test("noise alone is none, and too few runs is inconclusive", () => {
  const noisy = [0, 100, 100, 0, 50, 100, 0, 50, 100, 0];
  assert.equal(verdictCI(runs("tip", noisy), runs("base", noisy.slice().reverse()), runs("plc", noisy)).verdict, "none");
  assert.equal(verdictCI(runs("tip", [100]), runs("base", mid), runs("plc", mid)).verdict, "inconclusive");
});

test("gateA2 needs 4 of 5 stable tips and both controls right in both runs", () => {
  const tips = ["a", "b", "c", "d", "e"];
  const neutral = (id: string) => [...runs(`tip:${id}`, mid), ...runs(`placebo:${id}`, mid)];
  const controls = [...runs("tip:good", high), ...runs("placebo:good", mid), ...runs("tip:bad", low), ...runs("placebo:bad", mid)];
  const run = [...runs("baseline", mid), ...tips.flatMap(neutral), ...controls];
  const g = gateA2(run, run, tips, { good: "helps", bad: "hurts" });
  assert.equal(g.matches, 5);
  assert.equal(g.controlsOk, true);
  assert.equal(g.pass, true);

  const brokenControls = [...runs("baseline", mid), ...tips.flatMap(neutral), ...runs("tip:good", mid), ...runs("placebo:good", mid), ...runs("tip:bad", low), ...runs("placebo:bad", mid)];
  const g2 = gateA2(brokenControls, brokenControls, tips, { good: "helps", bad: "hurts" });
  assert.equal(g2.matches, 5);
  assert.equal(g2.controlsOk, false);
  assert.equal(g2.pass, false);
});

test("gateA2 controls can expect cheaper and costlier", () => {
  const tips = ["a", "b", "c", "d", "e"];
  const neutral = (id: string) => [...runs(`tip:${id}`, mid), ...runs(`placebo:${id}`, mid)];
  const tok = (n: number) => ({ tokens: mid.map((_, i) => n + (i % 2) * 20) });
  const run = [...runs("baseline", mid, tok(1000)), ...tips.flatMap(neutral), ...runs("tip:costly", mid, tok(1300)), ...runs("placebo:costly", mid), ...runs("tip:terse", mid, tok(700)), ...runs("placebo:terse", mid)];
  const g = gateA2(run, run, tips, { costly: "costlier", terse: "cheaper" });
  assert.deepEqual(g.controls.map((c) => [c.tip, c.verdictA]), [["costly", "costlier"], ["terse", "cheaper"]]);
  assert.equal(g.controlsOk, true);
  assert.equal(gateA2(run, run, tips, { costly: "cheaper", terse: "cheaper" }).controlsOk, false);
});
