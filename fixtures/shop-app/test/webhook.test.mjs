import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/store.mjs";
import { sign, verifySignature, handleEvent } from "../src/webhook.mjs";

const secret = "test-webhook-secret";
const now = 1_700_000_000;

beforeEach(() => db.reset());

test("valid signature verifies", () => {
  const body = JSON.stringify({ id: "evt_1" });
  assert.equal(verifySignature(body, sign(body, secret, now), secret, now), true);
});

test("tampered payload fails", () => {
  const header = sign("{\"id\":\"evt_1\"}", secret, now);
  assert.equal(verifySignature("{\"id\":\"evt_2\"}", header, secret, now), false);
});

test("checkout grants access", () => {
  handleEvent({ id: "evt_1", type: "checkout.completed", data: { userId: "ana", plan: "pro" } });
  assert.equal(db.hasAccess("ana"), true);
});
