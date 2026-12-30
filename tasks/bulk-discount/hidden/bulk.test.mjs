import { test } from "node:test";
import assert from "node:assert/strict";
import { priceCart } from "../src/cart.mjs";

test("10 to 49 units get 10% off the line", () => {
  const r = priceCart([{ sku: "sticker", qty: 10 }]);
  assert.equal(r.lineDiscount, 300);
  assert.equal(r.total, 2700 + 499);
});

test("50 or more units get 20% off the line", () => {
  const r = priceCart([{ sku: "sticker", qty: 50 }]);
  assert.equal(r.lineDiscount, 3000);
  assert.equal(r.total, 12000);
});

test("only the bulk line is discounted", () => {
  const r = priceCart([{ sku: "sticker", qty: 10 }, { sku: "tee", qty: 1 }]);
  assert.equal(r.lineDiscount, 300);
  assert.equal(r.total, 4699 + 499);
});

test("9 units get nothing", () => {
  assert.equal(priceCart([{ sku: "sticker", qty: 9 }]).lineDiscount, 0);
});

test("coupons apply after quantity discounts, discount stays coupon-only", () => {
  const r = priceCart([{ sku: "sticker", qty: 10 }], ["SAVE10"]);
  assert.equal(r.lineDiscount, 300);
  assert.equal(r.discount, 270);
  assert.equal(r.total, 2430 + 499);
});
