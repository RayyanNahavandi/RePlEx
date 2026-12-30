import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import type { Grade } from "../types.ts";
import type { RepoTargets } from "../grade-repo.ts";

// The shape the official swebench harness writes per instance (grading.py, get_eval_report). Keys are
// the harness's own spelling. Optional throughout because a failed or unapplied patch omits them.
export interface TestsStatus {
  FAIL_TO_PASS?: { success: string[]; failure: string[] };
  PASS_TO_PASS?: { success: string[]; failure: string[] };
  FAIL_TO_FAIL?: { success: string[]; failure: string[] };
  PASS_TO_FAIL?: { success: string[]; failure: string[] };
}

export interface InstanceReport {
  patch_is_None?: boolean;
  patch_exists?: boolean;
  patch_successfully_applied?: boolean;
  resolved?: boolean;
  infra_failure?: boolean;
  tests_status?: TestsStatus;
}

// Map one harness report to a Grade scoped to the fail-to-pass set, matching SWE-bench's "resolved":
// a task is fully solved only when every fail-to-pass test is in success and no pass-to-pass test
// regressed. A missing report, empty patch, unapplied patch or infra failure scores zero.
export function gradeReport(report: InstanceReport | null, targets: RepoTargets): Grade {
  const total = targets.failToPass.length;
  const zero: Grade = { passed: 0, failed: total, total };
  if (!report) return zero;
  if (report.patch_is_None || report.patch_exists === false || report.patch_successfully_applied === false || report.infra_failure) return zero;
  const ts = report.tests_status;
  if (!ts) return report.resolved ? { passed: total, failed: 0, total } : zero;
  const f2pSuccess = new Set(ts.FAIL_TO_PASS?.success ?? []);
  const regressed = (ts.PASS_TO_PASS?.failure ?? []).length > 0;
  const green = regressed ? 0 : targets.failToPass.filter((t) => f2pSuccess.has(t)).length;
  return { passed: green, failed: total - green, total };
}

// The per-instance report.json is an object keyed by instance_id; tolerate an already-unwrapped file.
export function readReport(file: string, instanceId: string): InstanceReport | null {
  let obj: Record<string, unknown>;
  try {
    obj = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
  const inner = obj[instanceId];
  if (inner && typeof inner === "object") return inner as InstanceReport;
  if ("resolved" in obj || "tests_status" in obj) return obj as InstanceReport;
  return null;
}

// Find <...>/<instanceId>/report.json under root, so the exact harness log layout need not be known.
export function locateReport(root: string, instanceId: string): string | null {
  let found: string | null = null;
  const walk = (dir: string) => {
    if (found) return;
    let entries: string[];
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of entries) {
      if (found) return;
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name === "report.json" && basename(dir) === instanceId) found = p;
    }
  };
  walk(root);
  return found;
}
