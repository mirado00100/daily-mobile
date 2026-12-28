import { fetchAlerts } from '../alerts-api';
import { noAlerts, notCovered, rainfall } from './sample';

const here = { latitude: -18.912345, longitude: 47.543219 };
const respond = (body: unknown) =>
  jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue({ ok: true, status: 200, json: async () => body } as Response);

afterEach(() => jest.restoreAllMocks());

test('the exact position never leaves the phone', async () => {
  const fetch = respond(noAlerts);
  await fetchAlerts(here);
  const url = new URL(String(fetch.mock.calls[0]?.[0]));
  expect(url.pathname).toBe('/v1/weather/alerts');
  expect(url.search).toBe('?latitude=-18.91&longitude=47.54');
});

test('reads alerts, and a place that is not covered', async () => {
  respond({ ...noAlerts, alerts: [rainfall] });
  await expect(fetchAlerts(here)).resolves.toEqual({ ...noAlerts, alerts: [rainfall] });
  respond({ covered: false, alerts: null, source: null, retrievedAt: null });
  await expect(fetchAlerts(here)).resolves.toEqual(notCovered);
});

test.each([
  ['no list', { ...noAlerts, alerts: null }],
  ['no coverage', { ...noAlerts, covered: undefined }],
  ['no time of check', { ...noAlerts, retrievedAt: null }],
  // Leaving one alert out could make someone think they are safe.
  ['an alert without an event', { ...noAlerts, alerts: [rainfall, { ...rainfall, event: null }] }],
  ['an alert with a broken end', { ...noAlerts, alerts: [{ ...rainfall, expires: 'soon' }] }],
])('an answer with %s is refused', async (_, body) => {
  respond(body);
  await expect(fetchAlerts(here)).rejects.toThrow('unexpected');
});

test('a new severity does not hide the alert, and only web pages are linked', async () => {
  const strange = { ...rainfall, severity: 'colossal', url: 'intent://pay' };
  respond({ ...noAlerts, alerts: [strange] });
  expect((await fetchAlerts(here)).alerts).toEqual([
    { ...rainfall, severity: 'unknown', url: null },
  ]);
});
