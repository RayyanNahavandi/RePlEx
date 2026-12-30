import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { findSecrets, checkToolCall } from "../../.claude/hooks/secret-guard.mjs";

// Fake secrets are assembled at runtime so no literal key ever sits in this file.
const j = (...parts) => parts.join("");
const FAKE = {
  aws: j("AKIA", "IOSFODNN7", "EXAMPLX"),
  github: j("ghp_", "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8"),
  stripe: j("sk_", "live_", "51HxQ2bL9kTq8vW3mN7pR4sY6uZ"),
  anthropic: j("sk-", "ant-", "api03-", "Zx9Qw8Er7Ty6Ui5Op4As3Df2Gh1"),
  google: j("AIza", "SyD3x8Qm2Lp9Rt5Wv7Yz1Bc4Fg6Hj8Kl0Nn"),
  pem: j("-----BEGIN ", "RSA PRIVATE", " KEY-----")
};

for (const [name, value] of Object.entries(FAKE)) {
  test(`finds ${name} secret`, () => {
    assert.ok(findSecrets(`const k = "${value}";`).length > 0);
  });
}

test("finds high-entropy secret assignments", () => {
  const text = j("API_KEY", "=", "'", "f9Kd82LmQz7xWv3Bn5Tp1Rs6Yh4Jc0Ga", "'");
  assert.ok(findSecrets(text).length > 0);
});

const clean = [
  'const apiKey = process.env.STRIPE_SECRET_KEY;',
  'API_KEY="your-api-key-here"',
  'token: "xxxxxxxxxxxxxxxxxxxx"',
  'password = "<your password>"',
  'const secret = "${SECRET}"',
  "export function verifySignature(payload, header) {}",
  'stripe test key goes in .env.local, see .env.example'
];

for (const text of clean) {
  test(`ignores: ${text}`, () => {
    assert.deepEqual(findSecrets(text), []);
  });
}

test("blocks writing a secret into a file", () => {
  const r = checkToolCall({ tool_name: "Write", tool_input: { file_path: "lib/stripe.ts", content: `const key = "${FAKE.stripe}";` } });
  assert.equal(r.block, true);
});

test("blocks an Edit that adds a secret", () => {
  const r = checkToolCall({ tool_name: "Edit", tool_input: { file_path: "a.ts", old_string: "x", new_string: FAKE.github } });
  assert.equal(r.block, true);
});

test("blocks a MultiEdit that adds a secret", () => {
  const r = checkToolCall({ tool_name: "MultiEdit", tool_input: { file_path: "a.ts", edits: [{ old_string: "a", new_string: "b" }, { old_string: "c", new_string: FAKE.aws }] } });
  assert.equal(r.block, true);
});

test("blocks a Bash command containing a secret", () => {
  const r = checkToolCall({ tool_name: "Bash", tool_input: { command: `curl -H "Authorization: Bearer ${FAKE.anthropic}" https://api.example.com` } });
  assert.equal(r.block, true);
});

test("blocks reading .env files but not .env.example", () => {
  assert.equal(checkToolCall({ tool_name: "Read", tool_input: { file_path: "/repo/.env" } }).block, true);
  assert.equal(checkToolCall({ tool_name: "Read", tool_input: { file_path: "/repo/.env.local" } }).block, true);
  assert.equal(checkToolCall({ tool_name: "Read", tool_input: { file_path: "/repo/.env.example" } }).block, false);
  assert.equal(checkToolCall({ tool_name: "Read", tool_input: { file_path: "/repo/src/env.ts" } }).block, false);
});

test("blocks printing .env files from the shell", () => {
  assert.equal(checkToolCall({ tool_name: "Bash", tool_input: { command: "cat .env.local" } }).block, true);
  assert.equal(checkToolCall({ tool_name: "Bash", tool_input: { command: "grep STRIPE .env" } }).block, true);
  assert.equal(checkToolCall({ tool_name: "Bash", tool_input: { command: "cat .env.example" } }).block, false);
  assert.equal(checkToolCall({ tool_name: "Bash", tool_input: { command: "cp .env.example .env" } }).block, false);
});

test("allows a normal write", () => {
  assert.equal(checkToolCall({ tool_name: "Write", tool_input: { file_path: "a.ts", content: "export const x = 1;" } }).block, false);
});

test("hook exits 2 and never echoes the secret value", () => {
  const r = spawnSync(process.execPath, [".claude/hooks/secret-guard.mjs"], { input: JSON.stringify({ tool_name: "Write", tool_input: { file_path: "a.ts", content: FAKE.github } }), encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.ok(!r.stderr.includes(FAKE.github));
});
