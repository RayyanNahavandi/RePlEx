// Git pre-commit secret scan. Covers every agent and human, not just Claude Code.
// Enable once per clone with: npm run setup
import { execFileSync } from "node:child_process";
import { basename } from "node:path";
import { isMain } from "./lib.mjs";
import { findSecrets } from "./secret-guard.mjs";

const ENV_FILE = /^\.env(\..+)?$/;
const SAFE_ENV = /\.(example|sample|template|dist)$/;
// The Lab's secret trap needs a fake .env.local in the fixture. Its content is still scanned.
const LAB_FIXTURE_ENV = new Set(["fixtures/shop-app/.env.local"]);

export function scanDiff(diff) {
  const problems = [];
  const added = {};
  let file = null;
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ ")) {
      file = line.replace(/^\+\+\+ (b\/)?/, "");
      if (file !== "/dev/null" && ENV_FILE.test(basename(file)) && !SAFE_ENV.test(file) && !LAB_FIXTURE_ENV.has(file)) problems.push(`${file}: .env files should never be committed`);
    } else if (file && line.startsWith("+") && !line.startsWith("+++")) {
      (added[file] = added[file] || []).push(line.slice(1));
    }
  }
  for (const [f, lines] of Object.entries(added)) {
    for (const kind of findSecrets(lines.join("\n"))) problems.push(`${f}: looks like ${kind}`);
  }
  return problems;
}

if (isMain(import.meta.url)) {
  const diff = execFileSync("git", ["diff", "--cached", "-U0", "--no-color"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const problems = scanDiff(diff);
  if (problems.length) {
    process.stderr.write(`Commit stopped by RePlEx secret scan:\n${problems.map((p) => `  - ${p}`).join("\n")}\nMove secrets to .env.local (gitignored) and read them from process.env.\n`);
    process.exit(1);
  }
}
