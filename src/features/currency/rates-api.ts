import type { EuroRates } from './convert';
import { CURRENCIES, isCurrency } from './currencies';

const URL = `https://daily-api.mushinry.com/v1/currency/rates?base=EUR&quotes=${CURRENCIES.filter((currency) => currency !== 'EUR').join(',')}`;
const TIMEOUT_MS = 10_000;

export type Rates = {
  euroRates: EuroRates;
  /** Oldest day on which one of the rates was published, as YYYY-MM-DD. */
  date: string;
  source: { name: string; url: string };
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isRate = (value: unknown): value is { quote: string; rate: number; date: string } =>
  isObject(value) &&
  typeof value.quote === 'string' &&
  typeof value.rate === 'number' &&
  value.rate > 0 &&
  typeof value.date === 'string';

function read(body: unknown): Rates | null {
  if (!isObject(body) || body.base !== 'EUR' || !isObject(body.source)) return null;
  const { rates, source } = body;
  if (!Array.isArray(rates) || rates.length === 0 || !rates.every(isRate)) return null;
  if (typeof source.name !== 'string' || typeof source.url !== 'string') return null;

  const euroRates: EuroRates = {};
  for (const { quote, rate } of rates) {
    if (isCurrency(quote)) euroRates[quote] = rate;
  }
  return {
    euroRates,
    date: rates.map((rate) => rate.date).reduce((oldest, date) => (date < oldest ? date : oldest)),
    source: { name: source.name, url: source.url },
  };
}

/** Gets every currency at once, so that any pair can then be converted without the network. */
export async function fetchRates(): Promise<Rates> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(URL, { signal: abort.signal });
    if (!response.ok) throw new Error(`The rates request failed with status ${response.status}`);
    const rates = read(await response.json());
    if (!rates) throw new Error('The rates answer has an unexpected shape');
    return rates;
  } finally {
    clearTimeout(timer);
  }
}
