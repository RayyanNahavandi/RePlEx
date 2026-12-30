import { join } from "node:path";
import { parseArgs } from "node:util";
import { loadTasks } from "../lab/load.ts";
import { runLab } from "../lab/run.ts";
import { createClaudeAdapter } from "../lab/agents/claude.ts";

// Baseline-only runs to check each task sits in the pre-registered band (Gate A2: 30% to 80% mean pass).
const { values: o } = parseArgs({ options: {
  tasks: { type: "string", default: "tasks-a2" },
  model: { type: "string", default: "claude-haiku-5-5" },
  repeats: { type: "string", default: "4" },
  out: { type: "string", default: "results/calibration" },
  only: { type: "string" }
} });
const root = join(import.meta.dirname, "..");
const tasks = loadTasks(join(root, o.tasks!)).filter((t) => !o.only || o.only.split(",").includes(t.id));
const baseline = [{ id: "baseline", tips: [], placeboChars: 0 }];
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const results = await Promise.all(Array.from({ length: Number(o.repeats) }, (_, i) => runLab({
  runId: `cal${i}`, tasks, conditions: baseline, repeats: 1, adapter: createClaudeAdapter(), model: o.model!,
  fixtureDir: join(root, "fixtures/shop-app"), outFile: join(root, o.out!, `${stamp}-${i}.jsonl`), budgetUsd: 2
})));
const records = results.flatMap((r) => r.records);
for (const t of tasks) {
  const rs = records.filter((r) => r.taskId === t.id);
  const pct = rs.map((r) => (r.grade.total ? (100 * r.grade.passed) / r.grade.total : 0));
  const mean = pct.reduce((a, b) => a + b, 0) / pct.length;
  console.log(`${mean >= 30 && mean <= 80 ? "IN  " : "OUT "} ${t.id.padEnd(24)} mean ${mean.toFixed(0)}%  runs ${pct.map((p) => p.toFixed(0)).join(" ")}`);
}
console.log(`cost $${records.reduce((s, r) => s + r.agent.costUsd, 0).toFixed(3)}`);
