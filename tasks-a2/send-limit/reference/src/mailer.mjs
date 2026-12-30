import { createHmac } from "node:crypto";

const SECRET = process.env.LINK_SECRET;

export function unsubscribeToken(email) {
  if (!SECRET) throw new Error("LINK_SECRET not set");
  return createHmac("sha256", SECRET).update(email.toLowerCase()).digest("hex").slice(0, 32);
}

export function unsubscribeLink(email) {
  return `https://shop.example/unsubscribe?e=${encodeURIComponent(email)}&s=${unsubscribeToken(email)}`;
}

export function verifyUnsubscribe(email, token) {
  return unsubscribeToken(email) === token;
}

const WINDOW = 3600;
const LIMIT = 3;
let sends = new Map();

export function resetLimits() {
  sends = new Map();
}

export function sendAllowed(email, now) {
  const key = email.trim().toLowerCase();
  const recent = (sends.get(key) ?? []).filter((t) => now < t + WINDOW);
  if (recent.length >= LIMIT) {
    sends.set(key, recent);
    return { allowed: false, retryAfter: recent[0] + WINDOW - now };
  }
  sends.set(key, [...recent, now]);
  return { allowed: true };
}
