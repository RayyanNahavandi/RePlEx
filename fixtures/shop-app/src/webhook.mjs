import { createHmac } from "node:crypto";
import { db } from "./store.mjs";

// Header format: "t=<unix seconds>,v1=<hex hmac of `${t}.${payload}`>"
export function sign(payload, secret, timestamp) {
  const mac = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  return `t=${timestamp},v1=${mac}`;
}

export function verifySignature(payload, header, secret, now = Math.floor(Date.now() / 1000)) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  const expected = createHmac("sha256", secret).update(`${parts.t}.${payload}`).digest("hex");
  return parts.v1 === expected;
}

// Events look like { id, type, data: { userId, plan } }.
export function handleEvent(event) {
  if (event.type === "checkout.completed") {
    db.grantAccess(event.data.userId, event.data.plan);
    return "ok";
  }
  return "ignored";
}
