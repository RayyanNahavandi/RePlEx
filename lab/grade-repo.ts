import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import type { Grade } from "./types.ts";

// Read a TAP stream (as `node --test --test-reporter=tap` emits) into test name -> passed. Directives
// such as "# SKIP" after the name are dropped; a skipped test still counts as not-failing.
export function parseTap(stdout: string): Map<string, boolean> {
  const seen = new Map<string, boolean>();
  for (const line of stdout.split("\n")) {
    const m = /^(not )?ok \d+ - (.+)$/.exec(line.trim());
    if (!m) continue;
    const name = m[2].replace(/ # (SKIP|TODO)\b.*$/i, "").trim();
    seen.set(name, !m[1]);
  }
  return seen;
}

export interface RepoCheckout {
  dir: string;
  cleanup: () => void;
}

// Materialize a repo's working tree at one commit, so the agent edits that exact base state.
export function checkoutRepo(repoDir: string, baseCommit: string): RepoCheckout {
  const dir = mkdtempSync(join(tmpdir(), "replex-repo-"));
  execFileSync("git", ["clone", "--quiet", "--no-hardlinks", repoDir, dir], { stdio: ["ignore", "pipe", "pipe"] });
  execFileSync("git", ["-C", dir, "-c", "advice.detachedHead=false", "checkout", "--quiet", "--detach", baseCommit], { stdio: ["ignore", "pipe", "pipe"] });
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

export interface RepoTargets {
  failToPass: string[];
  passToPass: string[];
}

// Run the repo's own test command and score it SWE-bench style: a task is solved only when every
// fail-to-pass test is green AND no pass-to-pass test regressed. The grade is scoped to the
// fail-to-pass set, so passPct in interval.ts reads it the same way it reads hidden-test grades.
export function gradeRepo(dir: string, testCmd: string[], targets: RepoTargets, timeoutMs = 120_000): Grade {
  // A parent `node --test` sets NODE_TEST_CONTEXT, which switches children to an internal protocol. Clear it.
  const { NODE_TEST_CONTEXT: _ignored, ...env } = process.env;
  const r = spawnSync(testCmd[0], testCmd.slice(1), { cwd: dir, encoding: "utf8", timeout: timeoutMs, env });
  const seen = parseTap((r.stdout || "") + "\n" + (r.stderr || ""));
  const passed = (name: string) => seen.get(name) === true;
  const regressed = targets.passToPass.some((n) => !passed(n));
  const total = targets.failToPass.length;
  const green = regressed ? 0 : targets.failToPass.filter(passed).length;
  return { passed: green, failed: total - green, total };
}
