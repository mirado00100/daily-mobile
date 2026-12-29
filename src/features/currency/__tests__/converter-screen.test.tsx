import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { storage } from '@/storage/storage';

import { ConverterScreen } from '../converter-screen';
import { PreferencesProvider } from '../preferences';
import { fetchRates, type Rates } from '../rates-api';

jest.mock('../rates-api');
jest.mock('@/storage/storage', () => {
  const items = new Map<string, string>();
  return {
    storage: {
      get: (key: string) => items.get(key) ?? null,
      set: (key: string, value: string) => void items.set(key, value),
      clear: () => items.clear(),
    },
  };
});

const rates: Rates = {
  euroRates: { MGA: 5000, USD: 1.25, GBP: 0.8, CNY: 7, MUR: 50, ZAR: 20, CHF: 0.9 },
  date: '2026-12-28',
  source: { name: 'Frankfurter', url: 'https://frankfurter.dev' },
};
const mockedFetch = jest.mocked(fetchRates);

const show = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } })}
    >
      <PreferencesProvider>
        <ConverterScreen onEdit={jest.fn()} />
      </PreferencesProvider>
    </QueryClientProvider>,
  );
const result = () =>
  String(screen.getByTestId('result').props.children).replace(/[\u202f\u00a0]/g, ' ');

beforeEach(() => {
  (storage as unknown as { clear(): void }).clear();
  mockedFetch.mockReset().mockResolvedValue(rates);
});

describe('ConverterScreen', () => {
  test('converts 100 euros to ariary at first', async () => {
    await show();
    await waitFor(() => expect(result()).toBe('500 000,00 Ar'));
  });

  test('converts what is typed, without another request', async () => {
    await show();
    await waitFor(() => expect(result()).toBe('500 000,00 Ar'));
    await fireEvent.changeText(screen.getByLabelText('Euro'), '2,5');
    expect(result()).toBe('12 500,00 Ar');
    expect(mockedFetch).toHaveBeenCalledTimes(1);
  });

  test('swaps the two currencies', async () => {
    await show();
    await waitFor(() => expect(result()).toBe('500 000,00 Ar'));
    await fireEvent.press(screen.getByLabelText('Inverser les deux devises'));
    expect(screen.getByLabelText('Ariary malgache')).toBeTruthy();
    expect(result()).toBe('0,02 EUR');
  });

  test('converts to a favourite when it is pressed', async () => {
    await show();
    await waitFor(() => expect(result()).toBe('500 000,00 Ar'));
    await fireEvent.press(screen.getByText('Dollar américain'));
    expect(result()).toBe('125,00 USD');
  });

  test('works offline with the rates of the last visit', async () => {
    const first = await show();
    await waitFor(() => expect(result()).toBe('500 000,00 Ar'));
    await first.unmount();
    mockedFetch.mockRejectedValue(new Error('offline'));
    await show();
    expect(result()).toBe('500 000,00 Ar');
  });

  test('remembers the chosen pair', async () => {
    const first = await show();
    await waitFor(() => expect(result()).toBe('500 000,00 Ar'));
    await fireEvent.press(screen.getByText('Dollar américain'));
    await first.unmount();
    await show();
    expect(result()).toBe('125,00 USD');
  });

  test('says so when no rates are known, and tries again', async () => {
    mockedFetch.mockRejectedValueOnce(new Error('offline'));
    await show();
    await screen.findByText('Impossible de charger les taux. Vérifiez votre connexion.');
    await fireEvent.press(screen.getByText('Réessayer'));
    await waitFor(() => expect(result()).toBe('500 000,00 Ar'));
  });

  test('refreshes rates that seem to come from the future', async () => {
    const nextWeek = Date.now() + 7 * 24 * 60 * 60 * 1000;
    storage.set('currency.rates.v2', JSON.stringify({ data: rates, savedAt: nextWeek }));
    await show();
    await waitFor(() => expect(mockedFetch).toHaveBeenCalledTimes(1));
  });

  test('replaces old rates by itself once the connection is back', async () => {
    jest.useFakeTimers();
    try {
      storage.set('currency.rates.v2', JSON.stringify({ data: rates, savedAt: 1 }));
      mockedFetch.mockRejectedValueOnce(new Error('offline'));
      mockedFetch.mockResolvedValue({ ...rates, euroRates: { ...rates.euroRates, MGA: 6000 } });
      await show();
      expect(result()).toBe('500 000,00 Ar');
      await act(() => jest.advanceTimersByTimeAsync(61_000));
      expect(result()).toBe('600 000,00 Ar');
    } finally {
      jest.useRealTimers();
    }
  });

  test.each([
    ['no rates', { ...rates, euroRates: {} }],
    ['a rate below zero', { ...rates, euroRates: { ...rates.euroRates, MGA: -5000 } }],
    ['a rate that is not a number', { ...rates, euroRates: { ...rates.euroRates, MGA: '5000' } }],
    ['no date', { ...rates, date: undefined }],
    ['a day that does not exist', { ...rates, date: '2026-02-30' }],
    ['a link that is not a web page', { ...rates, source: { name: 'X', url: 'intent://pay' } }],
    ['a source without a name', { ...rates, source: { url: rates.source.url } }],
    ['a source without an address', { ...rates, source: { name: rates.source.name } }],
  ])('does not use saved rates with %s', async (_, data) => {
    storage.set('currency.rates.v2', JSON.stringify({ data, savedAt: 1 }));
    mockedFetch.mockRejectedValue(new Error('offline'));
    await show();
    await screen.findByText('Impossible de charger les taux. Vérifiez votre connexion.');
    expect(result()).toBe('–');
  });

  test('shows no result for text that is not an amount', async () => {
    await show();
    await waitFor(() => expect(result()).toBe('500 000,00 Ar'));
    await fireEvent.changeText(screen.getByLabelText('Euro'), 'abc');
    expect(result()).toBe('–');
  });
});
