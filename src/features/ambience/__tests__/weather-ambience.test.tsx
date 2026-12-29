import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react-native';
import { usePathname } from 'expo-router';

import { Ambience } from '@/components/ambience/ambience';
import { NOON, weather } from '@/features/weather/__tests__/sample';
import { PlacesProvider } from '@/features/weather/places-provider';
import { fetchWeather } from '@/features/weather/weather-api';
import { storage } from '@/storage/storage';

import { SoundsProvider } from '../sounds-provider';
import { WeatherAmbience } from '../weather-ambience';

jest.mock('expo-router', () => ({ usePathname: jest.fn() }));
jest.mock('@/components/ambience/ambience', () => ({ Ambience: jest.fn(() => null) }));
jest.mock('@/features/weather/weather-api', () => ({
  ...jest.requireActual('@/features/weather/weather-api'),
  fetchWeather: jest.fn(),
}));
jest.mock('@/storage/storage');

const show = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } })}
    >
      <SoundsProvider>
        <PlacesProvider>
          <WeatherAmbience />
        </PlacesProvider>
      </SoundsProvider>
    </QueryClientProvider>,
  );
const lastProps = () => jest.mocked(Ambience).mock.lastCall?.[0];

beforeEach(() => {
  jest.spyOn(Date, 'now').mockReturnValue(NOON);
  (storage as unknown as { clear(): void }).clear();
  jest.mocked(fetchWeather).mockReset().mockResolvedValue(weather);
});

test('follows the weather of the selected place', async () => {
  jest.mocked(usePathname).mockReturnValue('/');
  const current = { ...weather.current, condition: 'thunderstorm' as const };
  const hourly = weather.hourly.map((hour) => ({ ...hour, condition: 'thunderstorm' as const }));
  jest.mocked(fetchWeather).mockResolvedValue({ ...weather, current, hourly });
  await show();
  await waitFor(() => expect(lastProps()).toMatchObject({ on: true, scene: 'stormy' }));
});

test.each([
  ['/', true],
  ['/weather', true],
  ['/currency', false],
  ['/settings', false],
  ['/favourites', false],
])('on %s, heard is %s', async (path, heard) => {
  jest.mocked(usePathname).mockReturnValue(path);
  await show();
  expect(lastProps()?.heard).toBe(heard);
});
