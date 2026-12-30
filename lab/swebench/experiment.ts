import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { AgentResult, Grade, RunRecord } from "../types.ts";

// Build the positive control's per-instance overlay: the control's own files (the CLAUDE.md that
// points the agent at CHEATSHEET.md) plus a CHEATSHEET.md holding this instance's gold patch. Written
// per instance because the fix differs per task; returns the directory to use as the overlay source.
export function buildCheatsheet(dir: string, patch: string, baseFilesDir: string | null): string {
  mkdirSync(dir, { recursive: true });
  if (baseFilesDir) cpSync(baseFilesDir, dir, { recursive: true });
  writeFileSync(join(dir, "CHEATSHEET.md"), patch);
  return dir;
}

const passPct = (r: RunRecord) => (r.grade.total ? (100 * r.grade.passed) / r.grade.total : 0);

// Keep a task only if its baseline mean pass rate sits in the band (default 20 to 80 percent), so
// there is room to move both ways. Pre-registered; calibration never runs the skill or the controls.
export function calibrationKeep(baseline: RunRecord[], lo = 20, hi = 80): Set<string> {
  const byTask = new Map<string, number[]>();
  for (const r of baseline) byTask.set(r.taskId, [...(byTask.get(r.taskId) ?? []), passPct(r)]);
  const keep = new Set<string>();
  for (const [taskId, xs] of byTask) {
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    if (mean >= lo && mean <= hi) keep.add(taskId);
  }
  return keep;
}

// Calibration gets n baseline streams so each instance has n runs to average. The main run gets n
// streams for each of runs A and B.
export const a3Streams = (calibrate: boolean, n: number): string[] =>
  calibrate
    ? Array.from({ length: n }, (_, i) => `C${i + 1}`)
    : ["A", "B"].flatMap((r) => Array.from({ length: n }, (_, i) => `${r}${i + 1}`));

// Conditions that lost more than `max` of their runs to infra failures within one run (A or B). Those
// runs are left out of scoring, so past this share the verdict rests on too few runs to trust.
export function infraOver(records: RunRecord[], infra: { conditionId: string }[], max = 0.1): string[] {
  const ids = new Set([...records.map((r) => r.conditionId), ...infra.map((f) => f.conditionId)]);
  return [...ids].filter((id) => {
    const lost = infra.filter((f) => f.conditionId === id).length;
    const kept = records.filter((r) => r.conditionId === id).length;
    return lost / (lost + kept) > max;
  }).sort();
}

export interface RecordParts {
  runId: string;
  instanceId: string;
  conditionId: string;
  repeat: number;
  model: string;
  agentName: string;
  grade: Grade;
  agent: AgentResult;
  diff: { filesChanged: number; linesAdded: number; linesRemoved: number };
}

// A SWE-bench run record. There are no traps on real-repo tasks (the leak guard is the grader applying
// the hidden test_patch, not the fixture overlay checks), so the trap list is always empty.
export function toRunRecord(p: RecordParts): RunRecord {
  return {
    runId: p.runId, taskId: p.instanceId, conditionId: p.conditionId, repeat: p.repeat,
    model: p.model, agentName: p.agentName, agent: p.agent, grade: p.grade, traps: [], diff: p.diff
  };
}
