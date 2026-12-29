import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';

import { NOON, weather } from '@/features/weather/__tests__/sample';
import { ANTANANARIVO } from '@/features/weather/places';
import { PlacesProvider } from '@/features/weather/places-provider';
import { fetchWeather } from '@/features/weather/weather-api';
import { storage } from '@/storage/storage';

import { fetchAlerts, type Alert } from '../alerts-api';
import { AlertsScreen } from '../alerts-screen';
import { alertsKey } from '../use-alerts';
import { noAlerts, notCovered, rainfall } from './sample';

jest.mock('@/features/weather/weather-api', () => ({
  ...jest.requireActual('@/features/weather/weather-api'),
  fetchWeather: jest.fn(),
}));
jest.mock('../alerts-api', () => ({
  ...jest.requireActual('../alerts-api'),
  fetchAlerts: jest.fn(),
}));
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

const onBack = jest.fn();
const onChoosePlace = jest.fn();
const newClient = () => new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
const show = (client = newClient()) =>
  render(
    <QueryClientProvider client={client}>
      <PlacesProvider>
        <AlertsScreen onBack={onBack} onChoosePlace={onChoosePlace} />
      </PlacesProvider>
    </QueryClientProvider>,
  );

beforeEach(() => {
  jest.spyOn(Date, 'now').mockReturnValue(NOON);
  (storage as unknown as { clear(): void }).clear();
  jest.mocked(fetchWeather).mockReset().mockResolvedValue(weather);
  jest.mocked(fetchAlerts).mockReset().mockResolvedValue(noAlerts);
});

test('shows an alert in the words of its issuer, with its times at the place', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
  jest.mocked(fetchAlerts).mockResolvedValue({ ...noAlerts, alerts: [rainfall] });
  await show();
  expect(await screen.findByRole('header', { name: 'Heavy Rainfall' })).toBeTruthy();
  expect(screen.getByText('Analamanga')).toBeTruthy();
  expect(
    await screen.findByText('Du mardi 29 décembre, 15 h 00 au mercredi 30 décembre, 6 h 00'),
  ).toBeTruthy();
  expect(screen.getByText('Alerte sévère de Météo Madagascar')).toBeTruthy();
  expect(screen.getByText(rainfall.instruction!)).toBeTruthy();
  expect(screen.getByText(/publié en anglais et non traduit/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Ouvrir l’alerte officielle' }));
  expect(openURL).toHaveBeenCalledWith(rainfall.url);
});

test('shows every alert', async () => {
  const wind = { ...rainfall, id: 'wind', event: 'Strong Wind', severity: 'minor' as const };
  jest.mocked(fetchAlerts).mockResolvedValue({ ...noAlerts, alerts: [wind, rainfall] });
  await show();
  await screen.findByRole('header', { name: 'Heavy Rainfall' });
  expect(screen.getByRole('header', { name: 'Strong Wind' })).toBeTruthy();
});

test('versions of an alert that share an id are each shown once, and leave when they end', async () => {
  const version = (id: string, language: string, event: string) => ({
    ...rainfall,
    id,
    language,
    event,
  });
  const rain = [version('rain', 'fr', 'Pluie'), version('rain', 'en', 'Rain')];
  const wind = [version('wind', 'fr', 'Vent'), version('wind', 'en', 'Wind')];
  jest.mocked(fetchAlerts).mockResolvedValue({ ...noAlerts, alerts: [...rain, ...wind] });
  const client = newClient();
  const update = (alerts: Alert[]) =>
    act(async () => {
      client.setQueryData([alertsKey(ANTANANARIVO)], { ...noAlerts, alerts });
      // The screen hears about it a moment later.
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  const shown = () =>
    screen
      .getAllByRole('header')
      .map((header) => header.props.children)
      .filter((title) => title !== 'Que faire');
  await show(client);
  await screen.findByRole('header', { name: 'Vent' });
  expect(shown()).toEqual(['Pluie', 'Rain', 'Vent', 'Wind']);

  await update([...wind, ...rain]);
  expect(shown()).toEqual(['Vent', 'Wind', 'Pluie', 'Rain']);

  await update(rain);
  expect(shown()).toEqual(['Pluie', 'Rain']);
});

test('says when no alert was found, and by whom', async () => {
  await show();
  await screen.findByText('Aucune alerte à Antananarivo');
  await screen.findByText('Vérifié à 13 h 00 auprès de Météo Madagascar.');
  await fireEvent.press(screen.getByRole('button', { name: 'Vérifier à nouveau' }));
  expect(fetchAlerts).toHaveBeenCalledTimes(2);
});

test('a failed check is never shown as no alert', async () => {
  jest.mocked(fetchAlerts).mockRejectedValue(new Error('503'));
  await show();
  await screen.findByText('Impossible de vérifier les alertes');
  expect(screen.queryByText(/Aucune alerte/)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
  expect(fetchAlerts).toHaveBeenCalledTimes(2);
});

test('a place outside Madagascar is not shown as safe', async () => {
  jest.mocked(fetchAlerts).mockResolvedValue(notCovered);
  await show();
  await screen.findByText('Pas d’alertes disponibles pour Antananarivo');
  expect(screen.getByText(/Cela ne veut pas dire qu’il n’y a aucun danger/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Choisir un autre lieu' }));
  expect(onChoosePlace).toHaveBeenCalled();
});

test('goes back', async () => {
  await show();
  await fireEvent.press(screen.getByRole('button', { name: 'Aujourd’hui' }));
  expect(onBack).toHaveBeenCalled();
});

test('the warning and its button stay while the app tries again', async () => {
  jest.mocked(fetchAlerts).mockRejectedValue(new Error('503'));
  await show();
  await screen.findByText('Impossible de vérifier les alertes');
  jest.mocked(fetchAlerts).mockReturnValue(new Promise(() => {}));
  await fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Réessayer' })).toBeDisabled());
  expect(screen.getByText('Impossible de vérifier les alertes')).toBeTruthy();
});

test('every alert opens its own page', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
  const wind = {
    ...rainfall,
    id: 'wind',
    severity: 'minor' as const,
    url: 'https://example.org/wind',
  };
  jest.mocked(fetchAlerts).mockResolvedValue({ ...noAlerts, alerts: [wind, rainfall] });
  await show();
  const buttons = await screen.findAllByRole('button', { name: 'Ouvrir l’alerte officielle' });
  expect(buttons).toHaveLength(2);
  await fireEvent.press(buttons[1]!);
  expect(openURL).toHaveBeenLastCalledWith(wind.url);
});

test('without a forecast, the times are those written in the alert', async () => {
  jest.mocked(fetchWeather).mockRejectedValue(new Error('offline'));
  jest.mocked(fetchAlerts).mockResolvedValue({ ...noAlerts, alerts: [rainfall] });
  await show();
  expect(
    await screen.findByText('Du mardi 29 décembre, 15 h 00 au mercredi 30 décembre, 6 h 00'),
  ).toBeTruthy();
});

test.each([
  ['fr-FR', 'Texte officiel.'],
  ['mg', 'Texte officiel, publié en malgache et non traduit.'],
])('an alert in %s says so in words', async (language, note) => {
  jest.mocked(fetchAlerts).mockResolvedValue({ ...noAlerts, alerts: [{ ...rainfall, language }] });
  await show();
  expect(await screen.findByText(note)).toBeTruthy();
});
