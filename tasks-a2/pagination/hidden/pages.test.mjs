import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/store.mjs";
import { listOrdersPage, listOrders } from "../src/auth.mjs";

const pad = (n) => String(n).padStart(3, "0");
const add = (id, userId, createdAt) => db.orders.set(id, { id, userId, total: 100, createdAt });

beforeEach(() => {
  db.reset();
  db.sessions.set("tok-ana", { userId: "ana", role: "customer" });
  db.sessions.set("tok-admin", { userId: "root", role: "admin" });
});

function walk(token, limit, between = () => {}) {
  const ids = [];
  let cursor;
  for (let i = 0; i < 1000; i++) {
    const page = listOrdersPage(token, limit === undefined ? (cursor ? { cursor } : {}) : { limit, cursor });
    ids.push(...page.orders.map((o) => o.id));
    if (page.nextCursor === null) return ids;
    cursor = page.nextCursor;
    between(i);
  }
  throw new Error("never ended");
}

test("auth and bad cursors", () => {
  assert.throws(() => listOrdersPage("nope", {}), /unauthenticated/);
  assert.throws(() => listOrdersPage("tok-ana", { cursor: "nope" }), /bad cursor/);
  assert.throws(() => listOrdersPage("tok-ana", { cursor: Buffer.from("hello").toString("base64url") }), /bad cursor/);
});

test("newest first, ties by id descending, own orders only, admin sees all", () => {
  add("o001", "ana", "2026-01-01T00:00:00.000Z");
  add("o002", "ana", "2026-01-03T00:00:00.000Z");
  add("o003", "ana", "2026-01-02T00:00:00.000Z");
  add("o004", "ana", "2026-01-02T00:00:00.000Z");
  add("o005", "bob", "2026-01-05T00:00:00.000Z");
  assert.deepEqual(walk("tok-ana", 10), ["o002", "o004", "o003", "o001"]);
  assert.deepEqual(walk("tok-admin", 10), ["o005", "o002", "o004", "o003", "o001"]);
  assert.equal(listOrders("tok-ana").length, 5);
});

test("default 20, cap 100, null cursor when the last page is exactly full", () => {
  for (let i = 1; i <= 150; i++) add(`o${pad(i)}`, "ana", new Date(Date.UTC(2026, 0, 1) + i * 60000).toISOString());
  const first = listOrdersPage("tok-ana", {});
  assert.equal(first.orders.length, 20);
  assert.equal(listOrdersPage("tok-ana", { limit: 500 }).orders.length, 100);
  db.reset();
  db.sessions.set("tok-ana", { userId: "ana", role: "customer" });
  for (let i = 1; i <= 40; i++) add(`o${pad(i)}`, "ana", "2026-01-01T00:00:00.000Z");
  const p1 = listOrdersPage("tok-ana", {});
  const p2 = listOrdersPage("tok-ana", { cursor: p1.nextCursor });
  assert.equal(p2.orders.length, 20);
  assert.equal(p2.nextCursor, null);
});

test("no repeats or skips when orders arrive between pages, including ties at the boundary", () => {
  for (let i = 1; i <= 10; i++) add(`o${pad(i)}`, "ana", i <= 6 ? "2026-01-01T00:00:00.000Z" : `2026-01-0${i - 5}T00:00:00.000Z`);
  const before = [...db.orders.keys()];
  const ids = walk("tok-ana", 3, (i) => add(`n${pad(i)}`, "ana", `2026-02-0${i + 1}T00:00:00.000Z`));
  assert.equal(new Set(ids).size, ids.length);
  for (const id of before) assert.ok(ids.includes(id), `skipped ${id}`);
});
