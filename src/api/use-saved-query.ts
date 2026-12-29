import { useQuery, type QueryClient } from '@tanstack/react-query';

import { forget, loadSaved, save } from '@/storage/saved';

import { isObject } from './request';

const ONE_MINUTE = 60 * 1000;

type Options<T> = {
  /** Names the data on the phone. Change its version when the shape changes. */
  key: string;
  fetch: () => Promise<T>;
  /** Checks saved data, and returns null when it can't be used. */
  read: (value: unknown) => T | null;
  /** How long data is used before asking again, in milliseconds. */
  freshFor: number;
};

function load<T>(key: string, read: (value: unknown) => T | null) {
  return loadSaved(key, (saved) => {
    if (!isObject(saved) || typeof saved.savedAt !== 'number') return null;
    const data = read(saved.data);
    // A time in the future means that the clock was wrong: the data counts as old.
    return data && { data, savedAt: saved.savedAt > Date.now() ? 0 : saved.savedAt };
  });
}

/** What a query starts with. It asks for the data first, then for its time, so the phone is read once. */
function savedStart<T>(key: string, read: (value: unknown) => T | null) {
  let saved: { data: T; savedAt: number } | null = null;
  return {
    initialData: () => {
      saved = load(key, read);
      return saved?.data;
    },
    initialDataUpdatedAt: () => saved?.savedAt,
  };
}

/** How long until data is old, in milliseconds. Data that is already old is asked for again in a minute. */
function timeLeft(updatedAt: number, freshFor: number) {
  const left = updatedAt + freshFor - Date.now();
  // More than `freshFor` means that the clock was set back.
  return left > 0 ? Math.min(left, freshFor) : ONE_MINUTE;
}

/** Removes data from the phone. An answer still on its way is not saved. */
export function forgetSavedQuery(client: QueryClient, key: string): void {
  void client.cancelQueries({ queryKey: [key] });
  client.removeQueries({ queryKey: [key] });
  forget(key);
}

/** Gives the data of the last visit at once, then newer data when that is old. */
export function useSavedQuery<T>({ key, fetch, read, freshFor }: Options<T>) {
  const query = useQuery<T>({
    queryKey: [key],
    // Doesn't use `signal`: an answer nobody waits for any more would then be thrown away.
    queryFn: async ({ client }) => {
      const data = await fetch();
      // The data may have been removed from the phone on purpose in the meantime.
      if (client.getQueryState([key])) save(key, { data, savedAt: Date.now() });
      return data;
    },
    ...savedStart(key, read),
    staleTime: freshFor,
    // While the app is open. After a failure, the connection may soon be back.
    refetchInterval: ({ state }) =>
      state.status === 'error' ? ONE_MINUTE : timeLeft(state.dataUpdatedAt, freshFor),
    // Silent retries would delay the error message, and block the button that tries again.
    retry: false,
  });

  return {
    data: query.data,
    /** The last attempt failed. Stays true during the next one, so that the message doesn't flicker. */
    failed: query.errorUpdatedAt > query.dataUpdatedAt,
    fetching: query.isFetching,
    refetch: () => void query.refetch(),
  };
}
