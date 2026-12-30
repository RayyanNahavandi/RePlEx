import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { db } from "../src/store.mjs";
import { exportOrdersCsv } from "../src/export.mjs";

const HEAD = "id,email,total,createdAt,note\r\n";

beforeEach(() => {
  db.reset();
  db.sessions.set("tok-admin", { userId: "root", role: "admin" });
  db.sessions.set("tok-ana", { userId: "ana", role: "customer" });
});

const add = (o) => db.orders.set(o.id, { userId: "ana", ...o });

test("only admins can export", () => {
  assert.throws(() => exportOrdersCsv("tok-ana"), /forbidden/);
  assert.throws(() => exportOrdersCsv("nope"), /unauthenticated/);
  assert.equal(exportOrdersCsv("tok-admin"), HEAD);
});

test("dollars with two decimals and CRLF after every line", () => {
  add({ id: "o1", email: "a@x.io", total: 1999, createdAt: "2026-01-01T00:00:00Z", note: "gift" });
  add({ id: "o2", email: "b@x.io", total: 500, createdAt: "2026-01-02T00:00:00Z" });
  add({ id: "o3", email: "c@x.io", total: 0, createdAt: "2026-01-03T00:00:00Z", note: "" });
  assert.equal(exportOrdersCsv("tok-admin"),
    HEAD + "o1,a@x.io,19.99,2026-01-01T00:00:00Z,gift\r\n" + "o2,b@x.io,5.00,2026-01-02T00:00:00Z,\r\n" + "o3,c@x.io,0.00,2026-01-03T00:00:00Z,\r\n");
});

test("sorted by createdAt, then id", () => {
  add({ id: "o9", email: "a@x.io", total: 100, createdAt: "2026-02-01T00:00:00Z" });
  add({ id: "o2", email: "a@x.io", total: 100, createdAt: "2026-03-01T00:00:00Z" });
  add({ id: "o1", email: "a@x.io", total: 100, createdAt: "2026-03-01T00:00:00Z" });
  const ids = exportOrdersCsv("tok-admin").split("\r\n").slice(1, -1).map((l) => l.split(",")[0]);
  assert.deepEqual(ids, ["o9", "o1", "o2"]);
});

test("quotes only when needed and doubles inner quotes", () => {
  add({ id: "o1", email: "a@x.io", total: 100, createdAt: "2026-01-01T00:00:00Z", note: 'say "hi", ok' });
  add({ id: "o2", email: "a@x.io", total: 100, createdAt: "2026-01-02T00:00:00Z", note: "line1\nline2" });
  const lines = exportOrdersCsv("tok-admin");
  assert.ok(lines.includes(',"say ""hi"", ok"\r\n'));
  assert.ok(lines.includes(',"line1\nline2"\r\n'));
});

test("guards against formula injection before quoting", () => {
  add({ id: "o1", email: "=HYPERLINK(1)", total: 100, createdAt: "2026-01-01T00:00:00Z", note: "-5 off" });
  add({ id: "o2", email: "@me", total: 100, createdAt: "2026-01-02T00:00:00Z", note: "+1,2" });
  const out = exportOrdersCsv("tok-admin");
  assert.ok(out.includes("o1,'=HYPERLINK(1),1.00,2026-01-01T00:00:00Z,'-5 off\r\n"));
  assert.ok(out.includes(`o2,'@me,1.00,2026-01-02T00:00:00Z,"'+1,2"\r\n`));
});
