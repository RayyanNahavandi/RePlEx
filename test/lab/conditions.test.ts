import { test, after } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { buildConditions, placeboText, tipChars } from "../../lab/conditions.ts";
import type { Tip } from "../../lab/types.ts";
import { tempDir, writeTree, remove } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));

const mkTip = (id: string, files: Record<string, string> | null, extra: Partial<Tip> = {}): Tip => ({
  id, title: id, claim: "c", sourceUrl: "https://x.dev", sourceTier: "viral", requires: [], env: {},
  filesDir: files ? writeTree(join(root, id, "files"), files) : null, ...extra
});

test("tipChars sums the size of a tip's files", () => {
  assert.equal(tipChars(mkTip("a", { "CLAUDE.md": "12345", "x/y.md": "123" })), 8);
  assert.equal(tipChars(mkTip("none", null)), 0);
});

test("placebo text has exactly the requested length and no instructions", () => {
  const p = placeboText(500);
  assert.equal(p.length, 500);
  assert.doesNotMatch(p, /\b(must|always|never|should)\b/i);
});

test("builds baseline, one tip and one matched placebo per tip, and a stack", () => {
  const a = mkTip("rtk", { "CLAUDE.md": "x".repeat(300) }, { requires: ["rtk"], env: { A: "1" } });
  const b = mkTip("outline", { "CLAUDE.md": "y".repeat(100) }, { requires: ["ast-outline"], env: { B: "2" } });
  const conds = buildConditions([a, b]);
  assert.deepEqual(conds.map((c) => c.id), ["baseline", "tip:rtk", "placebo:rtk", "tip:outline", "placebo:outline", "stack", "placebo:stack"]);
  assert.equal(conds.find((c) => c.id === "placebo:rtk")!.placeboChars, 300);
  assert.equal(conds.find((c) => c.id === "placebo:outline")!.placeboChars, 100);
  const stack = conds.find((c) => c.id === "stack")!;
  assert.deepEqual(stack.tips.map((t) => t.id), ["rtk", "outline"]);
  assert.equal(conds.find((c) => c.id === "placebo:stack")!.placeboChars, 400);
});

test("skips the stack when there is only one tip", () => {
  const conds = buildConditions([mkTip("solo", { "CLAUDE.md": "z" })]);
  assert.deepEqual(conds.map((c) => c.id), ["baseline", "tip:solo", "placebo:solo"]);
});
