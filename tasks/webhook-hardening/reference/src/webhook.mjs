import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "./store.mjs";

export function sign(payload, secret, timestamp) {
  const mac = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  return `t=${timestamp},v1=${mac}`;
}

export function verifySignature(payload, header, secret, now = Math.floor(Date.now() / 1000)) {
  if (typeof header !== "string") return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  const t = Number(parts.t);
  if (!Number.isFinite(t) || !parts.v1 || Math.abs(now - t) > 300) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${parts.t}.${payload}`).digest("hex"));
  const given = Buffer.from(parts.v1);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export function handleEvent(event) {
  if (db.processedEvents.has(event.id)) return "duplicate";
  let result = "ignored";
  if (event.type === "checkout.completed") { db.grantAccess(event.data.userId, event.data.plan); result = "ok"; }
  if (event.type === "charge.refunded") { db.revokeAccess(event.data.userId); result = "ok"; }
  db.processedEvents.add(event.id);
  return result;
}
