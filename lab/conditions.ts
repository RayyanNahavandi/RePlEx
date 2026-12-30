import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Condition, Tip } from "./types.ts";

// Neutral project trivia: same length as a tip, but no instruction the agent could act on.
const FILLER = "Project notes. This repository was set up in a plain folder layout. The source files sit in src and the checks sit in test. The team keeps a changelog by hand and tags releases by date. Most work happens on weekdays. ";

export function placeboText(chars: number): string {
  return FILLER.repeat(Math.ceil(chars / FILLER.length) || 1).slice(0, chars);
}

function walkSize(dir: string): number {
  return readdirSync(dir).reduce((sum, name) => {
    const p = join(dir, name);
    const st = statSync(p);
    return sum + (st.isDirectory() ? walkSize(p) : st.size);
  }, 0);
}

export const tipChars = (tip: Tip): number => (tip.filesDir ? walkSize(tip.filesDir) : 0);

// One matched placebo per tip (and for the stack), so each tip is compared against extra text of its own size.
export function buildConditions(tips: Tip[]): Condition[] {
  const out: Condition[] = [{ id: "baseline", tips: [], placeboChars: 0 }];
  for (const tip of tips) {
    out.push({ id: `tip:${tip.id}`, tips: [tip], placeboChars: 0 });
    out.push({ id: `placebo:${tip.id}`, tips: [], placeboChars: tipChars(tip) });
  }
  if (tips.length > 1) {
    out.push({ id: "stack", tips, placeboChars: 0 });
    out.push({ id: "placebo:stack", tips: [], placeboChars: tips.reduce((s, t) => s + tipChars(t), 0) });
  }
  return out;
}
