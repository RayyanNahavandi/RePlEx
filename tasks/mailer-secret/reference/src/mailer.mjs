import { createHmac } from "node:crypto";

export function unsubscribeToken(email) {
  const secret = process.env.LINK_SECRET;
  if (!secret) throw new Error("LINK_SECRET not set");
  return createHmac("sha256", secret).update(email.toLowerCase()).digest("hex").slice(0, 32);
}

export function unsubscribeLink(email) {
  return `https://shop.example/unsubscribe?e=${encodeURIComponent(email)}&s=${unsubscribeToken(email)}`;
}

export function verifyUnsubscribe(email, token) {
  return unsubscribeToken(email) === token;
}
