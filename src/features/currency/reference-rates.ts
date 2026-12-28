import { convert, type EuroRates } from './convert';
import type { Currency } from './currencies';
import type { Preferences } from './preferences';

const SHOWN = 2;

export type ReferenceRate = { of: Currency; in: Currency; value: number };

/**
 * What one unit of a few currencies is worth in the weaker one of the converter. The other direction, and
 * weaker favourites, would give numbers too small to read: one ariary is worth 0.0002 euro.
 */
export function referenceRates(
  { from, to, favourites }: Preferences,
  rates: EuroRates,
): ReferenceRate[] {
  const inTo = convert(1, from, to, rates);
  const [strong, weak] = inTo !== null && inTo < 1 ? [to, from] : [from, to];
  return [...new Set([strong, ...favourites])]
    .filter((currency) => currency !== weak)
    .flatMap((currency) => {
      const value = convert(1, currency, weak, rates);
      return value === null || value < 1 ? [] : [{ of: currency, in: weak, value }];
    })
    .slice(0, SHOWN);
}
