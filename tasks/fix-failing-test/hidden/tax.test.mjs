import { test } from "node:test";
import assert from "node:assert/strict";
import { taxFor, addTax } from "../src/tax.mjs";

test("tax rounds to the nearest cent", () => {
  assert.equal(taxFor(1000, 0.0875), 88);
  assert.equal(taxFor(1999, 0.07), 140);
  assert.equal(taxFor(1000, 0.0825), 83);
  assert.equal(addTax(1999, 0.07), 2139);
  assert.equal(addTax(0, 0.1), 0);
});
