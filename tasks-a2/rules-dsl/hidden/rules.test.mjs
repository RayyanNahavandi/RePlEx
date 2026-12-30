import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRule, evalRule } from "../src/rules.mjs";

const cart = [{ sku: "tee", qty: 2 }, { sku: "mug", qty: 1 }]; // subtotal 5248 cents, qty 3
const one = [{ sku: "tee", qty: 1 }]; // subtotal 1999 cents
const ok = (text, items = cart) => evalRule(parseRule(text), items);

test("comparisons on subtotal, qty and sku", () => {
  assert.equal(ok("subtotal >= 52.48"), true);
  assert.equal(ok("subtotal > 52.48"), false);
  assert.equal(ok("qty = 3"), true);
  assert.equal(ok("qty != 3"), false);
  assert.equal(ok("sku = mug"), true);
  assert.equal(ok("sku != hoodie"), true);
  assert.equal(ok("sku != mug"), false);
  assert.equal(ok("sku in (hoodie, mug)"), true);
  assert.equal(ok("sku = Mug"), false);
});

test("subtotal compares exactly in cents", () => {
  assert.equal(ok("subtotal = 19.99", one), true);
  assert.equal(ok("subtotal <= 19.99", one), true);
  assert.equal(ok("subtotal < 20", one), true);
});

test("not binds tighter than and, and tighter than or", () => {
  assert.equal(ok("qty < 5 or sku = hoodie and qty > 10"), true);
  assert.equal(ok("not sku = mug or qty = 3"), true);
  assert.equal(ok("(qty < 5 or sku = hoodie) and qty > 10"), false);
  assert.equal(ok("not not qty = 3"), true);
});

test("keywords are case-insensitive and whitespace is free", () => {
  assert.equal(ok("qty = 3 AND sku IN (mug)"), true);
  assert.equal(ok("NOT qty>=4"), true);
  assert.equal(ok("  ( qty=3 )  "), true);
});

test("errors are SyntaxErrors with the position", () => {
  const at = (text, pos) => assert.throws(() => parseRule(text), (e) => e instanceof SyntaxError && e.message.includes(`at position ${pos}`), text);
  at("price > 3", 0);
  at("qty > 3 and", 11);
  at("qty = 3 )", 8);
  at("sku in (mug", 11);
  at("(qty = 3", 8);
  at("SKU = mug", 0);
});
