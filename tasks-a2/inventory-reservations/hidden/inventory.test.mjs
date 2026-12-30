import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { PRODUCTS } from "../src/catalog.mjs";
import { reserve, available, confirm, release, resetInventory } from "../src/inventory.mjs";

const T = 1_700_000_000;
beforeEach(() => resetInventory());

test("reserving holds stock and validates input", () => {
  assert.equal(typeof reserve("mug", 2, T), "string");
  assert.equal(available("mug", T), 3);
  assert.throws(() => reserve("mug", 4, T), /out of stock/);
  assert.throws(() => reserve("nope", 1, T), /unknown sku/);
  assert.throws(() => reserve("mug", 0, T), /bad quantity/);
  assert.throws(() => reserve("mug", 1.5, T), /bad quantity/);
});

test("reservations expire at exactly 900 seconds", () => {
  const id = reserve("hoodie", 2, T);
  assert.equal(available("hoodie", T + 899), 0);
  assert.equal(available("hoodie", T + 900), 2);
  assert.throws(() => confirm(id, T + 900), /expired/);
});

test("confirm makes a sale that outlives the hold", () => {
  const id = reserve("hoodie", 1, T);
  confirm(id, T + 10);
  assert.equal(available("hoodie", T + 5000), 1);
  assert.throws(() => confirm(id, T + 20), /unknown reservation/);
  assert.throws(() => reserve("hoodie", 2, T + 30), /out of stock/);
});

test("release frees stock, unknown ids are ignored, released ids can't be confirmed", () => {
  const id = reserve("mug", 5, T);
  release(id);
  assert.equal(available("mug", T), 5);
  release("nope");
  assert.throws(() => confirm(id, T), /unknown reservation/);
  assert.throws(() => confirm("nope", T), /unknown reservation/);
});

test("reset restores stock without touching the catalog", () => {
  confirm(reserve("mug", 3, T), T);
  resetInventory();
  assert.equal(available("mug", T), 5);
  assert.equal(PRODUCTS.mug.stock, 5);
});
