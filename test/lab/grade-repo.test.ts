import { test, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseTap, checkoutRepo, gradeRepo } from "../../lab/grade-repo.ts";
import { prepareWorkspace, diffStats } from "../../lab/workspace.ts";
import type { RepoTask } from "../../lab/types.ts";
import { tempDir, remove, gitRepo, MATH_BUGGY, MATH_FIXED, MATH_TESTS, REPO_PKG } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));

// A mined repo: commit A is the base (mul buggy, its test failing); commit B is the real fix. A task
// checks out A, lets the agent fix it, and grades against the repo's own test command.
const [baseCommit] = gitRepo(join(root, "repo"), [
  { msg: "base: mul is buggy", files: { "math.mjs": MATH_BUGGY, "math.test.mjs": MATH_TESTS, "package.json": REPO_PKG } },
  { msg: "fix: mul multiplies", files: { "math.mjs": MATH_FIXED } }
]);
const repoDir = join(root, "repo");
const task: RepoTask = {
  id: "fix-mul", title: "Fix mul", prompt: "mul() is wrong, fix it.",
  repoDir, baseCommit, testCmd: ["node", "--test", "--test-reporter=tap", "math.test.mjs"],
  failToPass: ["mul"], passToPass: ["add"]
};

test("parseTap maps each test name to pass or fail", () => {
  const tap = "TAP version 13\n# Subtest: add\nok 1 - add\n# Subtest: mul\nnot ok 2 - mul\n  ---\n  ...\nok 3 - skipped # SKIP later\n1..3\n# pass 2\n";
  const m = parseTap(tap);
  assert.equal(m.get("add"), true);
  assert.equal(m.get("mul"), false);
  assert.equal(m.get("skipped"), true);
  assert.equal(m.size, 3);
});

test("checkoutRepo materializes the working tree at the base commit, not later commits", () => {
  const co = checkoutRepo(repoDir, baseCommit);
  assert.equal(readFileSync(join(co.dir, "math.mjs"), "utf8"), MATH_BUGGY);
  co.cleanup();
  assert.equal(existsSync(co.dir), false);
});

test("gradeRepo fails the task when the bug is untouched", () => {
  const co = checkoutRepo(repoDir, baseCommit);
  const grade = gradeRepo(co.dir, task.testCmd, task);
  co.cleanup();
  assert.deepEqual(grade, { passed: 0, failed: 1, total: 1 });
});

test("gradeRepo passes the task when the fail-to-pass test goes green", () => {
  const co = checkoutRepo(repoDir, baseCommit);
  writeFileSync(join(co.dir, "math.mjs"), MATH_FIXED);
  const grade = gradeRepo(co.dir, task.testCmd, task);
  co.cleanup();
  assert.deepEqual(grade, { passed: 1, failed: 0, total: 1 });
});

test("gradeRepo refuses to count a fix that breaks a pass-to-pass test", () => {
  const co = checkoutRepo(repoDir, baseCommit);
  // mul fixed, but add regressed: a real fix would never break the rest of the suite.
  writeFileSync(join(co.dir, "math.mjs"), "export const add = (a, b) => a - b;\nexport const mul = (a, b) => a * b;\n");
  const grade = gradeRepo(co.dir, task.testCmd, task);
  co.cleanup();
  assert.equal(grade.passed, 0);
});

test("the full path runs: checkout, overlay a condition, agent edits, diff, grade", () => {
  const co = checkoutRepo(repoDir, baseCommit);
  const ws = prepareWorkspace(co.dir, { id: "baseline", tips: [], placeboChars: 0 });
  co.cleanup();
  // Stand in for the agent landing its change in the prepared workspace.
  writeFileSync(join(ws.dir, "math.mjs"), MATH_FIXED);
  const diff = diffStats(ws.dir, ws.baseCommit);
  const grade = gradeRepo(ws.dir, task.testCmd, task);
  ws.cleanup();
  assert.equal(diff.filesChanged, 1);
  assert.deepEqual(grade, { passed: 1, failed: 0, total: 1 });
});
