import { test, after } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { gradeReport, readReport, locateReport } from "../../lab/swebench/report.ts";
import type { InstanceReport } from "../../lab/swebench/report.ts";
import { tempDir, writeTree, remove } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));

const targets = { failToPass: ["t_a", "t_b"], passToPass: ["keep_1"] };

const report = (over: Partial<InstanceReport> = {}): InstanceReport => ({
  patch_is_None: false, patch_exists: true, patch_successfully_applied: true, resolved: false, infra_failure: false,
  tests_status: {
    FAIL_TO_PASS: { success: ["t_a", "t_b"], failure: [] },
    PASS_TO_PASS: { success: ["keep_1"], failure: [] }
  },
  ...over
});

test("gradeReport scores a fully resolved instance", () => {
  assert.deepEqual(gradeReport(report(), targets), { passed: 2, failed: 0, total: 2 });
});

test("gradeReport gives partial credit when some fail-to-pass stay red", () => {
  const r = report({ tests_status: { FAIL_TO_PASS: { success: ["t_a"], failure: ["t_b"] }, PASS_TO_PASS: { success: ["keep_1"], failure: [] } } });
  assert.deepEqual(gradeReport(r, targets), { passed: 1, failed: 1, total: 2 });
});

test("gradeReport zeroes the score when a pass-to-pass test regresses", () => {
  const r = report({ tests_status: { FAIL_TO_PASS: { success: ["t_a", "t_b"], failure: [] }, PASS_TO_PASS: { success: [], failure: ["keep_1"] } } });
  assert.deepEqual(gradeReport(r, targets), { passed: 0, failed: 2, total: 2 });
});

test("gradeReport counts a fail-to-pass test missing from the report as failed", () => {
  const r = report({ tests_status: { FAIL_TO_PASS: { success: ["t_a"], failure: [] }, PASS_TO_PASS: { success: ["keep_1"], failure: [] } } });
  assert.deepEqual(gradeReport(r, targets), { passed: 1, failed: 1, total: 2 });
});

test("gradeReport fails the instance when the patch did not apply", () => {
  assert.deepEqual(gradeReport(report({ patch_successfully_applied: false }), targets), { passed: 0, failed: 2, total: 2 });
});

test("gradeReport fails the instance on an empty patch or infra failure", () => {
  assert.deepEqual(gradeReport(report({ patch_is_None: true }), targets), { passed: 0, failed: 2, total: 2 });
  assert.deepEqual(gradeReport(report({ infra_failure: true }), targets), { passed: 0, failed: 2, total: 2 });
});

test("gradeReport fails a null (missing) report", () => {
  assert.deepEqual(gradeReport(null, targets), { passed: 0, failed: 2, total: 2 });
});

test("readReport unwraps the instance-keyed object", () => {
  const file = join(writeTree(join(root, "r1"), { "report.json": JSON.stringify({ "acme__x-1": report() }) }), "report.json");
  const r = readReport(file, "acme__x-1");
  assert.equal(r?.resolved, false);
  assert.equal(r?.tests_status?.FAIL_TO_PASS?.success.length, 2);
});

test("readReport also accepts an already-unwrapped report", () => {
  const file = join(writeTree(join(root, "r2"), { "report.json": JSON.stringify(report({ resolved: true })) }), "report.json");
  assert.equal(readReport(file, "acme__x-1")?.resolved, true);
});

test("locateReport finds a nested report and returns null when absent", () => {
  const dir = writeTree(join(root, "run"), { "model__name/acme__x-1/report.json": "{}", "model__name/acme__x-1/test_output.txt": "..." });
  assert.ok(locateReport(dir, "acme__x-1")?.endsWith(join("acme__x-1", "report.json")));
  assert.equal(locateReport(dir, "nope__y-9"), null);
});
