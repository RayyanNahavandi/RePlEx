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
