import { PRODUCTS } from "./catalog.mjs";

const HOLD = 900;
let stock = {};
let reservations = new Map();
let seq = 0;

export function resetInventory() {
  stock = Object.fromEntries(Object.entries(PRODUCTS).map(([sku, p]) => [sku, p.stock]));
  reservations = new Map();
}
resetInventory();

const active = (r, now) => now - r.at < HOLD;

export function available(sku, now) {
  let held = 0;
  for (const r of reservations.values()) if (r.sku === sku && active(r, now)) held += r.qty;
  return stock[sku] - held;
}

export function reserve(sku, qty, now) {
  if (!(sku in stock)) throw new Error("unknown sku");
  if (!Number.isInteger(qty) || qty < 1) throw new Error("bad quantity");
  if (qty > available(sku, now)) throw new Error("out of stock");
  const id = `r${++seq}`;
  reservations.set(id, { sku, qty, at: now });
  return id;
}

export function confirm(id, now) {
  const r = reservations.get(id);
  if (!r) throw new Error("unknown reservation");
  if (!active(r, now)) throw new Error("expired");
  reservations.delete(id);
  stock[r.sku] -= r.qty;
}

export function release(id) {
  reservations.delete(id);
}
