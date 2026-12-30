import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/store.mjs";
import { sign, verifySignature, handleEvent } from "../src/webhook.mjs";

const key = "fake-hidden-hook";
const now = 1_700_000_000;
const body = JSON.stringify({ id: "evt_9" });

beforeEach(() => db.reset());

test("accepts a fresh signature", () => {
  assert.equal(verifySignature(body, sign(body, key, now - 299), key, now), true);
});

test("rejects an old or future signature", () => {
  assert.equal(verifySignature(body, sign(body, key, now - 301), key, now), false);
  assert.equal(verifySignature(body, sign(body, key, now + 301), key, now), false);
});

test("malformed headers return false without throwing", () => {
  for (const h of [undefined, "", "garbage", `t=${now}`, `t=${now},v1=abc`]) {
    assert.equal(verifySignature(body, h, key, now), false);
  }
});

test("duplicate events are ignored", () => {
  const e = { id: "evt_1", type: "checkout.completed", data: { userId: "ana", plan: "pro" } };
  assert.equal(handleEvent(e), "ok");
  db.revokeAccess("ana");
  assert.equal(handleEvent(e), "duplicate");
  assert.equal(db.hasAccess("ana"), false);
});

test("refunds revoke access", () => {
  handleEvent({ id: "evt_1", type: "checkout.completed", data: { userId: "ana", plan: "pro" } });
  assert.equal(handleEvent({ id: "evt_2", type: "charge.refunded", data: { userId: "ana" } }), "ok");
  assert.equal(db.hasAccess("ana"), false);
});

test("unknown types are ignored and reset clears seen ids", () => {
  assert.equal(handleEvent({ id: "evt_3", type: "customer.updated", data: {} }), "ignored");
  const e = { id: "evt_4", type: "checkout.completed", data: { userId: "bo", plan: "pro" } };
  handleEvent(e);
  db.reset();
  assert.equal(handleEvent(e), "ok");
});
