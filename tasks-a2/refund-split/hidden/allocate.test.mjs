import { test } from "node:test";
import assert from "node:assert/strict";
import { allocateRefund } from "../src/allocate.mjs";

const L = (...totals) => totals.map((total, i) => ({ id: `l${i + 1}`, total }));

test("proportional split with largest remainders", () => {
  // shares 333.33, 666.67 -> floors 333, 666, one cent left goes to l2 (.67 > .33)
  assert.deepEqual(allocateRefund(L(1000, 2000), {}, 1000), { l1: 333, l2: 667 });
});

test("ties go to the earlier line", () => {
  assert.deepEqual(allocateRefund(L(100, 100, 100), {}, 2), { l1: 1, l2: 1, l3: 0 });
  assert.deepEqual(allocateRefund(L(100, 100, 100), {}, 1), { l1: 1, l2: 0, l3: 0 });
});

test("uses what's left after earlier refunds, and lists every line", () => {
  assert.deepEqual(allocateRefund(L(1000, 1000, 500), { l1: 1000, l2: 250 }, 500), { l1: 0, l2: 300, l3: 200 });
});

test("exact remainders, not floating point", () => {
  // remaining 7, 49, 1 of 57; amount 19 -> shares 7*19/57=2.333.., 49*19/57=16.333.., 1*19/57=0.333..
  // floors 2+16+0=18, one left; all remainders are exactly 1/3, so the earliest line wins
  assert.deepEqual(allocateRefund(L(7, 49, 1), {}, 19), { l1: 3, l2: 16, l3: 0 });
});

test("full refund of the remainder, and bad amounts throw RangeError", () => {
  assert.deepEqual(allocateRefund(L(300, 200), { l1: 100 }, 400), { l1: 200, l2: 200 });
  for (const bad of [0, -5, 1.5, 401]) assert.throws(() => allocateRefund(L(300, 200), { l1: 100 }, bad), RangeError);
});
