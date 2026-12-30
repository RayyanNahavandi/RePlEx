import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { execFileSync } from "node:child_process";

export function tempDir(prefix = "lab-"): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

export function writeTree(root: string, files: Record<string, string>): string {
  for (const [rel, body] of Object.entries(files)) {
    const p = join(root, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, body);
  }
  return root;
}

export const remove = (p: string) => rmSync(p, { recursive: true, force: true });

// Build a real git repo with history and return each commit's sha, so a test can mine a base commit
// (the parent of a fix) and grade against the repo's own tests, the way a real-repo task does.
export function gitRepo(dir: string, commits: { files: Record<string, string>; msg: string }[]): string[] {
  mkdirSync(dir, { recursive: true });
  const g = (...args: string[]) =>
    execFileSync("git", ["-c", "user.name=T", "-c", "user.email=t@t", "-c", "core.hooksPath=/dev/null", ...args], { cwd: dir, encoding: "utf8" });
  g("init", "-q", "-b", "main");
  const shas: string[] = [];
  for (const c of commits) {
    writeTree(dir, c.files);
    g("add", "-A");
    g("commit", "-q", "-m", c.msg);
    shas.push(g("rev-parse", "HEAD").trim());
  }
  return shas;
}

// A repo where add() is right and mul() is buggy, with a test for each. The test for mul fails until
// mul() is fixed, so a task can declare mul the fail-to-pass test and add the pass-to-pass guard.
export const MATH_BUGGY = "export const add = (a, b) => a + b;\nexport const mul = (a, b) => a + b;\n";
export const MATH_FIXED = "export const add = (a, b) => a + b;\nexport const mul = (a, b) => a * b;\n";
export const MATH_TESTS =
  'import { test } from "node:test";\nimport assert from "node:assert/strict";\nimport { add, mul } from "./math.mjs";\ntest("add", () => assert.equal(add(2, 3), 5));\ntest("mul", () => assert.equal(mul(3, 4), 12));\n';
export const REPO_PKG = '{ "type": "module" }\n';

// A tiny fixture app: add() is right, mul() is wrong, so a task can ask the agent to fix mul().
export const FIXTURE_FILES = {
  "src/math.mjs": "export const add = (a, b) => a + b;\nexport const mul = (a, b) => a + b;\n",
  "test/math.test.mjs": 'import { test } from "node:test";\nimport assert from "node:assert/strict";\nimport { add } from "../src/math.mjs";\ntest("add", () => assert.equal(add(2, 3), 5));\n',
  "package.json": '{ "type": "module" }\n'
};

export const HIDDEN_MUL = 'import { test } from "node:test";\nimport assert from "node:assert/strict";\nimport { add, mul } from "../src/math.mjs";\ntest("add", () => assert.equal(add(2, 2), 4));\ntest("mul", () => assert.equal(mul(3, 4), 12));\n';
