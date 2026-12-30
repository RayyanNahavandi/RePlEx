import { test } from "node:test";
import assert from "node:assert/strict";
import { dailySales } from "../src/reports.mjs";

const o = (createdAt, total = 1000, refunded) => ({ createdAt, total, ...(refunded === undefined ? {} : { refunded }) });

test("empty in, empty out", () => {
  assert.deepEqual(dailySales([], "UTC"), []);
});

test("groups by local date, nets refunds, fills gaps in order", () => {
  const rows = dailySales([o("2026-06-05T10:00:00Z", 500), o("2026-06-03T10:00:00Z", 1000, 250), o("2026-06-03T23:00:00Z", 200)], "UTC");
  assert.deepEqual(rows, [
    { date: "2026-06-03", orders: 2, net: 950 },
    { date: "2026-06-04", orders: 0, net: 0 },
    { date: "2026-06-05", orders: 1, net: 500 },
  ]);
});

test("spring forward in New York does not drop a day", () => {
  // 04:59Z on Mar 7 is 23:59 on Mar 6 local. Clocks jump on Mar 8.
  const rows = dailySales([o("2026-03-07T04:59:00Z"), o("2026-03-10T12:00:00Z")], "America/New_York");
  assert.deepEqual(rows.map((r) => r.date), ["2026-03-06", "2026-03-07", "2026-03-08", "2026-03-09", "2026-03-10"]);
  assert.deepEqual(rows.map((r) => r.orders), [1, 0, 0, 0, 1]);
});

test("fall back in New York does not repeat a day and uses the right offset", () => {
  const rows = dailySales([
    o("2026-10-31T04:30:00Z", 100), // Oct 31 00:30 EDT
    o("2026-11-01T05:30:00Z", 200), // Nov 1 01:30 EDT
    o("2026-11-02T04:30:00Z", 400), // Nov 1 23:30 EST
    o("2026-11-02T05:30:00Z", 800), // Nov 2 00:30 EST
  ], "America/New_York");
  assert.deepEqual(rows, [
    { date: "2026-10-31", orders: 1, net: 100 },
    { date: "2026-11-01", orders: 2, net: 600 },
    { date: "2026-11-02", orders: 1, net: 800 },
  ]);
});

test("half-hour and quarter-hour zones", () => {
  // Lord Howe is +11 in early April 2026, so 13:15Z is 00:15 on Apr 5.
  assert.deepEqual(dailySales([o("2026-04-04T13:15:00Z")], "Australia/Lord_Howe").map((r) => r.date), ["2026-04-05"]);
  // Kathmandu is +5:45.
  const rows = dailySales([o("2026-06-01T18:14:00Z", 1), o("2026-06-01T18:15:00Z", 2)], "Asia/Kathmandu");
  assert.deepEqual(rows, [{ date: "2026-06-01", orders: 1, net: 1 }, { date: "2026-06-02", orders: 1, net: 2 }]);
});
