export function dailySales(orders, timeZone) {
  if (orders.length === 0) return [];
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const byDate = new Map();
  for (const o of orders) {
    const d = fmt.format(new Date(o.createdAt));
    const row = byDate.get(d) ?? { orders: 0, net: 0 };
    row.orders++;
    row.net += o.total - (o.refunded ?? 0);
    byDate.set(d, row);
  }
  const dates = [...byDate.keys()].sort();
  const out = [];
  for (let t = Date.parse(dates[0]); t <= Date.parse(dates.at(-1)); t += 86400000) {
    const date = new Date(t).toISOString().slice(0, 10);
    out.push({ date, ...(byDate.get(date) ?? { orders: 0, net: 0 }) });
  }
  return out;
}
