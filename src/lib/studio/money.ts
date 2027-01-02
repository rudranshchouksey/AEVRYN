/**
 * Money, without floating point. Amounts are text such as "1250.50" in forms
 * and the database, and whole hundredths (paise, cents, pence) as BigInt while
 * being calculated. Shared by the server, whose result is the one that counts,
 * and the invoice form, which only previews it.
 */

/** All have two decimal places. Amounts in different currencies are never added or converted. */
export const CURRENCIES = { INR: "Indian rupee (INR)", USD: "US dollar (USD)", EUR: "Euro (EUR)", GBP: "British pound (GBP)" } as const;
export type Currency = keyof typeof CURRENCIES;

/** The most a money column holds: 999,999,999,999.99. */
export const MOST = BigInt("99999999999999");
const ZERO = BigInt(0);
const HUNDRED = BigInt(100);

/** "1250.5" as 125050, or null. Commas are refused, because "1,5" means different amounts in different places. */
export function parseHundredths(text: string): bigint | null {
  const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(text.trim());
  return match ? BigInt(match[1]) * HUNDRED + BigInt((match[2] ?? "").padEnd(2, "0")) : null;
}

/** 125050 as "1250.50". */
export function toDecimal(hundredths: bigint): string {
  const digits = (hundredths < ZERO ? -hundredths : hundredths).toString().padStart(3, "0");
  return `${hundredths < ZERO ? "-" : ""}${digits.slice(0, -2)}.${digits.slice(-2)}`;
}

/** Exact halves round up, as people expect on a bill. For amounts of zero or more. */
const divideRounded = (amount: bigint, by: bigint) => (amount + by / BigInt(2)) / by;

/** Quantity × unit price, both in hundredths. */
export const lineAmount = (quantity: bigint, unitPrice: bigint) => divideRounded(quantity * unitPrice, HUNDRED);

/** Each line is rounded, then added. Tax is on what remains after the discount, and is rounded once. `taxRate` 18% is 1800. */
export function invoiceTotals(lines: { quantity: bigint; unitPrice: bigint }[], discount: bigint, taxRate: bigint) {
  const subtotal = lines.reduce((sum, line) => sum + lineAmount(line.quantity, line.unitPrice), ZERO);
  const taxable = subtotal - discount;
  const taxAmount = taxable > ZERO ? divideRounded(taxable * taxRate, BigInt(10_000)) : ZERO;
  return { subtotal, taxAmount, total: taxable + taxAmount };
}

/** For showing only. Rupees use Indian grouping, such as ₹1,25,000.00. */
export function formatMoney(amount: string, currency: Currency): string {
  const format = new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-GB", { style: "currency", currency });
  // Given text, it keeps every digit. A number could lose some.
  return format.format(amount as Intl.StringNumericLiteral);
}
