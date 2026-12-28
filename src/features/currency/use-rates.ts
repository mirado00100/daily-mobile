import { useQuery } from '@tanstack/react-query';

import { loadSaved, save } from '@/storage/saved';

import { fetchRates, type Rates } from './rates-api';

const KEY = 'currency.rates.v1';
const ONE_MINUTE = 60 * 1000;
const ONE_HOUR = 60 * ONE_MINUTE;

type SavedRates = { rates: Rates; savedAt: number };

const loadRates = () =>
  loadSaved(KEY, (value) => {
    const saved = value as Partial<SavedRates> | null;
    if (!saved?.rates?.euroRates || !saved.savedAt) return null;
    // A time in the future means that the clock was wrong: the rates count as old.
    return { rates: saved.rates, savedAt: saved.savedAt > Date.now() ? 0 : saved.savedAt };
  });

/** The saved rates at once, then newer ones when they are more than an hour old. */
export function useRates() {
  return useQuery({
    queryKey: [KEY],
    queryFn: async () => {
      const rates = await fetchRates();
      save(KEY, { rates, savedAt: Date.now() } satisfies SavedRates);
      return rates;
    },
    initialData: () => loadRates()?.rates,
    initialDataUpdatedAt: () => loadRates()?.savedAt,
    staleTime: ONE_HOUR,
    // While the app is open. After a failure, the connection may soon be back.
    refetchInterval: ({ state }) => (state.status === 'error' ? ONE_MINUTE : ONE_HOUR),
    // Silent retries would delay the error message, and block the button that tries again.
    retry: false,
  });
}
