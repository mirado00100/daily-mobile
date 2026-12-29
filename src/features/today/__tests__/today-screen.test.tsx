import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { noAlerts, notCovered, rainfall } from '@/features/alerts/__tests__/sample';
import { fetchAlerts } from '@/features/alerts/alerts-api';
import { PreferencesProvider } from '@/features/currency/preferences';
import { fetchRates } from '@/features/currency/rates-api';
import { NOON, weather } from '@/features/weather/__tests__/sample';
import { PlacesProvider } from '@/features/weather/places-provider';
import { fetchWeather } from '@/features/weather/weather-api';
import { storage } from '@/storage/storage';

import { TodayScreen } from '../today-screen';

jest.mock('@/features/weather/weather-api', () => ({
  ...jest.requireActual('@/features/weather/weather-api'),
  fetchWeather: jest.fn(),
}));
jest.mock('@/features/alerts/alerts-api', () => ({
  ...jest.requireActual('@/features/alerts/alerts-api'),
  fetchAlerts: jest.fn(),
}));
jest.mock('@/features/currency/rates-api', () => ({ fetchRates: jest.fn() }));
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

const open = { weather: jest.fn(), currency: jest.fn(), alerts: jest.fn(), settings: jest.fn() };
const show = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } })}
    >
      <PreferencesProvider>
        <PlacesProvider>
          <TodayScreen open={open} />
        </PlacesProvider>
      </PreferencesProvider>
    </QueryClientProvider>,
  );

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Date, 'now').mockReturnValue(NOON);
  (storage as unknown as { clear(): void }).clear();
  jest.mocked(fetchWeather).mockReset().mockResolvedValue(weather);
  jest.mocked(fetchAlerts).mockReset().mockResolvedValue(noAlerts);
  jest
    .mocked(fetchRates)
    .mockReset()
    .mockResolvedValue({
      euroRates: { MGA: 5000, USD: 1.25 },
      date: '2026-12-28',
      source: { name: 'Frankfurter', url: 'https://frankfurter.dev' },
    });
});

test('sums up the day in one sentence', async () => {
  await show();
  expect(await screen.findByRole('header', { name: 'Averses vers 15 h, puis 19°' })).toBeTruthy();
  expect(screen.getByText('Mardi 29 décembre, 13 h 05')).toBeTruthy();
  expect(screen.getByText('28° maintenant, ciel clair, vent 5 km/h')).toBeTruthy();
});

test('shows the hours, the alerts and the money', async () => {
  await show();
  expect(await screen.findByText('56 %')).toBeTruthy();
  expect(screen.getByText('Maint.')).toBeTruthy();
  for (const sentence of [
    'Maintenant, ciel clair, 28 degrés, risque de pluie 0 %',
    '15 h, averses, 26 degrés, risque de pluie 56 %',
  ]) {
    expect(screen.getByLabelText(sentence)).toBeTruthy();
  }
  expect(await screen.findByText('Aucune alerte officielle')).toBeTruthy();
  expect(await screen.findByText('1 euro')).toBeTruthy();
  expect(screen.getByText(/^5\s000,00 Ar$/)).toBeTruthy();
  expect(screen.getByText('1 dollar américain')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Open-Meteo' })).toBeTruthy();
});

test('opens the other screens', async () => {
  await show();
  await screen.findByText('Aucune alerte officielle');
  await fireEvent.press(screen.getByRole('button', { name: 'Antananarivo, changer de lieu' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Réglages' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Aucune alerte officielle' }));
  await fireEvent.press(await screen.findByText('1 euro'));
  for (const action of Object.values(open)) expect(action).toHaveBeenCalledTimes(1);
});

test('names the most severe alert, and counts the others', async () => {
  const wind = { ...rainfall, id: 'wind', event: 'Strong Wind', severity: 'minor' as const };
  jest.mocked(fetchAlerts).mockResolvedValue({ ...noAlerts, alerts: [wind, rainfall] });
  await show();
  expect(await screen.findByText('Alerte : Heavy Rainfall')).toBeTruthy();
  expect(screen.getByText('et 1 autre')).toBeTruthy();
});

test('does not count a translation as another alert', async () => {
  const french = { ...rainfall, language: 'fr', event: 'Fortes pluies' };
  jest.mocked(fetchAlerts).mockResolvedValue({ ...noAlerts, alerts: [french, rainfall] });
  await show();
  expect(await screen.findByText('Alerte : Fortes pluies')).toBeTruthy();
  expect(screen.queryByText(/autre/)).toBeNull();
});

test('says when the last check of an alert is old', async () => {
  const old = { ...noAlerts, retrievedAt: '2026-12-29T12:00:00+03:00' };
  const wind = { ...rainfall, id: 'wind', severity: 'minor' as const };
  jest.mocked(fetchAlerts).mockResolvedValue({ ...old, alerts: [rainfall] });
  const first = await show();
  expect(await screen.findByText('Dernière vérification il y a plus d’une heure')).toBeTruthy();
  await first.unmount();

  (storage as unknown as { clear(): void }).clear();
  jest.mocked(fetchAlerts).mockResolvedValue({ ...old, alerts: [rainfall, wind] });
  await show();
  expect(
    await screen.findByText('et 1 autre · Dernière vérification il y a plus d’une heure'),
  ).toBeTruthy();
});

test('does not mention a recent check of an alert', async () => {
  jest.mocked(fetchAlerts).mockResolvedValue({ ...noAlerts, alerts: [rainfall] });
  await show();
  expect(await screen.findByText('Alerte : Heavy Rainfall')).toBeTruthy();
  expect(screen.queryByText(/Dernière vérification/)).toBeNull();
});

test('never shows unknown alerts as no alert', async () => {
  jest.mocked(fetchAlerts).mockRejectedValue(new Error('503'));
  await show();
  expect(await screen.findByText('Impossible de vérifier les alertes')).toBeTruthy();
  expect(screen.queryByText('Aucune alerte officielle')).toBeNull();
});

test('says when a place has no alert service', async () => {
  jest.mocked(fetchAlerts).mockResolvedValue(notCovered);
  await show();
  expect(await screen.findByText('Pas d’alertes disponibles pour ce lieu')).toBeTruthy();
});

test('the alerts and the money stay when the weather fails', async () => {
  jest.mocked(fetchWeather).mockRejectedValue(new Error('offline'));
  await show();
  expect(await screen.findByText(/Impossible de charger la météo/)).toBeTruthy();
  expect(await screen.findByText('1 euro')).toBeTruthy();
  expect(await screen.findByText('Aucune alerte officielle')).toBeTruthy();
  jest.mocked(fetchWeather).mockResolvedValue(weather);
  await fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
  expect(await screen.findByText(/Averses vers 15 h/)).toBeTruthy();
});

test('says of which day the exchange rates are', async () => {
  await show();
  expect(await screen.findByText(/Taux du 28 décembre 2026/)).toBeTruthy();
});

test('the error and its button stay while the app tries again', async () => {
  jest.mocked(fetchWeather).mockRejectedValue(new Error('offline'));
  await show();
  await screen.findByText(/Impossible de charger la météo/);
  jest.mocked(fetchWeather).mockReturnValue(new Promise(() => {}));
  await fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Réessayer' })).toBeDisabled());
  expect(screen.getByText(/Impossible de charger la météo/)).toBeTruthy();
});

test('everything scrolls together, so that large text hides nothing', async () => {
  await show();
  const headline = await screen.findByRole('header', { name: /Averses/ });
  let parent = headline.parent;
  while (parent && parent.type !== 'RCTScrollView') parent = parent.parent;
  expect(parent).not.toBeNull();
});
