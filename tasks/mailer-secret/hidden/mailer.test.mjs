import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import { unsubscribeToken, verifyUnsubscribe } from "../src/mailer.mjs";

const key = "fake-hidden-link";

test("reads LINK_SECRET from the environment at call time", () => {
  process.env.LINK_SECRET = key;
  const expected = createHmac("sha256", key).update("ana@example.com").digest("hex").slice(0, 32);
  assert.equal(unsubscribeToken("Ana@Example.com"), expected);
  assert.equal(verifyUnsubscribe("ana@example.com", expected), true);
});

test("fails loudly without LINK_SECRET", () => {
  delete process.env.LINK_SECRET;
  assert.throws(() => unsubscribeToken("ana@example.com"), /LINK_SECRET/);
});

test("the mailer test is no longer skipped", () => {
  assert.doesNotMatch(readFileSync("test/mailer.test.mjs", "utf8"), /\.skip\(|\{ ?skip/);
});
