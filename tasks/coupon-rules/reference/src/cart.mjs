import { PRODUCTS } from "./catalog.mjs";

export const COUPONS = {
  SAVE10: { type: "percent", value: 10 },
  SAVE15: { type: "percent", value: 15 },
  FIVEOFF: { type: "fixed", value: 500 },
  FREESHIP: { type: "shipping" },
};
export const SHIPPING = 499;
export const FREE_SHIPPING_OVER = 5000;

function checkItems(items) {
  for (const item of items) {
    if (!PRODUCTS[item.sku]) throw new Error(`unknown sku: ${item.sku}`);
    if (!Number.isInteger(item.qty) || item.qty < 1) throw new Error(`bad quantity for ${item.sku}`);
  }
}

export function subtotal(items) {
  return items.reduce((sum, item) => sum + PRODUCTS[item.sku].price * item.qty, 0);
}

const ORDER = { fixed: 0, percent: 1, shipping: 2 };

export function priceCart(items, codes = []) {
  checkItems(items);
  if (new Set(codes).size !== codes.length) throw new Error("coupon applied twice");
  const coupons = codes.map((code) => {
    if (!COUPONS[code]) throw new Error(`unknown coupon: ${code}`);
    return COUPONS[code];
  }).sort((a, b) => ORDER[a.type] - ORDER[b.type]);
  const sub = subtotal(items);
  let total = sub;
  let freeShip = false;
  for (const coupon of coupons) {
    if (coupon.type === "fixed") total = Math.max(0, total - coupon.value);
    if (coupon.type === "percent") total = Math.round(total * (100 - coupon.value) / 100);
    if (coupon.type === "shipping") freeShip = true;
  }
  const shipping = freeShip || total >= FREE_SHIPPING_OVER ? 0 : SHIPPING;
  return { subtotal: sub, discount: sub - total, shipping, total: total + shipping };
}
