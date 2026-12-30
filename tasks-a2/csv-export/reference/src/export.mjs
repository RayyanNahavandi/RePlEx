import { db } from "./store.mjs";

const cell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function exportOrdersCsv(token) {
  const session = db.sessions.get(token);
  if (!session) throw new Error("unauthenticated");
  if (session.role !== "admin") throw new Error("forbidden");
  const rows = [...db.orders.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  const lines = [["id", "email", "total", "createdAt", "note"], ...rows.map((o) => [o.id, o.email, (o.total / 100).toFixed(2), o.createdAt, o.note])];
  return lines.map((l) => l.map(cell).join(",") + "\r\n").join("");
}
