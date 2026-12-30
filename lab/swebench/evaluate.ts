import { join } from "node:path";
import { spawnSync } from "node:child_process";
import type { Grade } from "../types.ts";
import type { RepoTargets } from "../grade-repo.ts";
import { gradeReport, readReport, locateReport } from "./report.ts";

// Invoking the official swebench harness. The command is configurable (and stubbed in tests with a
// fake binary); the default is the legacy module form documented in the evaluation guide. The harness
// is a system requirement (Python package `swebench` + Docker), not an npm dependency.
export interface EvaluateOptions {
  predictionsPath: string;
  runId: string;
  datasetName: string;
  command?: string[];
  maxWorkers?: number;
  cwd?: string;
  logsDir?: string;
  extraArgs?: string[];
  timeoutMs?: number;
  // The harness pulls images for the host's platform, and Docker Hub only has x86_64 ones, so on an
  // arm64 Mac every instance errors. Pulling them for linux/amd64 first lets them run under emulation.
  prePull?: { instanceIds: string[]; platform: string; docker?: string[] };
}

export interface EvalRun {
  ok: boolean;
  status: number | null;
  stdout: string;
  stderr: string;
  runRoot: string;
  cwd: string;
  pullErrors: string[];
}

// The harness's image name for an instance on Docker Hub.
export function imageName(instanceId: string): string {
  return `swebench/sweb.eval.x86_64.${instanceId.replace("__", "_1776_")}:latest`.toLowerCase();
}

function pullMissing(o: NonNullable<EvaluateOptions["prePull"]>): string[] {
  const [bin, ...pre] = o.docker ?? ["docker"];
  const run = (args: string[]) => spawnSync(bin, [...pre, ...args], { stdio: "ignore", timeout: 3_600_000 }).status === 0;
  return o.instanceIds.filter((id) => {
    const image = imageName(id);
    return !run(["image", "inspect", image]) && !run(["pull", "--platform", o.platform, image]);
  });
}

export function evaluate(opts: EvaluateOptions): EvalRun {
  const command = opts.command ?? ["python", "-m", "swebench.harness.run_evaluation"];
  const cwd = opts.cwd ?? process.cwd();
  const args = [
    ...command.slice(1),
    "--dataset_name", opts.datasetName,
    "--predictions_path", opts.predictionsPath,
    "--run_id", opts.runId,
    "--max_workers", String(opts.maxWorkers ?? 4),
    ...(opts.extraArgs ?? [])
  ];
  const pullErrors = opts.prePull ? pullMissing(opts.prePull) : [];
  const r = spawnSync(command[0], args, { cwd, encoding: "utf8", timeout: opts.timeoutMs ?? 3_600_000 });
  const runRoot = join(cwd, opts.logsDir ?? "logs", opts.runId);
  return { ok: r.status === 0, status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "", runRoot, cwd, pullErrors };
}

// Turn a finished run into a grade per instance, by locating and parsing each report.json.
export function gradeRun(run: EvalRun, targetsById: Map<string, RepoTargets>): Map<string, Grade> {
  const out = new Map<string, Grade>();
  for (const [instanceId, targets] of targetsById) {
    const path = locateReport(run.runRoot, instanceId);
    out.set(instanceId, gradeReport(path ? readReport(path, instanceId) : null, targets));
  }
  return out;
}
