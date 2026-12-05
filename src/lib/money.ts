export function formatPrice(cents: number | null | undefined, currency = "EUR"): string {
  if (cents == null) return "";
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency }).format(cents / 100);
}

/** Parse "12,50" / "12.50" / "€ 12,50" to cents. Returns null for empty input, NaN for invalid. */
export function parsePriceToCents(input: string | null | undefined): number | null {
  if (input == null) return null;
  const s = String(input).replace(/[€\s]/g, "").trim();
  if (s === "") return null;
  const normalized = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return Number.NaN;
  return Math.round(parseFloat(normalized) * 100);
}

export function centsToInput(cents: number | null | undefined): string {
  if (cents == null) return "";
  return (cents / 100).toFixed(2).replace(".", ",");
}

/** VAT contained in a VAT-inclusive amount. */
export function vatFromGross(grossCents: number, ratePercent: number): number {
  if (ratePercent <= 0) return 0;
  return Math.round((grossCents * ratePercent) / (100 + ratePercent));
}
