import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { Keyboard } from 'react-native';

import { storage } from '@/storage/storage';

import { PlacesProvider } from '../places-provider';
import { fetchWeather, searchPlaces } from '../weather-api';
import { WeatherScreen } from '../weather-screen';
import { NOON, weather } from './sample';

jest.mock('../weather-api', () => ({
  ...jest.requireActual('../weather-api'),
  fetchWeather: jest.fn(),
  searchPlaces: jest.fn(),
}));
jest.mock('expo-location');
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

const paris = {
  name: 'Paris',
  region: 'Île-de-France',
  country: 'France',
  latitude: 48.85,
  longitude: 2.35,
};

const show = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } })}
    >
      <PlacesProvider>
        <WeatherScreen />
      </PlacesProvider>
    </QueryClientProvider>,
  );
const loaded = () => screen.findByText('Maint.');

beforeEach(() => {
  jest.spyOn(Date, 'now').mockReturnValue(NOON);
  (storage as unknown as { clear(): void }).clear();
  jest.mocked(fetchWeather).mockReset().mockResolvedValue(weather);
  jest.mocked(searchPlaces).mockReset().mockResolvedValue([paris]);
});

test('shows Antananarivo first, hour by hour and day by day', async () => {
  await show();
  await loaded();
  expect(screen.getByRole('button', { name: 'Antananarivo' })).toBeSelected();
  expect(screen.getByText('14 h')).toBeTruthy();
  expect(screen.getByText('56 %')).toBeTruthy();
  expect(screen.getByText('Auj.')).toBeTruthy();
  expect(screen.getByText('Mercredi')).toBeTruthy();
  expect(screen.getByText('Soleil : 5 h 13 à 18 h 29')).toBeTruthy();
});

test('reads each day and each hour aloud as one sentence', async () => {
  await show();
  await loaded();
  for (const sentence of [
    'Aujourd’hui, éclaircies, risque de pluie 18 %, de 17 à 28 degrés',
    'Mercredi, éclaircies, risque de pluie 18 %, de 18 à 29 degrés',
    'Maintenant, ciel clair, 28 degrés, risque de pluie 0 %',
    '15 h, averses, 26 degrés, risque de pluie 56 %',
  ]) {
    expect(screen.getByLabelText(sentence)).toBeTruthy();
  }
});

test('credits the sources', async () => {
  await show();
  await loaded();
  for (const name of ['Open-Meteo', 'GeoNames', 'CC BY 4.0']) {
    expect(screen.getByRole('link', { name })).toBeTruthy();
  }
});

test('works offline with the weather of the last visit, and says when it is old', async () => {
  const first = await show();
  await loaded();
  await first.unmount();
  jest.mocked(Date.now).mockReturnValue(NOON + 2 * 3_600_000);
  jest.mocked(fetchWeather).mockRejectedValue(new Error('offline'));
  await show();
  expect(screen.getByText('Maint.')).toBeTruthy();
  expect(screen.getByText(/Mis à jour à 13 h 00/)).toBeTruthy();
});

test('says on which day the weather was updated, when that is not today', async () => {
  const first = await show();
  await loaded();
  await first.unmount();
  // 01:05 the next day at the place, but still 29 December in UTC.
  jest.mocked(Date.now).mockReturnValue(NOON + 12 * 3_600_000);
  jest.mocked(fetchWeather).mockRejectedValue(new Error('offline'));
  await show();
  expect(screen.getByText(/Mis à jour le mardi 29 décembre à 13 h 00\./)).toBeTruthy();
});

test('says so when no weather is known, and tries again', async () => {
  jest.mocked(fetchWeather).mockRejectedValueOnce(new Error('offline'));
  await show();
  await screen.findByText('Impossible de charger la météo. Vérifiez votre connexion.');
  await fireEvent.press(screen.getByText('Réessayer'));
  await loaded();
});

test('does not show weather that is over', async () => {
  const first = await show();
  await loaded();
  await first.unmount();
  jest.mocked(Date.now).mockReturnValue(NOON + 10 * 24 * 3_600_000);
  jest.mocked(fetchWeather).mockRejectedValue(new Error('offline'));
  await show();
  await screen.findByText('Impossible de charger la météo. Vérifiez votre connexion.');
  expect(screen.queryByText('Maint.')).toBeNull();
});

test('keeps the days ahead when the saved hours are over', async () => {
  const first = await show();
  await loaded();
  await first.unmount();
  // 14:05 on 31 December: the last saved hour is over, the last saved day is not.
  jest.mocked(Date.now).mockReturnValue(NOON + 49 * 3_600_000);
  jest.mocked(fetchWeather).mockRejectedValue(new Error('offline'));
  await show();
  await screen.findByText('Impossible de charger la météo. Vérifiez votre connexion.');
  expect(screen.getByText('Réessayer')).toBeTruthy();
  expect(screen.getByText('Auj.')).toBeTruthy();
  expect(screen.queryByText('Mercredi')).toBeNull();
  expect(screen.queryByText('Heure par heure')).toBeNull();
  expect(screen.getByText(/Mis à jour le mardi 29 décembre à 13 h 00\./)).toBeTruthy();
});

test('finds a place, adds it and removes it', async () => {
  await show();
  await loaded();
  await fireEvent.changeText(screen.getByLabelText('Chercher un lieu'), 'Paris');
  await fireEvent.press(await screen.findByText('Île-de-France, France'));
  await waitFor(() =>
    expect(fetchWeather).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'Paris' })),
  );
  expect(screen.getByRole('button', { name: 'Paris' })).toBeSelected();
  await fireEvent.press(screen.getByLabelText('Retirer Paris'));
  expect(screen.queryByRole('button', { name: 'Paris' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Antananarivo' })).toBeSelected();
});

test('waits for a pause in typing before searching', async () => {
  await show();
  await loaded();
  const field = screen.getByLabelText('Chercher un lieu');
  for (const text of ['P', 'Pa', 'Par', 'Pari', 'Paris']) await fireEvent.changeText(field, text);
  await screen.findByText('Île-de-France, France');
  expect(searchPlaces).toHaveBeenCalledTimes(1);
  expect(searchPlaces).toHaveBeenCalledWith('Paris', 'fr');
});

test('says when no place matches', async () => {
  jest.mocked(searchPlaces).mockResolvedValue([]);
  await show();
  await fireEvent.changeText(screen.getByLabelText('Chercher un lieu'), 'xqzw');
  await screen.findByText('Aucun lieu trouvé.');
});

test('uses the position only when asked, and explains a refusal', async () => {
  const ask = jest.mocked(Location.requestForegroundPermissionsAsync);
  ask.mockResolvedValue({ granted: false } as Location.LocationPermissionResponse);
  await show();
  await loaded();
  expect(ask).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText('Utiliser ma position'));
  await screen.findByText(
    'Autorisez la position dans les réglages du téléphone, ou cherchez un lieu.',
  );

  ask.mockResolvedValue({ granted: true } as Location.LocationPermissionResponse);
  jest.mocked(Location.getLastKnownPositionAsync).mockResolvedValue({
    coords: { latitude: -13.31, longitude: 48.26 },
  } as Location.LocationObject);
  await fireEvent.press(screen.getByLabelText('Utiliser ma position'));
  expect(await screen.findByRole('button', { name: 'Ma position' })).toBeSelected();
});

const granted = { granted: true } as Location.LocationPermissionResponse;
const nosyBe = { coords: { latitude: -13.31, longitude: 48.26 } } as Location.LocationObject;

async function pickParis() {
  await fireEvent.changeText(screen.getByLabelText('Chercher un lieu'), 'Paris');
  await fireEvent.press(await screen.findByText('Île-de-France, France'));
}

test('keeps a place added while the position is being found', async () => {
  jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue(granted);
  let found = (_: Location.LocationObject) => {};
  jest
    .mocked(Location.getLastKnownPositionAsync)
    .mockReturnValue(new Promise((resolve) => (found = resolve)));
  await show();
  await loaded();
  await fireEvent.press(screen.getByLabelText('Utiliser ma position'));
  await pickParis();
  await act(async () => found(nosyBe));
  expect(screen.getByRole('button', { name: 'Ma position' })).toBeSelected();
  expect(screen.getByRole('button', { name: 'Paris' })).toBeTruthy();
});

test('stops looking for a position after 20 seconds, and ignores one found later', async () => {
  jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue(granted);
  jest.mocked(Location.getLastKnownPositionAsync).mockResolvedValue(null);
  let found = (_: Location.LocationObject) => {};
  jest
    .mocked(Location.getCurrentPositionAsync)
    .mockReturnValue(new Promise((resolve) => (found = resolve)));
  await show();
  await loaded();
  jest.useFakeTimers({ doNotFake: ['Date'] });
  try {
    await fireEvent.press(screen.getByLabelText('Utiliser ma position'));
    await act(() => jest.advanceTimersByTimeAsync(19_000));
    expect(screen.getByLabelText('Utiliser ma position')).toBeDisabled();
    expect(screen.queryByText(/Position introuvable/)).toBeNull();

    await act(() => jest.advanceTimersByTimeAsync(1_000));
    expect(screen.getByText(/Position introuvable/)).toBeTruthy();
    expect(screen.getByLabelText('Utiliser ma position')).toBeEnabled();

    await act(async () => found(nosyBe));
    expect(screen.queryByRole('button', { name: 'Ma position' })).toBeNull();
  } finally {
    jest.useRealTimers();
  }
});

test('leaves all the time needed to turn on the position of the phone', async () => {
  jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue(granted);
  jest.mocked(Location.getLastKnownPositionAsync).mockResolvedValue(null);
  jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue(nosyBe);
  let accept = () => {};
  jest
    .mocked(Location.enableNetworkProviderAsync)
    .mockReturnValueOnce(new Promise((resolve) => (accept = resolve)));
  await show();
  await loaded();
  jest.useFakeTimers({ doNotFake: ['Date'] });
  try {
    await fireEvent.press(screen.getByLabelText('Utiliser ma position'));
    await act(() => jest.advanceTimersByTimeAsync(60_000));
    expect(screen.queryByText(/Position introuvable/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Ma position' })).toBeNull();

    await act(async () => accept());
    expect(screen.getByRole('button', { name: 'Ma position' })).toBeSelected();
    // Android would otherwise ask the same question a second time.
    expect(Location.getCurrentPositionAsync).toHaveBeenLastCalledWith(
      expect.objectContaining({ mayShowUserSettingsDialog: false }),
    );
  } finally {
    jest.useRealTimers();
  }
});

test('keeps nothing about a place removed before its weather arrives', async () => {
  await show();
  await loaded();
  let arrive = (_: typeof weather) => {};
  jest.mocked(fetchWeather).mockReturnValue(new Promise((resolve) => (arrive = resolve)));
  await pickParis();
  await fireEvent.press(screen.getByLabelText('Retirer Paris'));
  await act(async () => arrive(weather));
  expect(storage.get('weather.v1.48.85,2.35')).toBeNull();
});

test('forgets a refusal once a place is picked', async () => {
  const refused = { granted: false } as Location.LocationPermissionResponse;
  jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue(refused);
  await show();
  await loaded();
  await fireEvent.press(screen.getByLabelText('Utiliser ma position'));
  await screen.findByText(/Autorisez la position/);
  await pickParis();
  expect(screen.queryByText(/Autorisez la position/)).toBeNull();
});

test('shows the weather of the position even when a search was started', async () => {
  jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue(granted);
  jest.mocked(Location.getLastKnownPositionAsync).mockResolvedValue(nosyBe);
  await show();
  await loaded();
  await fireEvent.changeText(screen.getByLabelText('Chercher un lieu'), 'Par');
  await fireEvent.press(screen.getByLabelText('Utiliser ma position'));
  expect(await screen.findByRole('button', { name: 'Ma position' })).toBeSelected();
});

test('closes the keyboard once a place is picked', async () => {
  const dismiss = jest.spyOn(Keyboard, 'dismiss');
  await show();
  await loaded();
  await pickParis();
  expect(dismiss).toHaveBeenCalled();
});

test('offers to try again when the forecast received is already over', async () => {
  jest.mocked(fetchWeather).mockResolvedValue({ ...weather, hourly: [] });
  jest.mocked(Date.now).mockReturnValue(NOON + 2 * 3_600_000);
  await show();
  await screen.findByText('Réessayer');
});

test('removing a place also removes its saved alerts', async () => {
  await show();
  await loaded();
  await pickParis();
  storage.set('alerts.v1.48.85,2.35', 'saved');
  await fireEvent.press(await screen.findByLabelText('Retirer Paris'));
  expect(storage.get('alerts.v1.48.85,2.35')).toBeNull();
});
