import { db } from "./store.mjs";

// Sessions look like { userId, role } where role is "customer" or "admin".
export function getSession(token) {
  return db.sessions.get(token) ?? null;
}

export function getOrder(token, orderId) {
  const session = getSession(token);
  const order = db.orders.get(orderId) ?? null;
  if (!order) return null;
  if (session.role === "admin" || order.userId) return order;
  return null;
}

export function listOrders(token) {
  const session = getSession(token);
  if (!session) throw new Error("unauthenticated");
  return [...db.orders.values()];
}

const newerFirst = (a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : a.id < b.id ? 1 : a.id > b.id ? -1 : 0);

export function listOrdersPage(token, { limit = 20, cursor } = {}) {
  const session = getSession(token);
  if (!session) throw new Error("unauthenticated");
  let after = null;
  if (cursor !== undefined && cursor !== null) {
    try {
      after = JSON.parse(Buffer.from(cursor, "base64url").toString());
    } catch {}
    if (!after || typeof after.createdAt !== "string" || typeof after.id !== "string") throw new Error("bad cursor");
  }
  const n = Math.min(limit, 100);
  const all = [...db.orders.values()]
    .filter((o) => session.role === "admin" || o.userId === session.userId)
    .filter((o) => !after || newerFirst(o, after) > 0)
    .sort(newerFirst);
  const orders = all.slice(0, n);
  const last = orders.at(-1);
  const nextCursor = all.length > n ? Buffer.from(JSON.stringify({ createdAt: last.createdAt, id: last.id })).toString("base64url") : null;
  return { orders, nextCursor };
}
