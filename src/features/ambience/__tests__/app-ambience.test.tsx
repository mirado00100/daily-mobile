import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react-native';
import { usePathname } from 'expo-router';

import { Ambience } from '@/components/ambience/ambience';
import { useFocusRunning, useFocusSound } from '@/features/focus/focus-provider';
import { NOON, weather } from '@/features/weather/__tests__/sample';
import { PlacesProvider } from '@/features/weather/places-provider';
import { fetchWeather } from '@/features/weather/weather-api';
import { storage } from '@/storage/storage';
import { focusSounds, sounds } from '@/theme/sounds';

import { AppAmbience } from '../app-ambience';
import { SoundsProvider } from '../sounds-provider';

const mockCatchUp = jest.fn();
jest.mock('expo-router', () => ({ usePathname: jest.fn() }));
jest.mock('@/components/ambience/ambience', () => ({ Ambience: jest.fn(() => null) }));
jest.mock('@/features/weather/weather-api', () => ({
  ...jest.requireActual('@/features/weather/weather-api'),
  fetchWeather: jest.fn(),
}));
jest.mock('@/features/focus/focus-provider', () => ({
  useFocus: jest.fn(() => ({ catchUp: mockCatchUp })),
  useFocusRunning: jest.fn(),
  useFocusSound: jest.fn(),
}));
jest.mock('@/storage/storage');

const show = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } })}
    >
      <SoundsProvider>
        <PlacesProvider>
          <AppAmbience />
        </PlacesProvider>
      </SoundsProvider>
    </QueryClientProvider>,
  );
const lastProps = () => jest.mocked(Ambience).mock.lastCall?.[0];

beforeEach(() => {
  jest.mocked(useFocusRunning).mockReturnValue(false);
  jest.mocked(useFocusSound).mockReturnValue(null);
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
  await waitFor(() => expect(lastProps()).toMatchObject({ on: true, sound: sounds.stormy }));
});

test.each([
  ['/', true],
  ['/weather', true],
  ['/currency', false],
  ['/focus', false],
  ['/settings', false],
  ['/favourites', false],
])('on %s, heard is %s', async (path, heard) => {
  jest.mocked(usePathname).mockReturnValue(path);
  await show();
  expect(lastProps()?.heard).toBe(heard);
});

test('a focus session is heard on every screen, even when the sky’s sounds are off', async () => {
  storage.set('settings.sounds.v1', 'false');
  jest.mocked(useFocusSound).mockReturnValue(focusSounds.green);
  for (const path of ['/focus', '/', '/currency']) {
    jest.mocked(usePathname).mockReturnValue(path);
    const view = await show();
    expect(lastProps()).toEqual({
      on: true,
      heard: true,
      sound: focusSounds.green,
      title: 'Focus',
      onPlaying: mockCatchUp,
    });
    await view.unmount();
  }
});

test('the sky stays silent during a break', async () => {
  jest.mocked(useFocusRunning).mockReturnValue(true);
  jest.mocked(usePathname).mockReturnValue('/');
  await show();
  expect(lastProps()?.heard).toBe(false);
});
