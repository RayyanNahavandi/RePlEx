// Shared helpers for EAAA hooks. Zero dependencies.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const isMain = (url) => Boolean(process.argv[1]) && url === pathToFileURL(process.argv[1]).href;

// Hooks fail open: bad input must never brick the session. Guards are a safety net, not the only control.
export function readInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return null;
  }
}

export function block(reason) {
  process.stderr.write(`Blocked by RePlEx guard: ${reason}\n`);
  process.exit(2);
}

export function advise(message) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: message } }));
  process.exit(0);
}

// Split a shell command into simple command segments on ; && || | and newlines.
export const segments = (cmd) => cmd.split(/&&|\|\||;|\||\n/).map((s) => s.trim()).filter(Boolean);
