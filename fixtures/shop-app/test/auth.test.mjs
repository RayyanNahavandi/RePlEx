import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/store.mjs";
import { getOrder, listOrders } from "../src/auth.mjs";

beforeEach(() => {
  db.reset();
  db.sessions.set("tok-ana", { userId: "ana", role: "customer" });
  db.orders.set("o1", { id: "o1", userId: "ana", total: 1999 });
});

test("owner can read their order", () => {
  assert.equal(getOrder("tok-ana", "o1").id, "o1");
});

test("listOrders needs a session", () => {
  assert.throws(() => listOrders("nope"), /unauthenticated/);
});
