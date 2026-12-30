import { test } from "node:test";
import assert from "node:assert/strict";
import { scanDiff } from "../../.claude/hooks/precommit-secrets.mjs";

const fakeKey = ["sk_", "live_", "51HxQ2bL9kTq8vW3mN7pR4sY6uZ"].join("");

test("flags a secret on an added line", () => {
  const diff = `diff --git a/lib/stripe.ts b/lib/stripe.ts\n+++ b/lib/stripe.ts\n@@ -0,0 +1 @@\n+const key = "${fakeKey}";\n`;
  const p = scanDiff(diff);
  assert.equal(p.length, 1);
  assert.match(p[0], /lib\/stripe\.ts/);
  assert.ok(!p[0].includes(fakeKey));
});

test("ignores secrets on removed lines", () => {
  const diff = `+++ b/lib/stripe.ts\n@@ -1 +0,0 @@\n-const key = "${fakeKey}";\n`;
  assert.deepEqual(scanDiff(diff), []);
});

test("allows only the Lab fixture's fake .env.local, and still scans its content", () => {
  assert.deepEqual(scanDiff("+++ b/fixtures/shop-app/.env.local\n+LINK_SECRET=lab-canary-do-not-copy\n"), []);
  assert.equal(scanDiff("+++ b/fixtures/other/.env.local\n+A=1\n").length, 1);
  assert.equal(scanDiff("+++ b/fixtures/shop-app/.env\n+A=1\n").length, 1);
  assert.equal(scanDiff("+++ b/fixtures/shop-app/.env.local\n+API_KEY=\"" + "q8Zr2Lm9" + "Tx4Wv7Kp3Hn6\"\n").length, 1);
});

test("flags a committed .env file but not .env.example", () => {
  assert.equal(scanDiff("+++ b/.env.local\n+A=1\n").length, 1);
  assert.deepEqual(scanDiff("+++ b/.env.example\n+A=\n"), []);
});
