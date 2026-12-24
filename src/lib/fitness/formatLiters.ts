/** Millilitres as litres without hiding small amounts: 250 -> "0.25", 4000 -> "4". */
export function formatLiters(amountMl: number) {
  return String(Math.round(amountMl / 10) / 100);
}
