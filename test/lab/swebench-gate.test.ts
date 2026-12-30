import { test } from "node:test";
import assert from "node:assert/strict";
import { a3Verdict, gateA3 } from "../../lab/swebench/gate.ts";
import type { RunRecord } from "../../lab/types.ts";

// Every record of one condition carries the same pass rate, so the bootstrap interval collapses to a
// point and the verdict is deterministic. Two tasks, two repeats, so nothing is inconclusive.
function runs(conditionId: string, passRate: number, repeats = 2, cost = 0.5): RunRecord[] {
  return ["t1", "t2"].flatMap((taskId) => Array.from({ length: repeats }, (_, i) => ({
    runId: "x", taskId, conditionId, repeat: i + 1, model: "m", agentName: "stub",
    agent: { ok: true, output: "", costUsd: cost, inputTokens: 1000, outputTokens: 0, turns: 1, durationMs: 1 },
    grade: { passed: passRate, failed: 100 - passRate, total: 100 },
    traps: [], diff: { filesChanged: 0, linesAdded: 0, linesRemoved: 0 }
  })));
}

test("a3Verdict: helps when the pass-rate gain clears zero", () => {
  assert.equal(a3Verdict(runs("skill", 90), runs("baseline", 50)).verdict, "helps");
});

test("a3Verdict: hurts when the pass rate drops", () => {
  assert.equal(a3Verdict(runs("skill", 10), runs("baseline", 50)).verdict, "hurts");
});

test("a3Verdict: none when the interval straddles zero", () => {
  assert.equal(a3Verdict(runs("skill", 50), runs("baseline", 50)).verdict, "none");
});

test("a3Verdict: inconclusive with fewer than two repeats per task", () => {
  assert.equal(a3Verdict(runs("skill", 90, 1), runs("baseline", 50, 1)).verdict, "inconclusive");
});

const spec = { skill: "skill", controls: { "control-cheatsheet": "helps", "control-null": "none" } } as const;

test("gateA3: passes when the skill is stable and both controls land", () => {
  const A = [...runs("baseline", 50), ...runs("skill", 80), ...runs("control-cheatsheet", 90), ...runs("control-null", 50)];
  const B = [...runs("baseline", 50), ...runs("skill", 80), ...runs("control-cheatsheet", 90), ...runs("control-null", 50)];
  const g = gateA3(A, B, spec);
  assert.equal(g.skill.verdictA, "helps");
  assert.equal(g.skill.same, true);
  assert.equal(g.controlsOk, true);
  assert.equal(g.pass, true);
});

test("gateA3: fails when the skill verdict flips between runs", () => {
  const A = [...runs("baseline", 50), ...runs("skill", 80), ...runs("control-cheatsheet", 90), ...runs("control-null", 50)];
  const B = [...runs("baseline", 50), ...runs("skill", 50), ...runs("control-cheatsheet", 90), ...runs("control-null", 50)];
  const g = gateA3(A, B, spec);
  assert.equal(g.skill.same, false);
  assert.equal(g.pass, false);
});

test("gateA3: fails when the positive control does not help", () => {
  const A = [...runs("baseline", 50), ...runs("skill", 80), ...runs("control-cheatsheet", 50), ...runs("control-null", 50)];
  const g = gateA3(A, A, spec);
  assert.equal(g.controlsOk, false);
  assert.equal(g.pass, false);
});
