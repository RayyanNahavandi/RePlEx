export function taxFor(cents, rate) {
  return Math.round(cents * rate);
}

export function addTax(cents, rate) {
  return cents + taxFor(cents, rate);
}
