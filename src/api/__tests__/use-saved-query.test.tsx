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
      useSavedQuery({ key: name, fetch: () => fetch(name), read: readText, freshFor: 60_000 }),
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
