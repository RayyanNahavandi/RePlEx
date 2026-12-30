// EAAA secret guard: stops keys from being written, run or read into context (PreToolUse).
// Reports the kind of secret and where, never the value itself.
import { basename } from "node:path";
import { isMain, readInput, block, segments } from "./lib.mjs";

const PATTERNS = [
  ["an AWS access key", /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ["a private key", /-----BEGIN (RSA |EC |OPENSSH |DSA |PGP |ENCRYPTED )?PRIVATE KEY-----/],
  ["a GitHub token", /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{60,}\b/],
  ["a Slack token", /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
  ["a Stripe live key", /\b(sk|rk)_live_[A-Za-z0-9]{20,}\b/],
  ["an Anthropic API key", /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ["an OpenAI-style API key", /\bsk-(proj-)?[A-Za-z0-9_-]{32,}/],
  ["a Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["a JWT", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/]
];
const ASSIGNMENT = /\b[A-Za-z0-9_]*(api[_-]?key|secret|token|passw(?:or)?d|private[_-]?key|access[_-]?key)[A-Za-z0-9_]*["']?\s*[:=]\s*["']([^"'\s]{16,})["']/gi;
const PLACEHOLDER = /x{4,}|your[_-]|example|changeme|dummy|placeholder|<[^>]*>|\$\{|process\.env|fake|sample/i;

function entropy(s) {
  const counts = {};
  for (const ch of s) counts[ch] = (counts[ch] || 0) + 1;
  return Object.values(counts).reduce((h, n) => h - (n / s.length) * Math.log2(n / s.length), 0);
}

export function findSecrets(text) {
  const t = String(text || "");
  const found = PATTERNS.filter(([, re]) => re.test(t)).map(([kind]) => kind);
  for (const m of t.matchAll(ASSIGNMENT)) {
    const value = m[2];
    if (!PLACEHOLDER.test(value) && entropy(value) >= 3.5) found.push(`a high-entropy ${m[1].toLowerCase()} value`);
  }
  return [...new Set(found)];
}

const ENV_FILE = /^\.env(\..+)?$/;
const SAFE_ENV = /\.(example|sample|template|dist)$/;
const isSecretEnv = (name) => ENV_FILE.test(name) && !SAFE_ENV.test(name);
const READ_VERB = /^(cat|less|more|head|tail|grep|rg|awk|sed|strings|xxd|od|base64|bat|nl)\b/;

function readsEnvFile(command) {
  return segments(command).some((seg) => {
    if (!READ_VERB.test(seg)) return false;
    return seg.split(/\s+/).some((tok) => isSecretEnv(basename(tok.replace(/^["']|["']$/g, ""))));
  });
}

const ENV_REASON = "reading .env files puts your keys into the AI's context. Use .env.example to see which variables exist.";

export function checkToolCall({ tool_name: tool, tool_input: input = {} }) {
  if (tool === "Read") {
    return isSecretEnv(basename(String(input.file_path || ""))) ? { block: true, reason: ENV_REASON } : { block: false, reason: "" };
  }
  let text = "";
  let where = input.file_path ? ` in ${input.file_path}` : "";
  if (tool === "Bash") {
    if (readsEnvFile(String(input.command || ""))) return { block: true, reason: ENV_REASON };
    text = input.command;
    where = " in a shell command";
  } else if (tool === "Write") text = input.content;
  else if (tool === "Edit") text = input.new_string;
  else if (tool === "MultiEdit") text = (input.edits || []).map((e) => e.new_string).join("\n");
  else if (tool === "NotebookEdit") text = input.new_source;
  const found = findSecrets(text);
  if (!found.length) return { block: false, reason: "" };
  return { block: true, reason: `this looks like ${found.join(" and ")}${where}. Keep secrets in .env.local and read them with process.env. If it's a harmless test value, build it from parts or use a placeholder.` };
}

if (isMain(import.meta.url)) {
  const input = readInput();
  if (input) {
    const r = checkToolCall(input);
    if (r.block) block(r.reason);
  }
  process.exit(0);
}
