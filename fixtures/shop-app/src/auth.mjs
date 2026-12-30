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
