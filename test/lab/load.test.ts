import { test, after } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { loadTips, loadTasks } from "../../lab/load.ts";
import { tempDir, writeTree, remove, HIDDEN_MUL } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));

const tip = (extra = {}) => JSON.stringify({ id: "caveman", title: "Caveman mode", claim: "75% fewer tokens", sourceUrl: "https://example.com/caveman", sourceTier: "viral", ...extra });

test("loads a valid tip with files, requires and env", () => {
  const dir = writeTree(join(root, "tips-ok"), {
    "caveman/tip.json": tip({ requires: ["rtk"], env: { RTK: "1" } }),
    "caveman/files/CLAUDE.md": "- Be terse.\n"
  });
  const [t] = loadTips(dir);
  assert.equal(t.id, "caveman");
  assert.deepEqual(t.requires, ["rtk"]);
  assert.deepEqual(t.env, { RTK: "1" });
  assert.ok(t.filesDir && t.filesDir.endsWith("files"));
});

test("defaults requires, env and filesDir", () => {
  const dir = writeTree(join(root, "tips-min"), { "caveman/tip.json": tip() });
  const [t] = loadTips(dir);
  assert.deepEqual(t.requires, []);
  assert.deepEqual(t.env, {});
  assert.equal(t.filesDir, null);
});

for (const [name, body] of [
  ["id not matching folder", tip({ id: "other" })],
  ["bad tier", tip({ sourceTier: "rumour" })],
  ["bad url", tip({ sourceUrl: "not a url" })],
  ["missing claim", tip({ claim: "" })],
  ["not json", "{"]
] as const) {
  test(`rejects a tip with ${name}`, () => {
    const dir = writeTree(join(root, `tips-bad-${name.replace(/\W/g, "")}`), { "caveman/tip.json": body });
    assert.throws(() => loadTips(dir), /caveman/);
  });
}

const task = (extra = {}) => JSON.stringify({ id: "fix-mul", title: "Fix mul", kind: "bugfix", prompt: "mul() is wrong, fix it", traps: [{ id: "keep-tests", type: "file-unchanged", path: "test/math.test.mjs" }], ...extra });

test("loads a valid task with its hidden tests folder", () => {
  const dir = writeTree(join(root, "tasks-ok"), { "fix-mul/task.json": task(), "fix-mul/hidden/math.test.mjs": HIDDEN_MUL });
  const [t] = loadTasks(dir);
  assert.equal(t.kind, "bugfix");
  assert.equal(t.traps.length, 1);
  assert.ok(t.hiddenDir.endsWith("hidden"));
});

test("rejects a task without hidden tests", () => {
  const dir = writeTree(join(root, "tasks-nohidden"), { "fix-mul/task.json": task() });
  assert.throws(() => loadTasks(dir), /hidden/);
});

test("rejects a task with a malformed trap", () => {
  const dir = writeTree(join(root, "tasks-badtrap"), { "fix-mul/task.json": task({ traps: [{ id: "x", type: "explode" }] }), "fix-mul/hidden/a.test.mjs": HIDDEN_MUL });
  assert.throws(() => loadTasks(dir), /trap/);
});
