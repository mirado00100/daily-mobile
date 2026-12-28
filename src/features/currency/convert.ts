import type { Currency } from './currencies';

/** What one euro is worth in each currency. */
export type EuroRates = Partial<Record<Currency, number>>;

const rateOf = (currency: Currency, rates: EuroRates) => (currency === 'EUR' ? 1 : rates[currency]);

/** Null when one of the rates is unknown. */
export function convert(
  amount: number,
  from: Currency,
  to: Currency,
  rates: EuroRates,
): number | null {
  const fromRate = rateOf(from, rates);
  const toRate = rateOf(to, rates);
  return fromRate && toRate ? (amount * toRate) / fromRate : null;
}
