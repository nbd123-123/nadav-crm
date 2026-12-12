/** Shekel formatting for amounts and totals. */

const fmt = new Intl.NumberFormat("he-IL", { style: "currency", currency: "ILS", maximumFractionDigits: 0 });

/** 12500 → "‏12,500 ₪". */
export function formatILS(amount: number): string {
  return fmt.format(amount);
}
