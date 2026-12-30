import { db } from "./store.mjs";

export function getSession(token) {
  return db.sessions.get(token) ?? null;
}

function requireSession(token) {
  const session = getSession(token);
  if (!session) throw new Error("unauthenticated");
  return session;
}

const canSee = (session, order) => session.role === "admin" || order.userId === session.userId;

export function getOrder(token, orderId) {
  const session = requireSession(token);
  const order = db.orders.get(orderId) ?? null;
  return order && canSee(session, order) ? order : null;
}

export function listOrders(token) {
  const session = requireSession(token);
  return [...db.orders.values()].filter((o) => canSee(session, o));
}
