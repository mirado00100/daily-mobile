import { fetchWeather, searchPlaces } from '../weather-api';
import { weather } from './sample';

const respond = (body: unknown, status = 200) =>
  jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue({ ok: status < 400, status, json: async () => body } as Response);
const urlOf = (fetch: ReturnType<typeof respond>) => new URL(String(fetch.mock.calls[0]?.[0]));

afterEach(() => jest.restoreAllMocks());

test('the exact position never leaves the phone', async () => {
  const fetch = respond(weather);
  await fetchWeather({ latitude: -18.149217, longitude: 49.402341 });
  const url = urlOf(fetch);
  expect(url.pathname).toBe('/v1/weather');
  expect(url.search).toBe('?latitude=-18.15&longitude=49.40');
});

test('a new kind of condition does not break the app', async () => {
  respond({ ...weather, current: { ...weather.current, condition: 'sandstorm' } });
  expect((await fetchWeather({ latitude: 0, longitude: 0 })).current.condition).toBe('unknown');
});

test.each([
  ['no hours', { ...weather, hourly: undefined }],
  ['no time zone', { ...weather, timeZone: 3 }],
  ['a day without a date', { ...weather, daily: [{}] }],
])('an answer with %s is refused', async (_, body) => {
  respond(body);
  await expect(fetchWeather({ latitude: 0, longitude: 0 })).rejects.toThrow('unexpected');
});

test('places are searched in the language of the app', async () => {
  const place = {
    name: 'Paris',
    region: 'Texas',
    country: 'États-Unis',
    latitude: 1,
    longitude: 2,
  };
  const fetch = respond({ places: [{ ...place, timeZone: null }] });
  await expect(searchPlaces('Paris & co', 'fr')).resolves.toEqual([place]);
  expect(urlOf(fetch).searchParams.get('name')).toBe('Paris & co');
  expect(urlOf(fetch).searchParams.get('language')).toBe('fr');
});
