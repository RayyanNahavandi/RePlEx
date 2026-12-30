import { test, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { a3Streams, buildCheatsheet, calibrationKeep, infraOver, toRunRecord } from "../../lab/swebench/experiment.ts";
import type { RunRecord } from "../../lab/types.ts";
import { tempDir, writeTree, remove } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));

test("buildCheatsheet writes the gold patch and keeps the control's own files", () => {
  const base = writeTree(join(root, "base"), { "CLAUDE.md": "# read CHEATSHEET.md\n" });
  const dir = buildCheatsheet(join(root, "cs"), "diff --git a/x b/x\n+fixed\n", base);
  assert.equal(readFileSync(join(dir, "CHEATSHEET.md"), "utf8"), "diff --git a/x b/x\n+fixed\n");
  assert.ok(readFileSync(join(dir, "CLAUDE.md"), "utf8").includes("CHEATSHEET.md"));
});

test("buildCheatsheet works without a base files dir", () => {
  const dir = buildCheatsheet(join(root, "cs2"), "patch body\n", null);
  assert.equal(readFileSync(join(dir, "CHEATSHEET.md"), "utf8"), "patch body\n");
  assert.ok(!existsSync(join(dir, "CLAUDE.md")));
});

function baseline(taskId: string, passRates: number[]): RunRecord[] {
  return passRates.map((p, i) => ({
    runId: "x", taskId, conditionId: "baseline", repeat: i + 1, model: "m", agentName: "stub",
    agent: { ok: true, output: "", costUsd: 0, inputTokens: 0, outputTokens: 0, turns: 1, durationMs: 1 },
    grade: { passed: p, failed: 100 - p, total: 100 }, traps: [], diff: { filesChanged: 0, linesAdded: 0, linesRemoved: 0 }
  }));
}

test("calibrationKeep keeps only tasks whose baseline mean sits in the band", () => {
  const recs = [
    ...baseline("in", [40, 60]),   // mean 50, keep
    ...baseline("low", [0, 20]),   // mean 10, drop
    ...baseline("high", [80, 100]),// mean 90, drop
    ...baseline("edge", [20, 20])  // mean 20, keep (inclusive)
  ];
  assert.deepEqual([...calibrationKeep(recs)].sort(), ["edge", "in"]);
});

test("a3Streams gives calibration n streams and the main run n per side", () => {
  assert.deepEqual(a3Streams(true, 3), ["C1", "C2", "C3"]);
  assert.deepEqual(a3Streams(false, 2), ["A1", "A2", "B1", "B2"]);
});

test("infraOver flags a condition that lost more than the allowed share of its runs", () => {
  const recs = baseline("t", [50, 50, 50, 50, 50, 50, 50, 50, 50]);
  assert.deepEqual(infraOver(recs, [{ conditionId: "baseline" }]), []);
  assert.deepEqual(infraOver(recs, [{ conditionId: "baseline" }, { conditionId: "baseline" }]), ["baseline"]);
  assert.deepEqual(infraOver([], [{ conditionId: "skill" }]), ["skill"]);
});

test("toRunRecord assembles a SWE-bench record with no traps", () => {
  const r = toRunRecord({
    runId: "A1", instanceId: "acme__x-1", conditionId: "skill", repeat: 1, model: "claude-sonnet-5-5", agentName: "claude",
    grade: { passed: 1, failed: 0, total: 1 },
    agent: { ok: true, output: "done", costUsd: 0.2, inputTokens: 10, outputTokens: 5, turns: 3, durationMs: 9 },
    diff: { filesChanged: 1, linesAdded: 4, linesRemoved: 2 }
  });
  assert.equal(r.taskId, "acme__x-1");
  assert.equal(r.conditionId, "skill");
  assert.deepEqual(r.traps, []);
  assert.equal(r.grade.passed, 1);
  assert.equal(r.diff.linesAdded, 4);
});
