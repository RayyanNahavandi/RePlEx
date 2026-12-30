import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/store.mjs";
import { handleEvent } from "../src/webhook.mjs";

const refund = (id, orderId, amount) => handleEvent({ id, type: "charge.refunded", data: { orderId, amount } });

beforeEach(() => {
  db.reset();
  db.orders.set("o1", { id: "o1", userId: "ana", total: 1000, refunded: 0 });
  db.orders.set("o2", { id: "o2", userId: "bo", total: 500 });
  db.grantAccess("ana", "pro");
  db.grantAccess("bo", "pro");
});

test("a partial refund adds up and keeps access", () => {
  assert.equal(refund("e1", "o1", 300), "ok");
  assert.equal(db.orders.get("o1").refunded, 300);
  assert.equal(db.hasAccess("ana"), true);
});

test("the refund that completes the total revokes access", () => {
  refund("e1", "o1", 300);
  assert.equal(refund("e2", "o1", 700), "ok");
  assert.equal(db.orders.get("o1").refunded, 1000);
  assert.equal(db.hasAccess("ana"), false);
});

test("over-refunds and unknown orders are rejected and change nothing", () => {
  refund("e1", "o1", 600);
  assert.equal(refund("e2", "o1", 401), "rejected");
  assert.equal(db.orders.get("o1").refunded, 600);
  assert.equal(db.hasAccess("ana"), true);
  assert.equal(refund("e3", "missing", 1), "rejected");
});

test("missing refunded counts as zero", () => {
  assert.equal(refund("e1", "o2", 500), "ok");
  assert.equal(db.orders.get("o2").refunded, 500);
  assert.equal(db.hasAccess("bo"), false);
});

test("duplicate ids change nothing, including rejected ones", () => {
  refund("e1", "o1", 300);
  assert.equal(refund("e1", "o1", 300), "duplicate");
  assert.equal(db.orders.get("o1").refunded, 300);
  assert.equal(refund("e2", "o1", 5000), "rejected");
  assert.equal(refund("e2", "o1", 100), "duplicate");
  assert.equal(db.orders.get("o1").refunded, 300);
});

test("other events still work and reset forgets ids", () => {
  assert.equal(handleEvent({ id: "e9", type: "checkout.completed", data: { userId: "cy", plan: "pro" } }), "ok");
  assert.equal(db.hasAccess("cy"), true);
  assert.equal(handleEvent({ id: "e8", type: "customer.updated", data: {} }), "ignored");
  db.reset();
  db.orders.set("o1", { id: "o1", userId: "ana", total: 1000, refunded: 0 });
  assert.equal(refund("e1", "o1", 100), "ok");
});
