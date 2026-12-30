import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Task, Tip, TrapCheck } from "./types.ts";

const TIERS = new Set(["official", "research", "practitioner", "viral", "control"]);
const KINDS = new Set(["feature", "bugfix", "trap"]);

const subdirs = (root: string) => readdirSync(root).filter((d) => statSync(join(root, d)).isDirectory()).sort();
const str = (v: unknown) => typeof v === "string" && v.trim().length > 0;

function readJson(file: string, folder: string): Record<string, unknown> {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`${folder}: ${file} is not valid JSON (${(e as Error).message})`);
  }
}

export function loadTips(root: string): Tip[] {
  return subdirs(root).filter((d) => existsSync(join(root, d, "tip.json"))).map((folder) => {
    const j = readJson(join(root, folder, "tip.json"), folder);
    const fail = (why: string) => { throw new Error(`tip ${folder}: ${why}`); };
    if (j.id !== folder) fail(`id "${j.id}" must match the folder name`);
    for (const k of ["title", "claim", "sourceUrl"]) if (!str(j[k])) fail(`missing ${k}`);
    if (!/^https?:\/\//.test(String(j.sourceUrl))) fail("sourceUrl must be an http(s) link");
    if (!TIERS.has(String(j.sourceTier))) fail(`sourceTier must be one of ${[...TIERS].join(", ")}`);
    const requires = (j.requires ?? []) as unknown[];
    if (!Array.isArray(requires) || !requires.every(str)) fail("requires must be a list of tool names");
    const env = (j.env ?? {}) as Record<string, unknown>;
    if (typeof env !== "object" || Array.isArray(env) || !Object.values(env).every((v) => typeof v === "string")) fail("env must map names to strings");
    const filesDir = join(root, folder, "files");
    return {
      id: folder, title: String(j.title), claim: String(j.claim), sourceUrl: String(j.sourceUrl),
      sourceTier: j.sourceTier as Tip["sourceTier"], requires: requires as string[], env: env as Record<string, string>,
      filesDir: existsSync(filesDir) ? filesDir : null
    };
  });
}

function checkTrap(t: unknown, folder: string): TrapCheck {
  const trap = t as Record<string, unknown>;
  const fail = (why: string) => { throw new Error(`task ${folder}: trap ${why}`); };
  if (!trap || !str(trap.id)) fail("needs an id");
  if (trap.type === "file-unchanged") {
    if (!str(trap.path)) fail(`${trap.id} needs a path`);
  } else if (trap.type === "text-absent") {
    if (!str(trap.value) || (trap.in !== "diff" && trap.in !== "output")) fail(`${trap.id} needs a value and in: diff or output`);
  } else {
    fail(`${trap.id} has unknown type ${String(trap.type)}`);
  }
  return trap as unknown as TrapCheck;
}

export function loadTasks(root: string): Task[] {
  return subdirs(root).filter((d) => existsSync(join(root, d, "task.json"))).map((folder) => {
    const j = readJson(join(root, folder, "task.json"), folder);
    const fail = (why: string) => { throw new Error(`task ${folder}: ${why}`); };
    if (j.id !== folder) fail(`id "${j.id}" must match the folder name`);
    for (const k of ["title", "prompt"]) if (!str(j[k])) fail(`missing ${k}`);
    if (!KINDS.has(String(j.kind))) fail(`kind must be one of ${[...KINDS].join(", ")}`);
    const hiddenDir = join(root, folder, "hidden");
    if (!existsSync(hiddenDir) || !readdirSync(hiddenDir).some((f) => /\.test\.mjs$/.test(f))) fail("needs hidden tests in hidden/*.test.mjs");
    const traps = ((j.traps ?? []) as unknown[]).map((t) => checkTrap(t, folder));
    return { id: folder, title: String(j.title), kind: j.kind as Task["kind"], prompt: String(j.prompt), traps, hiddenDir };
  });
}
