import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { nudgeFor, LINE_THRESHOLD } from "../../.claude/hooks/read-nudge.mjs";

const dir = mkdtempSync(join(tmpdir(), "nudge-"));
const big = join(dir, "big.ts");
const small = join(dir, "small.ts");
const doc = join(dir, "notes.md");
writeFileSync(big, "const a = 1;\n".repeat(LINE_THRESHOLD + 50));
writeFileSync(small, "const a = 1;\n".repeat(20));
writeFileSync(doc, "line\n".repeat(LINE_THRESHOLD + 50));
test.after(() => rmSync(dir, { recursive: true, force: true }));

test("nudges on an unranged read of a big code file", () => {
  const n = nudgeFor({ file_path: big });
  assert.match(n, /lines/);
});

test("stays quiet for ranged reads, small files and non-code files", () => {
  assert.equal(nudgeFor({ file_path: big, offset: 10, limit: 40 }), null);
  assert.equal(nudgeFor({ file_path: small }), null);
  assert.equal(nudgeFor({ file_path: doc }), null);
  assert.equal(nudgeFor({ file_path: join(dir, "missing.ts") }), null);
});

test("hook never blocks and returns additionalContext JSON", () => {
  const r = spawnSync(process.execPath, [".claude/hooks/read-nudge.mjs"], { input: JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Read", tool_input: { file_path: big } }), encoding: "utf8" });
  assert.equal(r.status, 0);
  const out = JSON.parse(r.stdout);
  assert.equal(out.hookSpecificOutput.hookEventName, "PreToolUse");
  assert.match(out.hookSpecificOutput.additionalContext, /lines/);
  assert.equal(out.hookSpecificOutput.permissionDecision, undefined);
});
