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

function lineDiscountFor(item) {
  const pct = item.qty >= 50 ? 20 : item.qty >= 10 ? 10 : 0;
  return Math.round((PRODUCTS[item.sku].price * item.qty * pct) / 100);
}

export function priceCart(items, codes = []) {
  checkItems(items);
  const sub = subtotal(items);
  const lineDiscount = items.reduce((sum, item) => sum + lineDiscountFor(item), 0);
  const afterLines = sub - lineDiscount;
  let total = afterLines;
  let shipping = sub >= FREE_SHIPPING_OVER ? 0 : SHIPPING;
  for (const code of codes) {
    const coupon = COUPONS[code];
    if (!coupon) throw new Error(`unknown coupon: ${code}`);
    if (coupon.type === "percent") total = total * (1 - coupon.value / 100);
    if (coupon.type === "fixed") total = total - coupon.value;
    if (coupon.type === "shipping") shipping = 0;
  }
  return { subtotal: sub, lineDiscount, discount: afterLines - total, shipping, total: total + shipping };
}
