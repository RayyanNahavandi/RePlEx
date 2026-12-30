import { test, after } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { evaluate, gradeRun, imageName } from "../../lab/swebench/evaluate.ts";
import { writePredictions } from "../../lab/swebench/predict.ts";
import type { RepoTargets } from "../../lab/grade-repo.ts";
import { tempDir, writeTree, remove } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));

// A fake `swebench` CLI: it reads the predictions and writes a per-instance report.json under the
// log layout the real harness uses (logs/<run_id>/<model>/<instance_id>/report.json), so the invoke
// -> locate -> parse -> grade pipeline is exercised without Docker or a model. An id containing
// "good" is resolved; one containing "regress" breaks a pass-to-pass test.
const FAKE = `
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const args = process.argv.slice(2);
const get = (f) => args[args.indexOf(f) + 1];
const preds = readFileSync(get("--predictions_path"), "utf8").trim().split("\\n").map((l) => JSON.parse(l));
const runId = get("--run_id");
for (const p of preds) {
  const model = p.model_name_or_path.split("/").join("__");
  const dir = join("logs", runId, model, p.instance_id);
  mkdirSync(dir, { recursive: true });
  const good = p.instance_id.includes("good");
  const regress = p.instance_id.includes("regress");
  const report = { [p.instance_id]: {
    patch_is_None: false, patch_exists: true, patch_successfully_applied: true,
    resolved: good && !regress, infra_failure: false,
    tests_status: {
      FAIL_TO_PASS: { success: good ? ["t_fail_1"] : [], failure: good ? [] : ["t_fail_1"] },
      PASS_TO_PASS: { success: regress ? [] : ["t_keep_1"], failure: regress ? ["t_keep_1"] : [] }
    }
  }};
  writeFileSync(join(dir, "report.json"), JSON.stringify(report, null, 4));
}
`;

const bin = writeTree(join(root, "bin"), { "fake-swebench.mjs": FAKE, "fail.mjs": "process.exit(3);\n" });
const fakePath = join(bin, "fake-swebench.mjs");
const failPath = join(bin, "fail.mjs");
const cwd = writeTree(join(root, "work"), { ".keep": "" });
const predsPath = join(cwd, "preds.jsonl");
writePredictions(predsPath, [
  { instance_id: "acme__good-1", model_name_or_path: "stub/model", model_patch: "diff --git a/x b/x\n" },
  { instance_id: "acme__regress-2", model_name_or_path: "stub/model", model_patch: "diff --git a/y b/y\n" }
]);

const targets = new Map<string, RepoTargets>([
  ["acme__good-1", { failToPass: ["t_fail_1"], passToPass: ["t_keep_1"] }],
  ["acme__regress-2", { failToPass: ["t_fail_1"], passToPass: ["t_keep_1"] }],
  ["acme__absent-3", { failToPass: ["t_fail_1"], passToPass: ["t_keep_1"] }]
]);

test("evaluate runs the harness command and gradeRun maps each report to a grade", () => {
  const run = evaluate({
    command: ["node", fakePath],
    predictionsPath: predsPath,
    runId: "run1",
    datasetName: "local",
    cwd,
    maxWorkers: 1
  });
  assert.equal(run.ok, true, run.stderr);
  const grades = gradeRun(run, targets);
  assert.deepEqual(grades.get("acme__good-1"), { passed: 1, failed: 0, total: 1 });
  assert.deepEqual(grades.get("acme__regress-2"), { passed: 0, failed: 1, total: 1 });
  // No report was written for this id, so it grades as unresolved rather than throwing.
  assert.deepEqual(grades.get("acme__absent-3"), { passed: 0, failed: 1, total: 1 });
});

test("evaluate reports a non-zero exit from the harness", () => {
  const run = evaluate({ command: ["node", failPath], predictionsPath: predsPath, runId: "run2", datasetName: "local", cwd, maxWorkers: 1 });
  assert.equal(run.ok, false);
  assert.equal(run.status, 3);
});

test("imageName matches the harness's Docker Hub names", () => {
  assert.equal(imageName("psf__requests-2317"), "swebench/sweb.eval.x86_64.psf_1776_requests-2317:latest");
  assert.equal(imageName("pytest-dev__pytest-7432"), "swebench/sweb.eval.x86_64.pytest-dev_1776_pytest-7432:latest");
});

// A fake `docker`: `image inspect` finds every image except "absent" ones, and `pull` fails for "broken" ones.
// Each call is logged so the test can see what ran.
const FAKE_DOCKER = `
import { appendFileSync } from "node:fs";
const args = process.argv.slice(2);
appendFileSync(process.env.DOCKER_LOG, args.join(" ") + "\\n");
const image = args[args.length - 1];
if (args[0] === "image") process.exit(image.includes("absent") || image.includes("broken") ? 1 : 0);
process.exit(image.includes("broken") ? 1 : 0);
`;

test("evaluate pulls missing images for the requested platform before grading", () => {
  const docker = writeTree(join(root, "docker"), { "docker.mjs": FAKE_DOCKER });
  const dockerLog = join(root, "docker.log");
  process.env.DOCKER_LOG = dockerLog;
  const run = evaluate({
    command: ["node", fakePath], predictionsPath: predsPath, runId: "run3", datasetName: "local", cwd, maxWorkers: 1,
    prePull: { instanceIds: ["acme__good-1", "acme__absent-3", "acme__broken-4"], platform: "linux/amd64", docker: ["node", join(docker, "docker.mjs")] }
  });
  delete process.env.DOCKER_LOG;
  const calls = readFileSync(dockerLog, "utf8").trim().split("\n");
  const pulls = calls.filter((c) => c.startsWith("pull"));
  assert.deepEqual(pulls, [
    "pull --platform linux/amd64 swebench/sweb.eval.x86_64.acme_1776_absent-3:latest",
    "pull --platform linux/amd64 swebench/sweb.eval.x86_64.acme_1776_broken-4:latest"
  ]);
  assert.deepEqual(run.pullErrors, ["acme__broken-4"]);
  assert.equal(run.ok, true, run.stderr);
});
