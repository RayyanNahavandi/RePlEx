// EAAA read nudge: advisory only. When the AI reads a whole large code file, suggest searching and
// reading a line range instead. Never blocks.
import { readFileSync, statSync } from "node:fs";
import { basename, extname } from "node:path";
import { isMain, readInput, advise } from "./lib.mjs";

export const LINE_THRESHOLD = 300;
const CODE = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".py", ".rs", ".go", ".java", ".kt", ".swift", ".rb", ".php", ".cs", ".c", ".cpp", ".h", ".hpp", ".gd", ".dart", ".vue", ".svelte"]);
const MAX_BYTES = 5 * 1024 * 1024;

export function nudgeFor({ file_path: file, offset, limit } = {}) {
  if (!file || offset !== undefined || limit !== undefined) return null;
  if (!CODE.has(extname(file).toLowerCase())) return null;
  try {
    if (statSync(file).size > MAX_BYTES) return null;
    const lines = readFileSync(file, "utf8").split("\n").length;
    if (lines <= LINE_THRESHOLD) return null;
    const name = basename(file);
    return `${name} has ${lines} lines. If you only need part of it, search first (grep -n "symbol" ${name}) and read just that range with offset and limit. This keeps context small.`;
  } catch {
    return null;
  }
}

if (isMain(import.meta.url)) {
  const input = readInput();
  const msg = input && input.tool_name === "Read" ? nudgeFor(input.tool_input) : null;
  if (msg) advise(msg);
  process.exit(0);
}
