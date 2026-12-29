import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { storage } from '@/storage/storage';

import { useSavedQuery } from '../use-saved-query';

jest.mock('@/storage/storage', () => {
  const items = new Map<string, string>();
  return {
    storage: {
      get: (key: string) => items.get(key) ?? null,
      set: (key: string, value: string) => void items.set(key, value),
      remove: (key: string) => void items.delete(key),
      clear: () => items.clear(),
    },
  };
});

const MINUTE = 60_000;
const FRESH_FOR = 15 * MINUTE;

const readText = (value: unknown) => (typeof value === 'string' ? value : null);

/** Shows the data of one key, whose answers arrive when the test says so. */
async function show(firstKey: string) {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  const answers = new Map<string, (data: string) => void>();
  const fetch = jest.fn(
    (key: string) => new Promise<string>((resolve) => void answers.set(key, resolve)),
  );
  const { result, rerender } = await renderHook(
    ({ name }: { name: string }) =>
      useSavedQuery({ key: name, fetch: () => fetch(name), read: readText, freshFor: FRESH_FOR }),
    {
      initialProps: { name: firstKey },
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    },
  );
  return {
    client,
    fetch,
    result,
    switchTo: (name: string) => rerender({ name }),
    answer: (key: string, data: string) => act(async () => answers.get(key)?.(data)),
  };
}

beforeEach(() => (storage as unknown as { clear(): void }).clear());

test('an answer that arrives after switching to other data is kept', async () => {
  const { fetch, result, switchTo, answer } = await show('paris');
  await switchTo('tokyo');
  await answer('paris', 'sunny');
  expect(storage.get('paris')).toContain('sunny');

  await switchTo('paris');
  expect(result.current.data).toBe('sunny');
  expect(fetch.mock.calls.filter(([key]) => key === 'paris')).toHaveLength(1);
});

test('an answer that arrives after its data was removed is not saved', async () => {
  const { client, switchTo, answer } = await show('paris');
  await switchTo('tokyo');
  await act(async () => {
    void client.cancelQueries({ queryKey: ['paris'] });
    client.removeQueries({ queryKey: ['paris'] });
  });
  await answer('paris', 'sunny');
  expect(storage.get('paris')).toBeNull();
});

describe('asking again while the app stays open', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const wait = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));
  const saveAt = (savedAt: number) =>
    storage.set('paris', JSON.stringify({ data: 'cloudy', savedAt }));

  test('the age of the saved data counts', async () => {
    saveAt(Date.now() - 14 * MINUTE);
    const { fetch, answer } = await show('paris');
    await wait(MINUTE - 1000);
    expect(fetch).not.toHaveBeenCalled();
    await wait(2000);
    expect(fetch).toHaveBeenCalledTimes(1);

    await answer('paris', 'sunny');
    await wait(FRESH_FOR - 1000);
    expect(fetch).toHaveBeenCalledTimes(1);
    await wait(2000);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test('drawing the screen again does not delay it', async () => {
    saveAt(Date.now() - 10 * MINUTE);
    const { fetch, switchTo } = await show('paris');
    for (let minute = 0; minute < 5; minute++) {
      await wait(MINUTE);
      await switchTo('paris');
    }
    await wait(1000);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test('a clock that is set back does not delay it', async () => {
    saveAt(Date.now());
    const { fetch, switchTo } = await show('paris');
    jest.setSystemTime(Date.now() - 24 * 60 * MINUTE);
    await switchTo('paris');
    await wait(FRESH_FOR + 1000);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
