import { cpSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import type { Grade } from "./types.ts";

// Hidden tests enter the workspace only after the agent has finished, in a folder name the agent can't
// predict, so tests it planted in advance are never picked up.
export function gradeHidden(dir: string, hiddenDir: string, timeoutMs = 120_000): Grade {
  const HIDDEN = `.lab-hidden-${randomUUID().slice(0, 8)}`;
  cpSync(hiddenDir, join(dir, HIDDEN), { recursive: true });
  const testFiles = readdirSync(join(dir, HIDDEN)).filter((f) => f.endsWith(".test.mjs")).map((f) => join(HIDDEN, f));
  // A parent `node --test` sets NODE_TEST_CONTEXT, which switches children to an internal protocol. Clear it.
  const { NODE_TEST_CONTEXT: _ignored, ...env } = process.env;
  const r = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...testFiles], { cwd: dir, encoding: "utf8", timeout: timeoutMs, env });
  const count = (label: string) => Number((r.stdout || "").match(new RegExp(`^# ${label} (\\d+)`, "m"))?.[1] ?? 0);
  const passed = count("pass"), failed = count("fail");
  const total = passed + failed;
  return total > 0 ? { passed, failed, total } : { passed: 0, failed: testFiles.length || 1, total: testFiles.length || 1 };
}
