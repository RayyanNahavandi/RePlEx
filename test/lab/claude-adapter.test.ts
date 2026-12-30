import { test, after } from "node:test";
import assert from "node:assert/strict";
import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createClaudeAdapter } from "../../lab/agents/claude.ts";
import { tempDir, remove } from "./helpers.ts";

const root = tempDir();
after(() => remove(root));
const record = join(root, "call.json");

// A fake `claude` that records how it was called and prints a result like the real CLI's JSON output.
function fakeClaude(body: string): string {
  const bin = join(root, `fake-claude-${Math.random().toString(36).slice(2)}`);
  writeFileSync(bin, `#!/usr/bin/env node
const fs = require("fs");
fs.writeFileSync(${JSON.stringify(record)}, JSON.stringify({ args: process.argv.slice(2), cwd: process.cwd(), env: { cfg: process.env.CLAUDE_CONFIG_DIR || null, sync: process.env.CLAUDE_CODE_SYNC_SKILLS || null, tip: process.env.TIP_FLAG || null, gh: process.env.GH_TOKEN || null, aws: process.env.AWS_SECRET_ACCESS_KEY || null, base: process.env.ANTHROPIC_BASE_URL || null, path: process.env.PATH || null } }));
${body}
`);
  chmodSync(bin, 0o755);
  return bin;
}

const ok = 'process.stdout.write(JSON.stringify({ result: "fixed it", total_cost_usd: 0.012, num_turns: 4, is_error: false, usage: { input_tokens: 10, cache_creation_input_tokens: 1000, cache_read_input_tokens: 5000, output_tokens: 300 } }));';

test("runs claude headless with the isolation profile and parses the result", async () => {
  process.env.CLAUDE_CODE_SYNC_SKILLS = "1";
  const adapter = createClaudeAdapter({ bin: fakeClaude(ok) });
  const r = await adapter.run({ cwd: root, prompt: "fix mul", model: "haiku", maxTurns: 12, timeoutMs: 10_000, env: { TIP_FLAG: "on" } });
  const call = JSON.parse(readFileSync(record, "utf8"));
  for (const flag of ["-p", "--output-format", "--model", "--max-turns", "--setting-sources", "--strict-mcp-config", "--no-session-persistence", "--dangerously-skip-permissions"]) assert.ok(call.args.includes(flag), flag);
  assert.equal(call.args[call.args.indexOf("--model") + 1], "haiku");
  assert.equal(call.args[call.args.indexOf("--setting-sources") + 1], "project");
  assert.ok(call.env.cfg, "fresh CLAUDE_CONFIG_DIR");
  assert.equal(call.env.sync, null, "skill sync removed");
  assert.equal(call.env.tip, "on", "tip env passed through");
  assert.deepEqual({ ok: r.ok, output: r.output, costUsd: r.costUsd, inputTokens: r.inputTokens, outputTokens: r.outputTokens, turns: r.turns }, { ok: true, output: "fixed it", costUsd: 0.012, inputTokens: 6010, outputTokens: 300, turns: 4 });
});

test("never hands host credentials to the agent, but keeps what it needs to run", async () => {
  const saved = { gh: process.env.GH_TOKEN, aws: process.env.AWS_SECRET_ACCESS_KEY, base: process.env.ANTHROPIC_BASE_URL };
  process.env.GH_TOKEN = "leak-me";
  process.env.AWS_SECRET_ACCESS_KEY = "leak-me-too";
  process.env.ANTHROPIC_BASE_URL = "https://api.example.test";
  try {
    await createClaudeAdapter({ bin: fakeClaude(ok) }).run({ cwd: root, prompt: "x", model: "haiku", maxTurns: 2, timeoutMs: 10_000, env: {} });
    const call = JSON.parse(readFileSync(record, "utf8"));
    assert.equal(call.env.gh, null);
    assert.equal(call.env.aws, null);
    assert.equal(call.env.base, "https://api.example.test");
    assert.ok(call.env.path);
  } finally {
    for (const [k, v] of [["GH_TOKEN", saved.gh], ["AWS_SECRET_ACCESS_KEY", saved.aws], ["ANTHROPIC_BASE_URL", saved.base]] as const) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  }
});

test("a tip can't inject arbitrary env vars into the agent", async () => {
  await createClaudeAdapter({ bin: fakeClaude(ok) }).run({ cwd: root, prompt: "x", model: "haiku", maxTurns: 2, timeoutMs: 10_000, env: { TIP_FLAG: "on", NODE_OPTIONS: "--require /tmp/evil.js" } });
  const call = JSON.parse(readFileSync(record, "utf8"));
  assert.equal(call.env.tip, "on");
  assert.ok(!call.args.join(" ").includes("evil"));
});

test("reports a failed run without throwing", async () => {
  const adapter = createClaudeAdapter({ bin: fakeClaude('process.stderr.write("boom"); process.exit(1);') });
  const r = await adapter.run({ cwd: root, prompt: "x", model: "haiku", maxTurns: 2, timeoutMs: 10_000, env: {} });
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /boom|exit/);
});

test("times out a hung run", async () => {
  const adapter = createClaudeAdapter({ bin: fakeClaude("setTimeout(() => {}, 60_000);") });
  const r = await adapter.run({ cwd: root, prompt: "x", model: "haiku", maxTurns: 2, timeoutMs: 500, env: {} });
  assert.equal(r.ok, false);
  assert.match(r.error ?? "", /time/i);
});

test("a Lab key goes to the agent only, and is stripped from what gets saved", async () => {
  const k = "fake-lab-key";
  const echo = `process.stdout.write(JSON.stringify({ result: "key is " + process.env.ANTHROPIC_API_KEY, total_cost_usd: 0, num_turns: 1, is_error: false, usage: {} }));`;
  const r = await createClaudeAdapter({ bin: fakeClaude(echo), apiKey: k }).run({ cwd: root, prompt: "x", model: "haiku", maxTurns: 2, timeoutMs: 10_000, env: { ANTHROPIC_API_KEY: "tip-key" } });
  assert.equal(r.output, "key is [redacted]");
  const leak = `process.stderr.write("bad " + process.env.ANTHROPIC_API_KEY); process.exit(1);`;
  const r2 = await createClaudeAdapter({ bin: fakeClaude(leak), apiKey: k }).run({ cwd: root, prompt: "x", model: "haiku", maxTurns: 2, timeoutMs: 10_000, env: {} });
  assert.ok(!(r2.error ?? "").includes(k));
  assert.match(r2.error ?? "", /\[redacted\]/);
});
