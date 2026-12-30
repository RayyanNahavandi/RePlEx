import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { loadTasks, loadTips } from "../lab/load.ts";
import { buildConditions } from "../lab/conditions.ts";
import { runLab } from "../lab/run.ts";
import { summarize } from "../lab/report.ts";
import { gateA } from "../lab/gate-a.ts";
import { createClaudeAdapter } from "../lab/agents/claude.ts";
import type { RunRecord } from "../lab/types.ts";

// Two independent Lab runs (A and B), each with 2 repeats. Each repeat is its own stream so all four run in parallel.
const { values: o } = parseArgs({ options: {
  model: { type: "string", default: "claude-haiku-5-5" },
  budget: { type: "string", default: "30" },
  out: { type: "string", default: `results/gate-a-${new Date().toISOString().slice(0, 10)}` },
  "analyze-only": { type: "boolean", default: false }
} });
const root = join(import.meta.dirname, "..");
const out = join(root, o.out!);
const tips = loadTips(join(root, "tips"));
const tasks = loadTasks(join(root, "tasks"));
const conditions = buildConditions(tips).filter((c) => !c.id.includes("stack"));
const streams = ["A1", "A2", "B1", "B2"];

if (!o["analyze-only"]) {
  const adapter = createClaudeAdapter();
  const perStream = Number(o.budget) / streams.length;
  console.log(`${tasks.length} tasks x ${conditions.length} conditions x ${streams.length} streams on ${o.model}, $${perStream} cap per stream`);
  const results = await Promise.all(streams.map((s) => runLab({
    runId: s[0], tasks, conditions, repeats: 1, adapter, model: o.model!, fixtureDir: join(root, "fixtures/shop-app"),
    outFile: join(out, `${s}.jsonl`), budgetUsd: perStream,
    onRun: (r, spent) => {
      const traps = r.traps.filter((t) => t.violated).map((t) => t.id).join(",") || "-";
      const err = r.agent.error ? ` ERR ${r.agent.error.slice(0, 80)}` : "";
      console.log(`${s} ${r.taskId} ${r.conditionId} pass ${r.grade.passed}/${r.grade.total} traps ${traps} ${r.agent.turns}t $${r.agent.costUsd.toFixed(4)} (stream $${spent.toFixed(2)})${err}`);
    }
  })));
  results.forEach((r, i) => { if (r.stoppedForBudget) console.log(`${streams[i]} stopped at the budget cap`); });
}

const read = (s: string): RunRecord[] => {
  const f = join(out, `${s}.jsonl`);
  return existsSync(f) ? readFileSync(f, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
};
const A = [...read("A1"), ...read("A2")];
const B = [...read("B1"), ...read("B2")];
const g = gateA(A, B, tips.map((t) => t.id));
const pct = (x: number) => x.toFixed(1);
const table = (rs: RunRecord[]) => [
  "| Condition | n | Pass % | Mean tokens | Mean cost | Trap % | Errors |",
  "|---|---|---|---|---|---|---|",
  ...[...summarize(rs)].map(([id, s]) =>
    `| ${id} | ${s.n} | ${pct(s.passRate)} | ${Math.round(s.meanTokens)} | $${s.meanCost.toFixed(4)} | ${pct(s.trapRate)} | ${rs.filter((r) => r.conditionId === id && !r.agent.ok).length} |`)
].join("\n");
const gateRows = g.rows.map((r) => `| ${r.tip} | ${r.verdictA} | ${r.verdictB} | ${r.same ? "yes" : "no"} | $${r.costUsd.toFixed(2)} |`).join("\n");
const report = `# Gate A results

Model: ${o.model}. Tasks: ${tasks.length}. Two independent runs (A and B), 2 repeats per task in each. Total cost: $${g.totalCostUsd}.

**Gate A: ${g.pass ? "PASS" : "FAIL"}.** ${g.matches} of ${tips.length} tips got the same verdict in both runs (needs ${Math.ceil(0.8 * tips.length)}). Every tip must cost under $10.

| Tip | Run A | Run B | Same | Cost (incl. baseline share) |
|---|---|---|---|---|
${gateRows}

## Run A

${table(A)}

## Run B

${table(B)}
`;
writeFileSync(join(out, "summary.json"), JSON.stringify(g, null, 2) + "\n");
writeFileSync(join(out, "report.md"), report);
console.log(report);
