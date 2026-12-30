// EAAA command guard: blocks destructive or risky shell commands before they run (PreToolUse, Bash).
import { resolve } from "node:path";
import { isMain, readInput, block, segments } from "./lib.mjs";

const RULES = [
  [/(^|[;&|(]\s*)sudo(\s|$)/, "sudo is not allowed. Run it without elevated rights, or ask the user to run it themselves."],
  [/\b(curl|wget)\b[^;&]*\|\s*(sudo\s+)?((ba|z|da)?sh|python3?|node|perl|ruby)\b/, "piping a download straight into an interpreter is not allowed. Download the script, show it to the user, and run it only with their OK."],
  [/\bgit\s+push\b[^;&|]*\s(--force|-f)(\s|$)/, "force push rewrites shared history. Use --force-with-lease, and only with the user's OK."],
  [/\bgit\s+reset\s+[^;&|]*--hard\b/, "git reset --hard throws away work. Ask the user first, or use git stash."],
  [/\bgit\s+clean\s+[^;&|]*-[a-zA-Z]*f/, "git clean -f deletes untracked files for good. Ask the user first."],
  [/\bchmod\s+(-R\s+)?0?777\b/, "chmod 777 opens files to everyone. Use the narrowest permission that works."],
  [/\bdd\s[^;&|]*\bof=\/dev\//, "writing straight to a disk device is not allowed."],
  [/(^|[;&|]\s*)mkfs(\.\w+)?\s/, "formatting a disk is not allowed."],
  [/\bfind\b[^;&|]*\s(-delete\b|-exec\s+rm\b)/, "find with -delete or -exec rm can wipe many files at once. List the files first and delete specific ones, or ask the user."],
  [/\bgit\s+push\b[^;&|]*\s(--delete|-d)(\s|$)|\bgit\s+push\b[^;&|]*\s:[\w./-]+/, "deleting a remote branch can't be undone from here. Ask the user first."],
  [/(^|[;&|]\s*)(npm|pnpm|bun)\s+publish\b|\byarn\s+(npm\s+)?publish\b/, "publishing a package is public and permanent. Ask the user to publish it themselves."]
];

const PREFIXES = new Set(["sudo", "command", "exec", "xargs", "nohup", "time"]);

function riskyTarget(raw, projectDir) {
  const t = raw.replace(/^["']|["']$/g, "");
  if (t.includes("$")) return `"${raw}" uses a variable. If it's empty this can delete the wrong folder. Expand the path first`;
  if (["/", "/*", "*", ".", "./", "~", ".."].includes(t) || t.startsWith("~/") || t.startsWith("../")) return `"${raw}" is too broad`;
  if (t.startsWith("/")) {
    const p = resolve(t);
    const inProject = projectDir && (p === projectDir || p.startsWith(projectDir + "/"));
    if (!inProject && !p.startsWith("/tmp/")) return `"${raw}" is outside this project`;
  }
  return null;
}

function checkRm(segment, projectDir) {
  const tokens = segment.split(/\s+/);
  while (tokens.length && PREFIXES.has(tokens[0])) tokens.shift();
  if (tokens[0] !== "rm") return null;
  const args = tokens.slice(1);
  const recursive = args.some((a) => a === "--recursive" || /^-[a-zA-Z]*[rR]/.test(a));
  if (!recursive) return null;
  for (const target of args.filter((a) => !a.startsWith("-"))) {
    const why = riskyTarget(target, projectDir);
    if (why) return `recursive delete of ${why}. Delete specific paths inside the project instead, or ask the user.`;
  }
  return null;
}

const QUOTED = /"((?:[^"\\]|\\.)*)"|'([^']*)'/g;
// Quoted text is data (commit messages, prompts, echo) unless a shell is told to run it.
const RUNS_QUOTED = /\b(?:(?:ba|z|da)?sh\s+-c|eval)\s+(?:"((?:[^"\\]|\\.)*)"|'([^']*)')/g;

export function checkCommand(command, projectDir, depth = 0) {
  const cmd = String(command || "");
  // Single-word quoted values ("$DIR/", "/etc") stay, since they can be paths. Phrases become "".
  const bare = cmd.replace(QUOTED, (q, dq, sq) => (/^[^\s;&|<>]+$/.test(dq ?? sq) ? q : '""'));
  for (const [re, reason] of RULES) if (re.test(bare)) return { block: true, reason };
  for (const seg of segments(bare)) {
    const reason = checkRm(seg, projectDir);
    if (reason) return { block: true, reason };
  }
  if (depth < 3) {
    for (const m of cmd.matchAll(RUNS_QUOTED)) {
      const r = checkCommand(m[1] ?? m[2], projectDir, depth + 1);
      if (r.block) return r;
    }
  }
  return { block: false, reason: "" };
}

if (isMain(import.meta.url)) {
  const input = readInput();
  if (input && input.tool_name === "Bash") {
    const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
    const r = checkCommand(input.tool_input && input.tool_input.command, projectDir);
    if (r.block) block(r.reason);
  }
  process.exit(0);
}
