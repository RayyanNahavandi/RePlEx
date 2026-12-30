import { test, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { predictInstance, writePredictions } from "../../lab/swebench/predict.ts";
import { createStubAdapter } from "../../lab/agents/stub.ts";
import type { Condition, Tip } from "../../lab/types.ts";
import { tempDir, remove, gitRepo, MATH_BUGGY, MATH_FIXED, REPO_PKG } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));

// A stand-in for the instance's GitHub repo: base_commit has the bug, a later commit is the real fix.
// We never apply the test_patch, so base_commit carries no test file for the agent to peek at.
const [baseCommit] = gitRepo(join(root, "repo"), [
  { msg: "base: mul is buggy", files: { "math.mjs": MATH_BUGGY, "package.json": REPO_PKG } },
  { msg: "fix", files: { "math.mjs": MATH_FIXED } }
]);
const repoSource = join(root, "repo");
const target = {
  instanceId: "acme__math-1",
  repo: "acme/math",
  baseCommit,
  problemStatement: "mul(a, b) should multiply its arguments but currently adds them. Fix it."
};

// The agent lands the fix. It also asserts the hidden test file is absent during its run.
const fixer = createStubAdapter(({ cwd }) => {
  assert.equal(existsSync(join(cwd, "math.test.mjs")), false, "test_patch must not leak into the agent's tree");
  writeFileSync(join(cwd, "math.mjs"), MATH_FIXED);
  return { output: "fixed mul", inputTokens: 10, outputTokens: 5 };
});

const baseline: Condition = { id: "baseline", tips: [], placeboChars: 0 };

test("predictInstance runs the agent and captures its diff as a prediction", async () => {
  const r = await predictInstance(target, { adapter: fixer, model: "stub-model", condition: baseline, repoSource });
  assert.equal(r.prediction.instance_id, "acme__math-1");
  assert.equal(r.prediction.model_name_or_path, "stub-model");
  assert.match(r.prediction.model_patch, /math\.mjs/);
  assert.match(r.prediction.model_patch, /a \* b/);
  assert.equal(r.diff.filesChanged, 1);
});

test("the prediction patch excludes the overlaid tip, so only the agent's code change remains", async () => {
  const filesDir = join(root, "tipfiles");
  mkdirSync(filesDir, { recursive: true });
  writeFileSync(join(filesDir, "CLAUDE.md"), "- TIP-MARKER-9000: be terse.\n");
  const tip: Tip = { id: "terse", title: "t", claim: "c", sourceUrl: "https://x.dev", sourceTier: "viral", requires: [], env: {}, filesDir };
  const cond: Condition = { id: "tip:terse", tips: [tip], placeboChars: 0 };
  const r = await predictInstance(target, { adapter: fixer, model: "stub-model", condition: cond, repoSource });
  assert.doesNotMatch(r.prediction.model_patch, /TIP-MARKER-9000/);
  assert.match(r.prediction.model_patch, /a \* b/);
});

test("writePredictions writes one JSON object per line", () => {
  const file = join(root, "preds.jsonl");
  const preds = [
    { instance_id: "a__b-1", model_name_or_path: "m", model_patch: "diff --git a/x b/x\n" },
    { instance_id: "a__b-2", model_name_or_path: "m", model_patch: "diff --git a/y b/y\n" }
  ];
  writePredictions(file, preds);
  const lines = readFileSync(file, "utf8").trim().split("\n");
  assert.equal(lines.length, 2);
  assert.deepEqual(JSON.parse(lines[0]), preds[0]);
  assert.deepEqual(JSON.parse(lines[1]), preds[1]);
});
