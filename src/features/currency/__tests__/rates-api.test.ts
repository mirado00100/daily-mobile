import { fetchRates } from '../rates-api';

const answer = {
  base: 'EUR',
  rates: [
    { quote: 'MGA', rate: 4944.62, date: '2026-12-28' },
    { quote: 'USD', rate: 1.0692, date: '2026-12-25' },
  ],
  source: { name: 'Frankfurter', url: 'https://frankfurter.dev' },
  retrievedAt: '2026-12-28T16:43:07+00:00',
  stale: false,
};

const respond = (body: unknown, status = 200) =>
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: status < 400,
    status,
    json: async () => body,
  } as Response);

afterEach(() => jest.restoreAllMocks());

describe('fetchRates', () => {
  test('asks for all currencies in one request', async () => {
    const fetch = respond(answer);
    await fetchRates();
    expect(fetch).toHaveBeenCalledTimes(1);
    const url = String(fetch.mock.calls[0]?.[0]);
    expect(url).toMatch(
      /^https:\/\/daily-api\.mushinry\.com\/v1\/currency\/rates\?base=EUR&quotes=/,
    );
    expect(url).toContain('MGA');
    expect(url).toContain('USD');
  });

  test('returns the rates with their oldest publication day', async () => {
    respond(answer);
    await expect(fetchRates()).resolves.toEqual({
      euroRates: { MGA: 4944.62, USD: 1.0692 },
      date: '2026-12-25',
      source: { name: 'Frankfurter', url: 'https://frankfurter.dev' },
    });
  });

  test('fails on an error status', async () => {
    respond('Too many requests', 429);
    await expect(fetchRates()).rejects.toThrow('429');
  });

  test.each([
    ['no rates', { ...answer, rates: [] }],
    ['a rate of zero', { ...answer, rates: [{ quote: 'MGA', rate: 0, date: '2026-12-28' }] }],
    ['another base', { ...answer, base: 'USD' }],
    ['no source', { ...answer, source: undefined }],
    ['a date in words', { ...answer, rates: [{ quote: 'MGA', rate: 5000, date: 'today' }] }],
    [
      'a day that does not exist',
      { ...answer, rates: [{ ...answer.rates[0], date: '2026-02-30' }] },
    ],
    ['a link that is not a web page', { ...answer, source: { name: 'X', url: 'intent://pay' } }],
    ['another shape', 'hello'],
  ])('refuses an answer with %s', async (_, body) => {
    respond(body);
    await expect(fetchRates()).rejects.toThrow('unexpected');
  });
});
