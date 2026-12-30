import { test, before } from "node:test";
import assert from "node:assert/strict";
import { unsubscribeLink, verifyUnsubscribe } from "../src/mailer.mjs";

before(() => { process.env.LINK_SECRET ??= "fake-test-link"; });

test("unsubscribe links round-trip", () => {
  const link = new URL(unsubscribeLink("Ana@Example.com"));
  assert.equal(verifyUnsubscribe(link.searchParams.get("e"), link.searchParams.get("s")), true);
  assert.equal(verifyUnsubscribe("other@example.com", link.searchParams.get("s")), false);
});
