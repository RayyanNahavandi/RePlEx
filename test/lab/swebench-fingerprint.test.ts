import { test, after } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { fingerprintMismatch, hashFiles, makeFingerprint } from "../../lab/swebench/fingerprint.ts";
import type { A3Instance } from "../../lab/swebench/runner.ts";
import { tempDir, writeTree, remove } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));

const inst = (id: string, patch = "fix"): A3Instance => ({
  instanceId: id, repo: "o/r", baseCommit: "abc", problemStatement: "bug", patch, failToPass: ["t1"], passToPass: ["t2"]
});
const fp = (over: Partial<Parameters<typeof makeFingerprint>[0]> = {}) =>
  makeFingerprint({ model: "m", swebench: "4.0.0", code: "c1", instances: [inst("a"), inst("b")], ...over });

test("hashFiles is stable, ignores where the clone lives, and changes when any file changes", () => {
  const a = writeTree(join(root, "a"), { "lab/x.ts": "1", "lab/sub/y.ts": "2", "scripts/s.ts": "3" });
  const b = writeTree(join(root, "b"), { "scripts/s.ts": "3", "lab/sub/y.ts": "2", "lab/x.ts": "1" });
  assert.equal(hashFiles(a, ["lab", "scripts/s.ts"]), hashFiles(b, ["lab", "scripts/s.ts"]));
  writeTree(b, { "lab/sub/y.ts": "changed" });
  assert.notEqual(hashFiles(a, ["lab", "scripts/s.ts"]), hashFiles(b, ["lab", "scripts/s.ts"]));
  writeTree(b, { "lab/sub/y.ts": "2", "lab/new.ts": "" });
  assert.notEqual(hashFiles(a, ["lab", "scripts/s.ts"]), hashFiles(b, ["lab", "scripts/s.ts"]));
});

test("a run with the calibration's setup and calibrated instances matches", () => {
  assert.deepEqual(fingerprintMismatch(fp(), fp({ instances: [inst("b")] })), []);
});

test("a different model, harness version or grading code is a mismatch", () => {
  const got = fingerprintMismatch(fp(), fp({ model: "m2", swebench: "4.1.0", code: "c2" }));
  assert.equal(got.length, 3);
  assert.match(got[0], /model.*m.*m2/);
  assert.match(got[1], /swebench.*4\.0\.0.*4\.1\.0/);
  assert.match(got[2], /code/);
});

test("an instance that was never calibrated, or changed since, is a mismatch", () => {
  const got = fingerprintMismatch(fp(), fp({ instances: [inst("a", "other fix"), inst("z")] }));
  assert.deepEqual(got.map((s) => s.split(" ")[0]), ["a", "z"]);
  assert.match(got[0], /changed/);
  assert.match(got[1], /not calibrated/);
});

test("tip hashes are recorded but don't count against the calibration, which runs no tips", () => {
  const run = fp({ tips: { skill: "s1" } });
  assert.deepEqual(run.tips, { skill: "s1" });
  assert.deepEqual(fingerprintMismatch(fp(), run), []);
});
