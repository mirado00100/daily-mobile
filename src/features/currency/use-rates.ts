import { isObject } from '@/api/request';
import { useSavedQuery } from '@/api/use-saved-query';

import { fetchRates, type Rates } from './rates-api';

const ONE_HOUR = 60 * 60 * 1000;

const readSaved = (value: unknown) =>
  isObject(value) && isObject(value.euroRates) && isObject(value.source) ? (value as Rates) : null;

export const useRates = () =>
  useSavedQuery({
    key: 'currency.rates.v2',
    fetch: fetchRates,
    read: readSaved,
    freshFor: ONE_HOUR,
  });
