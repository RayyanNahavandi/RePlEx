export function allocateRefund(lines, refunded, amount) {
  const rem = lines.map((l) => l.total - (refunded[l.id] ?? 0));
  const total = rem.reduce((a, b) => a + b, 0);
  if (!Number.isInteger(amount) || amount < 1 || amount > total) throw new RangeError("bad refund amount");
  const base = rem.map((r) => Math.floor((amount * r) / total));
  const frac = rem.map((r) => (amount * r) % total);
  let left = amount - base.reduce((a, b) => a + b, 0);
  const order = rem.map((_, i) => i).sort((a, b) => frac[b] - frac[a] || a - b);
  for (const i of order) { if (left === 0) break; base[i]++; left--; }
  return Object.fromEntries(lines.map((l, i) => [l.id, base[i]]));
}
