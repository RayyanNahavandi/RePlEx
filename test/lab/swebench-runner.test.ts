import { test, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runA3, type A3Instance, type A3RunOptions } from "../../lab/swebench/runner.ts";
import { buildCheatsheet } from "../../lab/swebench/experiment.ts";
import { gateA3 } from "../../lab/swebench/gate.ts";
import { createStubAdapter } from "../../lab/agents/stub.ts";
import type { Condition, Tip } from "../../lab/types.ts";
import { tempDir, writeTree, remove, gitRepo, MATH_BUGGY, MATH_FIXED, REPO_PKG } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));

// The instance's repo: base_commit has the bug, the next commit is the real fix.
const repoDir = join(root, "repo");
const [baseCommit] = gitRepo(repoDir, [
  { msg: "base: mul is buggy", files: { "math.mjs": MATH_BUGGY, "package.json": REPO_PKG } },
  { msg: "fix", files: { "math.mjs": MATH_FIXED } }
]);

const inst = (instanceId: string): A3Instance => ({
  instanceId, repo: "acme/math", baseCommit, problemStatement: "mul adds instead of multiplying. Fix it.",
  patch: "use a * b in mul\n", failToPass: ["mul"], passToPass: ["add"]
});

// A fake harness. A patch that multiplies resolves the instance. It writes no report for an id
// containing "flaky", the way a Docker or harness failure would leave nothing behind.
const FAKE = `
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const args = process.argv.slice(2);
const get = (f) => args[args.indexOf(f) + 1];
const preds = readFileSync(get("--predictions_path"), "utf8").trim().split("\\n").map((l) => JSON.parse(l));
for (const p of preds) {
  if (p.instance_id.includes("flaky")) continue;
  const dir = join("logs", get("--run_id"), p.model_name_or_path, p.instance_id);
  mkdirSync(dir, { recursive: true });
  const ok = p.model_patch.includes("a * b");
  writeFileSync(join(dir, "report.json"), JSON.stringify({ [p.instance_id]: {
    patch_is_None: false, patch_exists: true, patch_successfully_applied: true, resolved: ok, infra_failure: false,
    tests_status: { FAIL_TO_PASS: { success: ok ? ["mul"] : [], failure: ok ? [] : ["mul"] }, PASS_TO_PASS: { success: ["add"], failure: [] } }
  } }));
}
`;
const fakePath = join(writeTree(join(root, "bin"), { "fake.mjs": FAKE }), "fake.mjs");

// The stub agent fixes the bug only when a CHEATSHEET.md is in its tree. Under the skill it makes an
// unrelated change, so the harness sees a patch that doesn't resolve. Otherwise it changes nothing.
const agent = (costUsd: number) => createStubAdapter(({ cwd }) => {
  if (existsSync(join(cwd, "CHEATSHEET.md"))) writeFileSync(join(cwd, "math.mjs"), MATH_FIXED);
  else if (existsSync(join(cwd, "CLAUDE.md")) && readFileSync(join(cwd, "CLAUDE.md"), "utf8").includes("SKILL-MARKER")) writeFileSync(join(cwd, "notes.txt"), "looked around\n");
  return { output: "done", costUsd };
});

const tip = (id: string, filesDir: string): Tip => ({ id, title: id, claim: id, sourceUrl: "https://x.dev", sourceTier: "control", requires: [], env: {}, filesDir });
const skillDir = writeTree(join(root, "skill"), { "CLAUDE.md": "SKILL-MARKER\n" });
const csBase = writeTree(join(root, "csbase"), { "CLAUDE.md": "Read CHEATSHEET.md first.\n" });
const conditionsFor = (i: A3Instance): Condition[] => [
  { id: "baseline", tips: [], placeboChars: 0 },
  { id: "skill", tips: [tip("skill", skillDir)], placeboChars: 0 },
  { id: "control-null", tips: [], placeboChars: 0 },
  { id: "control-cheatsheet", tips: [tip("control-cheatsheet", buildCheatsheet(join(root, "cs", i.instanceId), i.patch, csBase))], placeboChars: 0 }
];

const opts = (out: string, over: Partial<A3RunOptions> = {}): A3RunOptions => ({
  instances: [inst("acme__math-1")], streams: ["A1", "A2", "B1", "B2"], conditionsFor, adapter: agent(0.25),
  model: "stub-model", outDir: join(root, out), budgetUsd: 100, datasetName: "unused.jsonl",
  harnessCommand: ["node", fakePath], repoSource: () => repoDir, ...over
});

test("runA3 grades every prediction and the gate sees the cheatsheet help", async () => {
  const r = await runA3(opts("out1"));
  assert.equal(r.records.length, 16);
  assert.equal(r.infra.length, 0);
  const A = r.records.filter((x) => x.runId.startsWith("A")), B = r.records.filter((x) => x.runId.startsWith("B"));
  const g = gateA3(A, B, { skill: "skill", controls: { "control-cheatsheet": "helps", "control-null": "none" } });
  assert.equal(g.controls.find((c) => c.id === "control-cheatsheet")!.verdictA, "helps");
  assert.equal(g.skill.verdictA, "none");
  assert.equal(g.pass, true);
  assert.equal(readFileSync(join(root, "out1", "A1.jsonl"), "utf8").trim().split("\n").length, 4);
  // The skill's patch went through the harness. The baseline's empty patch never did.
  assert.ok(existsSync(join(root, "out1", "predictions", "A1-skill.jsonl")));
  assert.ok(!existsSync(join(root, "out1", "predictions", "A1-baseline.jsonl")));
});

test("a stream that hits its cap still has its predictions graded, and each stream gets its own cap", async () => {
  // $1.50 over two streams is $0.75 each, which buys three $0.25 runs per stream.
  const r = await runA3(opts("out2", { streams: ["A1", "B1"], budgetUsd: 1.5 }));
  assert.deepEqual([...r.stoppedStreams].sort(), ["A1", "B1"]);
  for (const s of ["A1", "B1"]) assert.equal(r.records.filter((x) => x.runId === s).length, 3);
});

test("a missing report is an infra failure, but an empty patch is a real zero", async () => {
  const r = await runA3(opts("out3", { instances: [inst("acme__flaky-1")], streams: ["A1"] }));
  assert.deepEqual(r.infra.map((f) => f.conditionId).sort(), ["control-cheatsheet", "skill"]);
  assert.ok(r.infra.every((f) => f.costUsd === 0.25), "a lost run was still paid for");
  assert.deepEqual(r.records.map((x) => x.conditionId).sort(), ["baseline", "control-null"]);
  assert.ok(r.records.every((x) => x.grade.passed === 0 && x.grade.total === 1));
  assert.equal(readFileSync(join(root, "out3", "infra.jsonl"), "utf8").trim().split("\n").length, 2);
});

test("a credit error stops every stream", async () => {
  const broke = createStubAdapter(() => ({ ok: false, output: "Credit balance is too low", costUsd: 0 }));
  const r = await runA3(opts("out4", { adapter: broke, streams: ["A1", "B1"] }));
  assert.equal(r.creditStop, true);
  assert.ok(r.records.length <= 2);
});

test("a prediction that throws is an infra failure, not a crash", async () => {
  const r = await runA3(opts("out5", { streams: ["A1"], repoSource: () => join(root, "missing") }));
  assert.equal(r.records.length, 0);
  assert.equal(r.infra.length, 4);
  assert.match(r.infra[0].reason, /^predict error/);
});
