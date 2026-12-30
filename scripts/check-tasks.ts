import { cpSync, existsSync } from "node:fs";
import { join } from "node:path";
import { loadTasks } from "../lab/load.ts";
import { prepareWorkspace } from "../lab/workspace.ts";
import { gradeHidden } from "../lab/grade.ts";

// Every task's hidden tests must fail on the untouched fixture and pass on its reference solution.
const root = join(import.meta.dirname, "..");
const fixture = join(root, "fixtures/shop-app");
let bad = 0;
for (const task of loadTasks(join(root, process.argv[2] ?? "tasks"))) {
  const before = prepareWorkspace(fixture, { id: "baseline", tips: [], placeboChars: 0 });
  const after = prepareWorkspace(fixture, { id: "baseline", tips: [], placeboChars: 0 });
  try {
    const onFixture = gradeHidden(before.dir, task.hiddenDir);
    const ref = join(task.hiddenDir, "..", "reference");
    if (existsSync(ref)) cpSync(ref, after.dir, { recursive: true });
    const onReference = gradeHidden(after.dir, task.hiddenDir);
    const ok = onFixture.failed > 0 && onReference.total > 0 && onReference.passed === onReference.total;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "BAD "} ${task.id}: fixture ${onFixture.passed}/${onFixture.total}, reference ${onReference.passed}/${onReference.total}`);
  } finally {
    before.cleanup();
    after.cleanup();
  }
}
process.exit(bad ? 1 : 0);
