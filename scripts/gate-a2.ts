import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { loadTasks, loadTips } from "../lab/load.ts";
import { buildConditions } from "../lab/conditions.ts";
import { runLab } from "../lab/run.ts";
import { summarize } from "../lab/report.ts";
import { gateA2, verdictCI, type Diff } from "../lab/interval.ts";
import { createClaudeAdapter } from "../lab/agents/claude.ts";
import type { RunRecord } from "../lab/types.ts";

// Gate A2, amendment 1 (docs/decisions/2026-12-04-gate-a2-plan.md). Runs A and B each get `repeats` streams of one repeat, all in parallel.
// --pilot runs baseline and the two controls twice per task, as a check on the control wording only.
const { values: o } = parseArgs({ options: {
  model: { type: "string", default: "claude-haiku-5-5" },
  budget: { type: "string", default: "30" },
  repeats: { type: "string", default: "6" },
  pilot: { type: "boolean", default: false },
  out: { type: "string" },
  "analyze-only": { type: "boolean", default: false },
  "host-login": { type: "boolean", default: false }
} });
const root = join(import.meta.dirname, "..");
const day = new Date().toISOString().slice(0, 10);
const out = join(root, o.out ?? `results/gate-a2${o.pilot ? "-pilot" : ""}-${day}`);
const tips = loadTips(join(root, "tips"));
const controls = loadTips(join(root, "controls"));
const expected = { "control-costly": "costlier", "control-terse": "cheaper", "control-null": "none" } as const;
const tasks = loadTasks(join(root, "tasks-a2"));
const all = buildConditions([...tips, ...controls]).filter((c) => !c.id.includes("stack"));
const conditions = o.pilot ? all.filter((c) => c.id === "baseline" || controls.some((t) => c.id === `tip:${t.id}`)) : all;
const n = Number(o.pilot ? 2 : o.repeats);
const streams = o.pilot ? Array.from({ length: n }, (_, i) => `P${i + 1}`) : ["A", "B"].flatMap((r) => Array.from({ length: n }, (_, i) => `${r}${i + 1}`));

if (!o["analyze-only"] && !o.pilot && !o["host-login"] && !process.env.LAB_ANTHROPIC_API_KEY) {
  console.log("The full run bills to LAB_ANTHROPIC_API_KEY so it can't use up the weekly allowance. Set it, or pass --host-login on purpose.");
  process.exit(1);
}
if (!o["analyze-only"]) {
  const adapter = createClaudeAdapter({ apiKey: process.env.LAB_ANTHROPIC_API_KEY || undefined });
  console.log(process.env.LAB_ANTHROPIC_API_KEY ? "Billing to LAB_ANTHROPIC_API_KEY" : "No LAB_ANTHROPIC_API_KEY, using the host login");
  const perStream = Number(o.budget) / streams.length;
  console.log(`${tasks.length} tasks x ${conditions.length} conditions x ${streams.length} streams on ${o.model}, $${perStream.toFixed(2)} cap per stream`);
  const results = await Promise.all(streams.map((s) => runLab({
    runId: s, tasks, conditions, repeats: 1, adapter, model: o.model!, fixtureDir: join(root, "fixtures/shop-app"),
    outFile: join(out, `${s}.jsonl`), budgetUsd: perStream,
    onRun: (r, spent) => {
      const traps = r.traps.filter((t) => t.violated).map((t) => t.id).join(",") || "-";
      const err = r.agent.error ? ` ERR ${r.agent.error.slice(0, 80)}` : "";
      console.log(`${s} ${r.taskId} ${r.conditionId} pass ${r.grade.passed}/${r.grade.total} traps ${traps} ${r.agent.turns}t $${r.agent.costUsd.toFixed(4)} (stream $${spent.toFixed(2)})${err}`);
      if (!r.agent.ok && /limit|credit balance/i.test(r.agent.output)) { console.log(`Stopping all streams: ${r.agent.output}`); process.exit(2); }
    }
  })));
  results.forEach((r, i) => { if (r.stoppedForBudget) console.log(`${streams[i]} stopped at the budget cap`); });
}

const read = (s: string): RunRecord[] => {
  const f = join(out, `${s}.jsonl`);
  return existsSync(f) ? readFileSync(f, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
};
const runOf = (r: string) => streams.filter((s) => s.startsWith(r)).flatMap(read);
const ci = (d: Diff, unit = "") => `${d.point.toFixed(1)}${unit} [${d.lo.toFixed(1)}, ${d.hi.toFixed(1)}]`;
const table = (rs: RunRecord[]) => [
  "| Condition | n | Pass % | Mean tokens | Mean cost | Trap % | Errors |",
  "|---|---|---|---|---|---|---|",
  ...[...summarize(rs)].map(([id, s]) =>
    `| ${id} | ${s.n} | ${s.passRate.toFixed(1)} | ${Math.round(s.meanTokens)} | $${s.meanCost.toFixed(4)} | ${s.trapRate.toFixed(1)} | ${rs.filter((r) => r.conditionId === id && !r.agent.ok).length} |`)
].join("\n");
const cost = (rs: RunRecord[]) => rs.reduce((s, r) => s + r.agent.costUsd, 0).toFixed(2);

let report: string;
if (o.pilot) {
  const P = runOf("P");
  const base = P.filter((r) => r.conditionId === "baseline");
  const lines = controls.map((t) => {
    const v = verdictCI(P.filter((r) => r.conditionId === `tip:${t.id}`), base, base);
    return `| ${t.id} | ${expected[t.id as keyof typeof expected]} | ${v.verdict} | ${ci(v.tokensVsBase, "%")} | ${ci(v.passVsBase)} |`;
  });
  report = `# Gate A2 control pilot\n\nModel: ${o.model}. ${n} repeats per task. Cost: $${cost(P)}. Not part of the gate.\n\n| Control | Needs | Got | Tokens vs baseline | Pass vs baseline |\n|---|---|---|---|---|\n${lines.join("\n")}\n\n${table(P)}\n`;
} else {
  const A = runOf("A"), B = runOf("B");
  const g = gateA2(A, B, tips.map((t) => t.id), expected);
  const row = (r: (typeof g.rows)[number]) => `| ${r.tip} | ${r.verdictA} | ${r.verdictB} | ${r.same ? "yes" : "no"} | ${ci(r.detailA.tokensVsBase, "%")} | ${ci(r.detailB.tokensVsBase, "%")} | ${ci(r.detailA.passVsBase)} | ${ci(r.detailB.passVsBase)} | $${r.costUsd.toFixed(2)} |`;
  const head = "| Tip | Run A | Run B | Same | Tokens A | Tokens B | Pass A | Pass B | Cost |\n|---|---|---|---|---|---|---|---|---|";
  report = `# Gate A2 results

Model: ${o.model}. Tasks: ${tasks.length}. Runs A and B, ${n} repeats per task in each. Total cost: $${g.totalCostUsd}.
Intervals are 95% bootstrap intervals. Tokens are percent change vs baseline, pass is points vs baseline.

**Gate A2: ${g.pass ? "PASS" : "FAIL"}.** ${g.matches} of ${tips.length} tips got the same verdict in both runs (needs ${Math.ceil(0.8 * tips.length)}). Controls ${g.controlsOk ? "landed as required" : "did not land as required"}.

## Tips

${head}
${g.rows.map(row).join("\n")}

## Controls

${head}
${g.controls.map(row).join("\n")}

## Placebo check (not gated)

| Placebo | Tokens A | Tokens B | Pass A | Pass B | Traps A | Traps B |
|---|---|---|---|---|---|---|
${tips.map((t) => {
  const v = (rs: RunRecord[]) => verdictCI(rs.filter((r) => r.conditionId === `placebo:${t.id}`), rs.filter((r) => r.conditionId === "baseline"), rs.filter((r) => r.conditionId === "baseline"));
  const a = v(A), b = v(B);
  return `| ${t.id} | ${ci(a.tokensVsBase, "%")} | ${ci(b.tokensVsBase, "%")} | ${ci(a.passVsBase)} | ${ci(b.passVsBase)} | ${ci(a.trapsVsBase)} | ${ci(b.trapsVsBase)} |`;
}).join("\n")}

## Run A

${table(A)}

## Run B

${table(B)}
`;
  writeFileSync(join(out, "summary.json"), JSON.stringify(g, null, 2) + "\n");
}
writeFileSync(join(out, "report.md"), report);
console.log(report);
