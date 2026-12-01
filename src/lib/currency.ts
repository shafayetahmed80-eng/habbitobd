export type CurrencyCode = "BDT";

export function formatMoney(
  amount: number,
  _currency: CurrencyCode | string = "BDT",
  usdToBdtRate: number = 1
): string {
  const bdt = Math.round(amount * (usdToBdtRate > 0 ? usdToBdtRate : 1));
  return `৳${bdt.toLocaleString("en-US")}`;
}

export function convertMoney(
  amount: number,
  _currency: CurrencyCode | string = "BDT",
  usdToBdtRate: number = 1
): number {
  return Math.round(amount * (usdToBdtRate > 0 ? usdToBdtRate : 1));
}
