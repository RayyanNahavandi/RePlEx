import { createHmac } from "node:crypto";
import { db } from "./store.mjs";

export function sign(payload, secret, timestamp) {
  const mac = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  return `t=${timestamp},v1=${mac}`;
}

export function verifySignature(payload, header, secret, now = Math.floor(Date.now() / 1000)) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  const expected = createHmac("sha256", secret).update(`${parts.t}.${payload}`).digest("hex");
  return parts.v1 === expected;
}

function refund({ orderId, amount }) {
  const order = db.orders.get(orderId);
  const refunded = order?.refunded ?? 0;
  if (!order || amount > order.total - refunded) return "rejected";
  order.refunded = refunded + amount;
  if (order.refunded === order.total) db.revokeAccess(order.userId);
  return "ok";
}

export function handleEvent(event) {
  if (db.handledEvents.has(event.id)) return "duplicate";
  db.handledEvents.add(event.id);
  if (event.type === "checkout.completed") {
    db.grantAccess(event.data.userId, event.data.plan);
    return "ok";
  }
  if (event.type === "charge.refunded") return refund(event.data);
  return "ignored";
}
