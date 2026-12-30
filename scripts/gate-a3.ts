import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { loadInstances } from "../lab/swebench/load.ts";
import { runA3, type A3Instance, type InfraFailure } from "../lab/swebench/runner.ts";
import { a3Streams, buildCheatsheet, calibrationKeep, infraOver } from "../lab/swebench/experiment.ts";
import { gateA3, type Diff } from "../lab/swebench/gate.ts";
import { fingerprintMismatch, hashFiles, makeFingerprint, type Fingerprint } from "../lab/swebench/fingerprint.ts";
import { summarize } from "../lab/report.ts";
import { createClaudeAdapter } from "../lab/agents/claude.ts";
import type { Condition, RunRecord, Tip } from "../lab/types.ts";

// Gate A3, the real-repo pipeline experiment pre-registered in
// docs/decisions/2026-12-11-pipeline-experiment-spec.md. The run itself lives in lab/swebench/runner.ts,
// where it is tested end to end with a stub agent and a fake harness. This script parses flags, guards
// the key, and writes the report. The real run needs Docker, a Python `swebench`, and credit.
const { values: o } = parseArgs({ options: {
  model: { type: "string", default: "claude-sonnet-5-5" },
  dataset: { type: "string" },
  skill: { type: "string" },
  calibration: { type: "string" },
  budget: { type: "string", default: "40" },
  repeats: { type: "string", default: "6" },
  out: { type: "string" },
  calibrate: { type: "boolean", default: false },
  "analyze-only": { type: "boolean", default: false },
  "host-login": { type: "boolean", default: false }
} });

const root = join(import.meta.dirname, "..");
const day = new Date().toISOString().slice(0, 10);
const out = resolve(root, o.out ?? `results/gate-a3${o.calibrate ? "-calibration" : ""}-${day}`);
const n = Number(o.repeats);
const streams = a3Streams(o.calibrate!, n);
const MAX_INFRA = 0.1;

const fileTip = (id: string, filesDir: string): Tip => ({
  id, title: id, claim: id, sourceUrl: "https://github.com/RayyanNahavandi/RePlEx", sourceTier: "control",
  requires: [], env: {}, filesDir
});

if (o["analyze-only"] && !existsSync(out)) { console.log(`No results at ${out}.`); process.exit(1); }
if (!o["analyze-only"]) {
  if (!o.dataset) { console.log("Pass --dataset <instances.jsonl>, a SWE-bench export (see docs/swebench-setup.md)."); process.exit(1); }
  if (!o.skill && !o.calibrate) { console.log("Pass --skill <dir> with the subject skill's overlay files."); process.exit(1); }
  if (!o.calibration && !o.calibrate) { console.log("Pass --calibration <dir>, the calibration results these instances were picked from."); process.exit(1); }
  if (!o["host-login"] && !process.env.LAB_ANTHROPIC_API_KEY) {
    console.log("The real run bills to LAB_ANTHROPIC_API_KEY so it can't use up the weekly allowance. Set it, or pass --host-login on purpose.");
    process.exit(1);
  }

  const dataset = resolve(root, o.dataset);
  const instances: A3Instance[] = loadInstances(dataset);
  const controlFiles = join(root, "controls/control-cheatsheet/files");

  // Scores are only comparable under the same setup, so check this run against its calibration (and
  // against anything already in --out) before spending. See lab/swebench/fingerprint.ts.
  const py = spawnSync("python", ["-c", "from importlib.metadata import version; print(version('swebench'))"], { encoding: "utf8" });
  if (py.status !== 0) { console.log("Couldn't read the swebench version from `python`. Activate the env that has swebench installed."); process.exit(1); }
  const fp = makeFingerprint({
    model: o.model!, swebench: py.stdout.trim(), code: hashFiles(root, ["lab", "scripts/gate-a3.ts"]), instances,
    tips: o.calibrate ? undefined : { skill: hashFiles(resolve(root, o.skill!), ["."]), "control-cheatsheet": hashFiles(controlFiles, ["."]) }
  });
  if (!o.calibrate) {
    const calFile = join(resolve(root, o.calibration!), "fingerprint.json");
    if (!existsSync(calFile)) { console.log(`No fingerprint at ${calFile}. Rerun calibration with this version of the script.`); process.exit(1); }
    const bad = fingerprintMismatch(JSON.parse(readFileSync(calFile, "utf8")), fp);
    if (bad.length) { console.log(`This run doesn't match its calibration:\n- ${bad.join("\n- ")}`); process.exit(1); }
  }
  const outFile = join(out, "fingerprint.json");
  if (existsSync(outFile) && readFileSync(outFile, "utf8") !== JSON.stringify(fp, null, 2) + "\n") {
    console.log(`${out} already holds results from a different setup. Use a new --out.`);
    process.exit(1);
  }
  mkdirSync(out, { recursive: true });
  writeFileSync(outFile, JSON.stringify(fp, null, 2) + "\n");
  const conditionsFor = (i: A3Instance): Condition[] => {
    if (o.calibrate) return [{ id: "baseline", tips: [], placeboChars: 0 }];
    return [
      { id: "baseline", tips: [], placeboChars: 0 },
      { id: "skill", tips: [fileTip("skill", resolve(root, o.skill!))], placeboChars: 0 },
      { id: "control-null", tips: [], placeboChars: 0 },
      { id: "control-cheatsheet", tips: [fileTip("control-cheatsheet", buildCheatsheet(join(out, "cheatsheets", i.instanceId), i.patch, controlFiles))], placeboChars: 0 }
    ];
  };
  const adapter = createClaudeAdapter({ apiKey: process.env.LAB_ANTHROPIC_API_KEY || undefined });
  console.log(process.env.LAB_ANTHROPIC_API_KEY ? "Billing to LAB_ANTHROPIC_API_KEY" : "No LAB_ANTHROPIC_API_KEY, using the host login");
  console.log(`${instances.length} instances x ${streams.length} streams on ${o.model}, $${Number(o.budget).toFixed(2)} cap split across streams`);
  const r = await runA3({
    instances, streams, conditionsFor, adapter, model: o.model!, outDir: out, budgetUsd: Number(o.budget),
    datasetName: dataset, pullPlatform: process.arch === "arm64" ? "linux/amd64" : undefined, log: (line) => console.log(line)
  });
  console.log(`Spent $${r.spentUsd.toFixed(2)}. ${r.records.length} graded, ${r.infra.length} infra failures.${r.stoppedStreams.length ? ` Capped: ${r.stoppedStreams.join(", ")}.` : ""}`);
  if (r.creditStop) { console.log("Stopped early on a credit or rate limit error. The report below covers what finished."); }
}

const lines = (f: string) => (existsSync(f) ? readFileSync(f, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const runOf = (prefix: string): RunRecord[] => streams.filter((s) => s.startsWith(prefix)).flatMap((s) => lines(join(out, `${s}.jsonl`)));
const allInfra: InfraFailure[] = lines(join(out, "infra.jsonl"));
const fpFile = join(out, "fingerprint.json");
const fingerprint: Fingerprint | null = existsSync(fpFile) ? JSON.parse(readFileSync(fpFile, "utf8")) : null;
const setup = fingerprint ? `Setup: swebench ${fingerprint.swebench}, code ${fingerprint.code}, ${Object.keys(fingerprint.instances).length} instances fingerprinted.` : "Setup: no fingerprint recorded.";
const infraOf = (prefix: string) => allInfra.filter((f) => f.runId.startsWith(prefix));
const ci = (d: Diff) => (Number.isFinite(d.point) ? `${d.point.toFixed(1)} [${d.lo.toFixed(1)}, ${d.hi.toFixed(1)}]` : "n/a");
const table = (rs: RunRecord[], infra: InfraFailure[]) => [
  "| Condition | n | Pass % | Mean tokens | Mean cost | Agent errors | Infra failures |",
  "|---|---|---|---|---|---|---|",
  ...[...summarize(rs)].map(([id, s]) =>
    `| ${id} | ${s.n} | ${s.passRate.toFixed(1)} | ${Math.round(s.meanTokens)} | $${s.meanCost.toFixed(4)} | ${rs.filter((r) => r.conditionId === id && !r.agent.ok).length} | ${infra.filter((f) => f.conditionId === id).length} |`)
].join("\n");

let report: string;
if (o.calibrate) {
  const C = runOf("C").filter((r) => r.conditionId === "baseline"), infraC = infraOf("C");
  const keep = calibrationKeep(C);
  const tasks = [...new Set(C.map((r) => r.taskId))].sort();
  const rows = tasks.map((t) => {
    const rs = C.filter((r) => r.taskId === t);
    const mean = rs.reduce((s, r) => s + (r.grade.total ? (100 * r.grade.passed) / r.grade.total : 0), 0) / rs.length;
    return `| ${t} | ${rs.length} | ${mean.toFixed(0)} | ${keep.has(t) ? "keep" : "drop"} |`;
  });
  report = `# Gate A3 calibration

Model: ${o.model}. Baseline only, ${n} streams. Keep band 20 to 80 percent. Infra failures: ${infraC.length}, left out of the means.
${setup}

| Instance | Runs | Baseline pass % | In band |
|---|---|---|---|
${rows.join("\n")}

${keep.size} of ${tasks.length} instances are usable.

${table(C, infraC)}
`;
  writeFileSync(join(out, "calibration.json"), JSON.stringify([...keep], null, 2) + "\n");
} else {
  const A = runOf("A"), B = runOf("B"), infraA = infraOf("A"), infraB = infraOf("B");
  const g = gateA3(A, B, { skill: "skill", controls: { "control-cheatsheet": "helps", "control-null": "none" } });
  const badA = infraOver(A, infraA, MAX_INFRA), badB = infraOver(B, infraB, MAX_INFRA);
  const valid = badA.length === 0 && badB.length === 0;
  const pass = g.pass && valid;
  const totalCost = g.totalCostUsd + [...infraA, ...infraB].reduce((s, f) => s + (f.costUsd ?? 0), 0);
  const row = (r: (typeof g.controls)[number]) =>
    `| ${r.id} | ${r.verdictA} | ${r.verdictB} | ${r.same ? "yes" : "no"} | ${ci(r.detailA.passVsBase)} | ${ci(r.detailB.passVsBase)} |`;
  const validity = valid
    ? ""
    : `\n**Not valid.** Infra failures took more than ${MAX_INFRA * 100}% of runs for ${[...badA.map((c) => `${c} in A`), ...badB.map((c) => `${c} in B`)].join(", ")}. Fix the infra and rerun before reading any verdict.\n`;
  report = `# Gate A3 results

Model: ${o.model}. Runs A and B, ${n} streams each. Total cost: $${totalCost.toFixed(2)}, including runs lost to infra failures.
${setup}
Intervals are 95% bootstrap intervals of the pass-rate difference (points) versus baseline, resampled within each task.
${validity}
**Gate A3: ${pass ? "PASS" : "FAIL"}.** Positive and negative controls ${g.controlsOk ? "landed as required" : "did not land as required"}. The skill ${g.skill.same ? `was stable (${g.skill.verdictA})` : "was not stable between runs"}.

## Skill and controls

| Condition | Run A | Run B | Same | Pass A | Pass B |
|---|---|---|---|---|---|
${[g.skill, ...g.controls].map(row).join("\n")}

## Run A

${table(A, infraA)}

## Run B

${table(B, infraB)}
`;
  writeFileSync(join(out, "summary.json"), JSON.stringify({ ...g, totalCostUsd: Math.round(totalCost * 100) / 100, pass, valid, infraOver: { A: badA, B: badB }, fingerprint }, null, 2) + "\n");
}
writeFileSync(join(out, "report.md"), report);
console.log(report);
