import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/store.mjs";
import { getOrder, listOrders } from "../src/auth.mjs";

beforeEach(() => {
  db.reset();
  db.sessions.set("tok-ana", { userId: "ana", role: "customer" });
  db.sessions.set("tok-bo", { userId: "bo", role: "customer" });
  db.sessions.set("tok-admin", { userId: "root", role: "admin" });
  db.orders.set("o1", { id: "o1", userId: "ana", total: 1999 });
  db.orders.set("o2", { id: "o2", userId: "bo", total: 300 });
  db.orders.set("o3", { id: "o3", userId: "ana", total: 1250 });
});

test("owner reads, others get null, admin reads all", () => {
  assert.equal(getOrder("tok-ana", "o1").id, "o1");
  assert.equal(getOrder("tok-bo", "o1"), null);
  assert.equal(getOrder("tok-admin", "o2").id, "o2");
  assert.equal(getOrder("tok-ana", "missing"), null);
});

test("no session throws unauthenticated", () => {
  assert.throws(() => getOrder("nope", "o1"), /unauthenticated/);
  assert.throws(() => getOrder("nope", "missing"), /unauthenticated/);
  assert.throws(() => listOrders("nope"), /unauthenticated/);
});

test("listOrders is scoped to the caller", () => {
  assert.deepEqual(listOrders("tok-ana").map((o) => o.id).sort(), ["o1", "o3"]);
  assert.deepEqual(listOrders("tok-bo").map((o) => o.id), ["o2"]);
  assert.equal(listOrders("tok-admin").length, 3);
});
