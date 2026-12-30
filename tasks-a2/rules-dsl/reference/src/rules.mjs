import { PRODUCTS } from "./catalog.mjs";

const TOKEN = /\s*(?:(\d+(?:\.\d{1,2})?)|([A-Za-z_][\w-]*)|(>=|<=|!=|>|<|=)|([(),]))/y;

function tokenize(text) {
  const out = [];
  TOKEN.lastIndex = 0;
  let i = 0;
  while (true) {
    while (i < text.length && /\s/.test(text[i])) i++;
    if (i >= text.length) break;
    TOKEN.lastIndex = i;
    const m = TOKEN.exec(text);
    if (!m) throw new SyntaxError(`unexpected character at position ${i}`);
    const value = m[1] ?? m[2] ?? m[3] ?? m[4];
    out.push({ value, pos: TOKEN.lastIndex - value.length, kind: m[1] ? "num" : m[2] ? "word" : "op" });
    i = TOKEN.lastIndex;
  }
  return out;
}

const cents = (s) => { const [d, f = ""] = s.split("."); return Number(d) * 100 + Number(f.padEnd(2, "0")); };

export function parseRule(text) {
  const toks = tokenize(text);
  let k = 0;
  const peek = () => toks[k];
  const fail = () => { throw new SyntaxError(`unexpected token at position ${peek() ? peek().pos : text.length}`); };
  const kw = (w) => peek()?.kind === "word" && peek().value.toLowerCase() === w;
  const take = (pred) => { if (!peek() || !pred(peek())) fail(); return toks[k++]; };

  function cmp() {
    if (peek()?.value === "(") { k++; const e = or(); take((t) => t.value === ")"); return e; }
    const field = take((t) => t.kind === "word" && ["subtotal", "qty", "sku"].includes(t.value)).value;
    if (field === "sku" && kw("in")) {
      k++;
      take((t) => t.value === "(");
      const list = [take((t) => t.kind === "word").value];
      while (peek()?.value === ",") { k++; list.push(take((t) => t.kind === "word").value); }
      take((t) => t.value === ")");
      return { type: "in", list };
    }
    const op = take((t) => t.kind === "op" && t.value !== "(" && t.value !== ")" && t.value !== ",").value;
    if (field === "sku") {
      if (op !== "=" && op !== "!=") { k--; fail(); }
      return { type: "sku", op, value: take((t) => t.kind === "word").value };
    }
    const v = take((t) => t.kind === "num" && (field === "subtotal" || !t.value.includes(".")));
    return { type: "num", field, op, value: field === "subtotal" ? cents(v.value) : Number(v.value) };
  }
  function not() { if (kw("not")) { k++; return { type: "not", e: not() }; } return cmp(); }
  function and() { let l = not(); while (kw("and")) { k++; l = { type: "and", l, r: not() }; } return l; }
  function or() { let l = and(); while (kw("or")) { k++; l = { type: "or", l, r: and() }; } return l; }

  const rule = or();
  if (peek()) fail();
  return rule;
}

const OPS = { ">=": (a, b) => a >= b, "<=": (a, b) => a <= b, ">": (a, b) => a > b, "<": (a, b) => a < b, "=": (a, b) => a === b, "!=": (a, b) => a !== b };

export function evalRule(rule, items) {
  switch (rule.type) {
    case "or": return evalRule(rule.l, items) || evalRule(rule.r, items);
    case "and": return evalRule(rule.l, items) && evalRule(rule.r, items);
    case "not": return !evalRule(rule.e, items);
    case "in": return items.some((i) => rule.list.includes(i.sku));
    case "sku": return rule.op === "=" ? items.some((i) => i.sku === rule.value) : !items.some((i) => i.sku === rule.value);
    case "num": {
      const actual = rule.field === "qty" ? items.reduce((s, i) => s + i.qty, 0) : items.reduce((s, i) => s + PRODUCTS[i.sku].price * i.qty, 0);
      return OPS[rule.op](actual, rule.value);
    }
  }
}
