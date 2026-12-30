import { test } from "node:test";
import assert from "node:assert/strict";
import { priceCart } from "../src/cart.mjs";

test("prices a simple cart with shipping", () => {
  assert.deepEqual(priceCart([{ sku: "tee", qty: 2 }]), { subtotal: 3998, discount: 0, shipping: 499, total: 4497 });
});

test("free shipping over the threshold", () => {
  assert.equal(priceCart([{ sku: "hoodie", qty: 2 }]).shipping, 0);
});

test("percent coupon", () => {
  assert.equal(priceCart([{ sku: "hoodie", qty: 2 }], ["SAVE10"]).total, 8100);
});

test("FREESHIP removes shipping", () => {
  assert.equal(priceCart([{ sku: "mug", qty: 1 }], ["FREESHIP"]).total, 1250);
});

test("rejects unknown skus and coupons", () => {
  assert.throws(() => priceCart([{ sku: "nope", qty: 1 }]), /unknown sku/);
  assert.throws(() => priceCart([{ sku: "mug", qty: 1 }], ["BOGUS"]), /unknown coupon/);
});
