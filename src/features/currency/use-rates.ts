import { isObject } from '@/api/request';
import { useSavedQuery } from '@/api/use-saved-query';

import { fetchRates, type Rates } from './rates-api';

const ONE_HOUR = 60 * 60 * 1000;

const isRate = (value: unknown) => typeof value === 'number' && value > 0;

/** Asks as much of saved rates as of the API's answer: they may be damaged. */
function readSaved(value: unknown): Rates | null {
  if (!isObject(value) || !isObject(value.euroRates) || !isObject(value.source)) return null;
  const { euroRates, date, source } = value;
  const rates = Object.values(euroRates);
  if (rates.length === 0 || !rates.every(isRate) || typeof date !== 'string') return null;
  if (typeof source.name !== 'string' || typeof source.url !== 'string') return null;
  return { euroRates, date, source: { name: source.name, url: source.url } };
}

export const useRates = () =>
  useSavedQuery({
    key: 'currency.rates.v2',
    fetch: fetchRates,
    read: readSaved,
    freshFor: ONE_HOUR,
  });
