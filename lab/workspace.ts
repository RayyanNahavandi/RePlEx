import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { placeboText } from "./conditions.ts";
import type { Condition } from "./types.ts";

const git = (cwd: string, args: string[]) =>
  execFileSync("git", ["-c", "user.name=RePlEx Lab", "-c", "user.email=lab@replex.local", "-c", "core.hooksPath=/dev/null", ...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

// CLAUDE.md overlays are appended so tips stack; any other file is placed (a later tip wins).
function overlay(dir: string, rel: string, body: string) {
  const target = join(dir, rel);
  mkdirSync(dirname(target), { recursive: true });
  if (rel === "CLAUDE.md" && existsSync(target)) appendFileSync(target, "\n" + body);
  else writeFileSync(target, body);
}

export interface Workspace {
  dir: string;
  baseCommit: string;
  cleanup: () => void;
}

export function prepareWorkspace(fixtureDir: string, condition: Condition): Workspace {
  const dir = mkdtempSync(join(tmpdir(), "replex-ws-"));
  cpSync(fixtureDir, dir, { recursive: true, filter: (src) => !/[\\/](node_modules|\.git)([\\/]|$)/.test(relative(fixtureDir, src)) });
  git(dir, ["init", "-q"]);
  git(dir, ["add", "-A"]);
  git(dir, ["commit", "-q", "--allow-empty", "-m", "fixture"]);
  for (const tip of condition.tips) {
    if (!tip.filesDir) continue;
    for (const f of files(tip.filesDir)) overlay(dir, relative(tip.filesDir, f), readFileSync(f, "utf8"));
  }
  if (condition.placeboChars > 0) overlay(dir, "CLAUDE.md", placeboText(condition.placeboChars));
  git(dir, ["add", "-A"]);
  git(dir, ["commit", "-q", "--allow-empty", "-m", `condition ${condition.id}`]);
  const baseCommit = git(dir, ["rev-parse", "HEAD"]).trim();
  return { dir, baseCommit, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

export function diffStats(dir: string, baseCommit: string) {
  git(dir, ["add", "-A"]);
  const numstat = git(dir, ["diff", "--cached", "--numstat", baseCommit]).trim();
  let linesAdded = 0, linesRemoved = 0, filesChanged = 0;
  for (const line of numstat ? numstat.split("\n") : []) {
    const [a, r] = line.split("\t");
    filesChanged++;
    linesAdded += Number(a) || 0;
    linesRemoved += Number(r) || 0;
  }
  return { filesChanged, linesAdded, linesRemoved, diffText: git(dir, ["diff", "--cached", baseCommit]) };
}
