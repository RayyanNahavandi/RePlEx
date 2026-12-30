// Sales tax in whole cents. Rates are decimals, e.g. 0.0875 for 8.75%.
export function taxFor(cents, rate) {
  return Math.floor(cents * rate);
}

export function addTax(cents, rate) {
  return cents + taxFor(cents, rate);
}
