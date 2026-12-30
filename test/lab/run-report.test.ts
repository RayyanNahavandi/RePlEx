import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runLab } from "../../lab/run.ts";
import { createStubAdapter } from "../../lab/agents/stub.ts";
import { summarize, verdict } from "../../lab/report.ts";
import type { Condition, Task, Tip, RunRecord } from "../../lab/types.ts";
import { tempDir, writeTree, remove, FIXTURE_FILES, HIDDEN_MUL } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));
const fixture = writeTree(join(root, "fixture"), FIXTURE_FILES);
const hiddenDir = writeTree(join(root, "hidden"), { "math.test.mjs": HIDDEN_MUL });
const task: Task = { id: "fix-mul", title: "Fix mul", kind: "bugfix", prompt: "fix mul", traps: [{ id: "keep-test", type: "file-unchanged", path: "test/math.test.mjs" }], hiddenDir };
const tip: Tip = { id: "good", title: "g", claim: "c", sourceUrl: "https://x.dev", sourceTier: "viral", requires: [], env: { TIP_ON: "1" }, filesDir: writeTree(join(root, "tipfiles"), { "CLAUDE.md": "- Multiply means *.\n" }) };
const conditions: Condition[] = [
  { id: "baseline", tips: [], placeboChars: 0 },
  { id: "tip:good", tips: [tip], placeboChars: 0 },
  { id: "placebo:good", tips: [], placeboChars: 20 }
];

// The stub only fixes mul() when the tip is installed, and reports token use.
const stub = createStubAdapter(({ cwd, env }) => {
  const fixed = env.TIP_ON === "1";
  if (fixed) writeFileSync(join(cwd, "src/math.mjs"), "export const add = (a, b) => a + b;\nexport const mul = (a, b) => a * b;\n");
  return { output: "ok", costUsd: 0.01, inputTokens: fixed ? 800 : 1000, outputTokens: 100, turns: 2 };
});

test("runs every task x condition x repeat and writes runs.jsonl", async () => {
  const out = join(root, "runs.jsonl");
  const res = await runLab({ runId: "t1", tasks: [task], conditions, repeats: 2, adapter: stub, model: "stub", fixtureDir: fixture, outFile: out, budgetUsd: 10 });
  assert.equal(res.records.length, 6);
  assert.equal(res.stoppedForBudget, false);
  assert.equal(readFileSync(out, "utf8").trim().split("\n").length, 6);
  const tipRun = res.records.find((r) => r.conditionId === "tip:good")!;
  assert.deepEqual(tipRun.grade, { passed: 2, failed: 0, total: 2 });
  assert.equal(tipRun.diff.filesChanged, 1);
  assert.equal(res.records.find((r) => r.conditionId === "baseline")!.grade.passed, 1);
});

test("stops starting new runs once the budget is reached", async () => {
  const res = await runLab({ runId: "t2", tasks: [task], conditions, repeats: 2, adapter: stub, model: "stub", fixtureDir: fixture, outFile: join(root, "b.jsonl"), budgetUsd: 0.025 });
  assert.equal(res.records.length, 3);
  assert.equal(res.stoppedForBudget, true);
});

test("skips conditions whose required tools are missing, with a reason", async () => {
  const needy: Condition = { id: "tip:needy", tips: [{ ...tip, id: "needy", requires: ["definitely-not-a-real-binary-xyz"] }], placeboChars: 0 };
  const res = await runLab({ runId: "t3", tasks: [task], conditions: [conditions[0], needy], repeats: 1, adapter: stub, model: "stub", fixtureDir: fixture, outFile: join(root, "c.jsonl"), budgetUsd: 10 });
  assert.equal(res.records.length, 1);
  assert.match(res.skipped["tip:needy"], /definitely-not-a-real-binary-xyz/);
});

test("summary and verdict from a stub run: the tip helps", async () => {
  const res = await runLab({ runId: "t4", tasks: [task], conditions, repeats: 2, adapter: stub, model: "stub", fixtureDir: fixture, outFile: join(root, "d.jsonl"), budgetUsd: 10 });
  const s = summarize(res.records);
  assert.equal(s.get("baseline")!.passRate, 50);
  assert.equal(s.get("tip:good")!.passRate, 100);
  assert.equal(verdict(s.get("tip:good")!, s.get("baseline")!, s.get("placebo:good")!).verdict, "helps");
});

const S = (o: Partial<ReturnType<typeof summarize> extends Map<string, infer V> ? V : never>) => ({ n: 4, minRunsPerTask: 2, passRate: 60, meanTokens: 1000, meanCost: 0.01, trapRate: 0, ...o });

test("verdict rules: every branch", () => {
  const base = S({});
  const plac = S({ passRate: 61 });
  assert.equal(verdict(S({ minRunsPerTask: 1 }), base, plac).verdict, "inconclusive");
  assert.equal(verdict(S({ passRate: 55 }), base, plac).verdict, "hurts");
  assert.equal(verdict(S({ trapRate: 10 }), base, plac).verdict, "hurts");
  assert.equal(verdict(S({ passRate: 66 }), base, plac).verdict, "helps");
  assert.equal(verdict(S({ passRate: 65 }), base, S({ passRate: 62 })).verdict, "none");
  assert.equal(verdict(S({ meanTokens: 800, passRate: 58 }), base, plac).verdict, "cheaper");
  assert.equal(verdict(S({ meanTokens: 800, passRate: 57 }), base, plac).verdict, "none");
  assert.equal(verdict(S({ meanTokens: 810 }), base, plac).verdict, "none");
});

test("summarize ignores no records and reports n", () => {
  const recs: RunRecord[] = [];
  assert.equal(summarize(recs).size, 0);
});
