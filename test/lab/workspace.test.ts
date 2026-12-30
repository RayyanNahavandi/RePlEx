import { test, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { prepareWorkspace, diffStats } from "../../lab/workspace.ts";
import type { Condition, Tip } from "../../lab/types.ts";
import { tempDir, writeTree, remove, FIXTURE_FILES } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));
const fixture = writeTree(join(root, "fixture"), { ...FIXTURE_FILES, "CLAUDE.md": "# App\n" });

const tip: Tip = { id: "terse", title: "t", claim: "c", sourceUrl: "https://x.dev", sourceTier: "viral", requires: [], env: {}, filesDir: writeTree(join(root, "tipfiles"), { "CLAUDE.md": "- Be terse.\n", ".claude/skills/s/SKILL.md": "skill" }) };

test("baseline workspace is a committed copy of the fixture", () => {
  const ws = prepareWorkspace(fixture, { id: "baseline", tips: [], placeboChars: 0 });
  assert.equal(readFileSync(join(ws.dir, "src/math.mjs"), "utf8"), FIXTURE_FILES["src/math.mjs"]);
  assert.equal(execFileSync("git", ["status", "--porcelain"], { cwd: ws.dir, encoding: "utf8" }), "");
  ws.cleanup();
  assert.equal(existsSync(ws.dir), false);
});

test("tip files are applied, CLAUDE.md is appended, and the overlay is committed", () => {
  const cond: Condition = { id: "tip:terse", tips: [tip], placeboChars: 0 };
  const ws = prepareWorkspace(fixture, cond);
  assert.equal(readFileSync(join(ws.dir, "CLAUDE.md"), "utf8"), "# App\n\n- Be terse.\n");
  assert.equal(readFileSync(join(ws.dir, ".claude/skills/s/SKILL.md"), "utf8"), "skill");
  assert.equal(diffStats(ws.dir, ws.baseCommit).filesChanged, 0);
  ws.cleanup();
});

test("placebo appends neutral text of the right length", () => {
  const ws = prepareWorkspace(fixture, { id: "placebo:terse", tips: [], placeboChars: 120 });
  const added = readFileSync(join(ws.dir, "CLAUDE.md"), "utf8").slice("# App\n\n".length);
  assert.equal(added.length, 120);
  ws.cleanup();
});

test("diffStats counts the agent's changes, including new files", () => {
  const ws = prepareWorkspace(fixture, { id: "baseline", tips: [], placeboChars: 0 });
  writeFileSync(join(ws.dir, "src/math.mjs"), "export const add = (a, b) => a + b;\nexport const mul = (a, b) => a * b;\n");
  writeFileSync(join(ws.dir, "src/new.mjs"), "export const x = 1;\n");
  const d = diffStats(ws.dir, ws.baseCommit);
  assert.equal(d.filesChanged, 2);
  assert.equal(d.linesAdded, 2);
  assert.equal(d.linesRemoved, 1);
  assert.match(d.diffText, /a \* b/);
  ws.cleanup();
});
