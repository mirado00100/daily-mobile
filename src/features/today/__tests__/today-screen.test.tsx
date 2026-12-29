import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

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
jest.mock('@/features/currency/rates-api', () => ({ fetchRates: jest.fn() }));
jest.mock('@/storage/storage');

const open = { weather: jest.fn(), currency: jest.fn(), settings: jest.fn() };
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

test('shows the hours and the money', async () => {
  await show();
  expect(await screen.findByText('56 %')).toBeTruthy();
  expect(screen.getByText('Maint.')).toBeTruthy();
  for (const sentence of [
    'Maintenant, ciel clair, 28 degrés, risque de pluie 0 %',
    '15 h, averses, 26 degrés, risque de pluie 56 %',
  ]) {
    expect(screen.getByLabelText(sentence)).toBeTruthy();
  }
  expect(await screen.findByText('1 euro')).toBeTruthy();
  expect(screen.getByText(/^5\s000,00 Ar$/)).toBeTruthy();
  expect(screen.getByText('1 dollar américain')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Open-Meteo' })).toBeTruthy();
});

test('opens the other screens', async () => {
  await show();
  await screen.findByText('1 euro');
  await fireEvent.press(screen.getByRole('button', { name: 'Antananarivo, changer de lieu' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Réglages' }));
  await fireEvent.press(screen.getByText('1 euro'));
  for (const action of Object.values(open)) expect(action).toHaveBeenCalledTimes(1);
  // The money has two rows, so every button of the page is one of these.
  expect(screen.getAllByRole('button')).toHaveLength(4);
});

test('the money stays when the weather fails', async () => {
  jest.mocked(fetchWeather).mockRejectedValue(new Error('offline'));
  await show();
  expect(await screen.findByText(/Impossible de charger la météo/)).toBeTruthy();
  expect(await screen.findByText('1 euro')).toBeTruthy();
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
