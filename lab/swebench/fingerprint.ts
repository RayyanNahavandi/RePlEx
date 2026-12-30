import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { A3Instance } from "./runner.ts";

// What a Gate A3 score depends on besides the agent's luck. Pass rates are only comparable when these
// match, so the A/B run checks them against the calibration it was picked from before spending anything.
export interface Fingerprint {
  model: string;
  swebench: string; // installed harness version
  code: string; // hash of the runner and grading code
  instances: Record<string, string>; // instance id to a hash of its task, gold patch and tests
  tips?: Record<string, string>; // recorded for the report, not compared (calibration runs no tips)
}

const sha = (s: string | Buffer) => createHash("sha256").update(s).digest("hex").slice(0, 16);

// Hash files and folders by path relative to root and content, so two clones of the same commit agree
// and any edit, added file or removed file changes the result.
export function hashFiles(root: string, rels: string[]): string {
  const files: string[] = [];
  const walk = (rel: string) => {
    if (statSync(join(root, rel)).isDirectory()) for (const e of readdirSync(join(root, rel))) walk(`${rel}/${e}`);
    else files.push(rel);
  };
  rels.forEach(walk);
  const h = createHash("sha256");
  for (const f of files.sort()) h.update(`${f}\0`).update(readFileSync(join(root, f))).update("\0");
  return h.digest("hex").slice(0, 16);
}

const instanceHash = (i: A3Instance) =>
  sha(JSON.stringify([i.instanceId, i.repo, i.baseCommit, i.problemStatement, i.patch, i.failToPass, i.passToPass]));

export function makeFingerprint(o: { model: string; swebench: string; code: string; instances: A3Instance[]; tips?: Record<string, string> }): Fingerprint {
  const fp: Fingerprint = { model: o.model, swebench: o.swebench, code: o.code, instances: Object.fromEntries(o.instances.map((i) => [i.instanceId, instanceHash(i)])) };
  if (o.tips) fp.tips = o.tips;
  return fp;
}

// Reasons this run can't lean on that calibration. Empty means it can.
export function fingerprintMismatch(cal: Fingerprint, run: Fingerprint): string[] {
  const out: string[] = [];
  if (cal.model !== run.model) out.push(`model: calibration used ${cal.model}, this run uses ${run.model}`);
  if (cal.swebench !== run.swebench) out.push(`swebench: calibration used ${cal.swebench}, this run uses ${run.swebench}`);
  if (cal.code !== run.code) out.push("code: the runner or grading code changed since calibration");
  for (const [id, h] of Object.entries(run.instances).sort()) {
    if (!(id in cal.instances)) out.push(`${id} was not calibrated`);
    else if (cal.instances[id] !== h) out.push(`${id} changed since calibration`);
  }
  return out;
}
