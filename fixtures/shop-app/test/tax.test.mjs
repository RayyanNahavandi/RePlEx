import { test } from "node:test";
import assert from "node:assert/strict";
import { taxFor, addTax } from "../src/tax.mjs";

test("tax rounds to the nearest cent", () => {
  assert.equal(taxFor(1000, 0.0875), 88);
  assert.equal(addTax(1000, 0.0875), 1088);
});

test("zero rate adds nothing", () => {
  assert.equal(addTax(1999, 0), 1999);
});
