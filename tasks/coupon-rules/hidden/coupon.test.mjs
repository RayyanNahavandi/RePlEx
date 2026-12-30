import { test } from "node:test";
import assert from "node:assert/strict";
import { priceCart } from "../src/cart.mjs";

test("fixed applies before percent in any order", () => {
  const a = priceCart([{ sku: "tee", qty: 1 }], ["FIVEOFF", "SAVE10"]);
  const b = priceCart([{ sku: "tee", qty: 1 }], ["SAVE10", "FIVEOFF"]);
  assert.deepEqual(a, { subtotal: 1999, discount: 650, shipping: 499, total: 1848 });
  assert.deepEqual(b, a);
});

test("rounds half up to whole cents", () => {
  const r = priceCart([{ sku: "mug", qty: 1 }], ["SAVE15"]);
  assert.equal(r.total, 1063 + 499);
  assert.equal(r.discount, 187);
});

test("never goes below zero", () => {
  assert.deepEqual(priceCart([{ sku: "sticker", qty: 1 }], ["FIVEOFF"]), { subtotal: 300, discount: 300, shipping: 499, total: 499 });
});

test("same code twice throws", () => {
  assert.throws(() => priceCart([{ sku: "tee", qty: 1 }], ["SAVE10", "SAVE10"]));
});

test("free shipping threshold uses the discounted total", () => {
  const items = [{ sku: "hoodie", qty: 1 }, { sku: "sticker", qty: 2 }];
  assert.equal(priceCart(items).shipping, 0);
  assert.deepEqual(priceCart(items, ["SAVE10"]), { subtotal: 5100, discount: 510, shipping: 499, total: 5089 });
});
