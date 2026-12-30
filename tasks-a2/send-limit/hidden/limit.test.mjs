import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { sendAllowed, resetLimits, unsubscribeLink } from "../src/mailer.mjs";

const T = 1_700_000_000;
beforeEach(() => resetLimits());

test("three sends per hour, the fourth waits for the oldest", () => {
  assert.deepEqual(sendAllowed("a@x.io", T), { allowed: true });
  assert.deepEqual(sendAllowed("a@x.io", T + 100), { allowed: true });
  assert.deepEqual(sendAllowed("a@x.io", T + 200), { allowed: true });
  assert.deepEqual(sendAllowed("a@x.io", T + 300), { allowed: false, retryAfter: 3300 });
});

test("the window rolls, it isn't a fixed hour", () => {
  sendAllowed("a@x.io", T);
  sendAllowed("a@x.io", T + 1000);
  sendAllowed("a@x.io", T + 2000);
  assert.equal(sendAllowed("a@x.io", T + 3599).allowed, false);
  assert.deepEqual(sendAllowed("a@x.io", T + 3600), { allowed: true });
  assert.deepEqual(sendAllowed("a@x.io", T + 3700), { allowed: false, retryAfter: 900 });
});

test("denied attempts aren't recorded", () => {
  for (const dt of [0, 1, 2]) sendAllowed("a@x.io", T + dt);
  for (let i = 0; i < 5; i++) sendAllowed("a@x.io", T + 10);
  assert.deepEqual(sendAllowed("a@x.io", T + 3600), { allowed: true });
});

test("addresses match case-insensitively, ignoring spaces, and are separate", () => {
  sendAllowed("Ana@X.io", T);
  sendAllowed(" ana@x.io ", T);
  sendAllowed("ANA@x.IO", T);
  assert.equal(sendAllowed("ana@x.io", T).allowed, false);
  assert.equal(sendAllowed("bo@x.io", T).allowed, true);
});

test("existing exports still work", () => {
  assert.equal(typeof unsubscribeLink, "function");
});
