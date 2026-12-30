import { test, after } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { loadInstances, parseInstance } from "../../lab/swebench/load.ts";
import { tempDir, writeTree, remove } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));

// A schema-correct SWE-bench row. FAIL_TO_PASS and PASS_TO_PASS arrive as JSON-encoded strings.
const row = (extra: Record<string, unknown> = {}) => ({
  instance_id: "astropy__astropy-12907",
  repo: "astropy/astropy",
  base_commit: "d16bfe05a744909de4b27f5875fe0d4ed41ce607",
  patch: "diff --git a/astropy/modeling/separable.py b/astropy/modeling/separable.py\n",
  test_patch: "diff --git a/astropy/modeling/tests/test_separable.py b/...\n",
  problem_statement: "Modeling's `separability_matrix` does not compute separability correctly.",
  FAIL_TO_PASS: '["astropy/modeling/tests/test_separable.py::test_separable[compound_model6-result6]"]',
  PASS_TO_PASS: '["astropy/modeling/tests/test_separable.py::test_coord_matrix", "astropy/modeling/tests/test_separable.py::test_cstack"]',
  environment_setup_commit: "298ccb478e6bf092953bca67a3d29dc6c35f6752",
  version: "4.3",
  ...extra
});

test("parseInstance maps fields and JSON-decodes the test lists", () => {
  const inst = parseInstance(row());
  assert.equal(inst.instanceId, "astropy__astropy-12907");
  assert.equal(inst.repo, "astropy/astropy");
  assert.equal(inst.baseCommit, "d16bfe05a744909de4b27f5875fe0d4ed41ce607");
  assert.equal(inst.environmentSetupCommit, "298ccb478e6bf092953bca67a3d29dc6c35f6752");
  assert.equal(inst.version, "4.3");
  assert.deepEqual(inst.failToPass, ["astropy/modeling/tests/test_separable.py::test_separable[compound_model6-result6]"]);
  assert.equal(inst.passToPass.length, 2);
  assert.equal(inst.testPatch.startsWith("diff --git"), true);
});

test("loadInstances reads a JSONL file and skips blank lines", () => {
  const file = join(writeTree(join(root, "ds"), {
    "verified.jsonl": JSON.stringify(row()) + "\n\n" + JSON.stringify(row({ instance_id: "django__django-11001" })) + "\n"
  }), "verified.jsonl");
  const insts = loadInstances(file);
  assert.equal(insts.length, 2);
  assert.deepEqual(insts.map((i) => i.instanceId), ["astropy__astropy-12907", "django__django-11001"]);
});

for (const [name, bad] of [
  ["missing instance_id", row({ instance_id: "" })],
  ["repo not owner/name", row({ repo: "astropy" })],
  ["base_commit not a hash", row({ base_commit: "nope" })],
  ["FAIL_TO_PASS not JSON", row({ FAIL_TO_PASS: "not json" })],
  ["FAIL_TO_PASS empty", row({ FAIL_TO_PASS: "[]" })],
  ["PASS_TO_PASS not a string list", row({ PASS_TO_PASS: "[1, 2]" })]
] as const) {
  test(`parseInstance rejects ${name}`, () => {
    assert.throws(() => parseInstance(bad), /astropy__astropy-12907|instance/);
  });
}
