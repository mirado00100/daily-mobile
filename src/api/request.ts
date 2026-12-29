const BASE_URL = 'https://daily-api.mushinry.com/v1';
const TIMEOUT_MS = 10_000;

export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** A real day, as YYYY-MM-DD. */
export function isDay(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const day = new Date(`${value}T00:00:00Z`);
  // Some engines move 30 February to March instead of refusing it.
  return !Number.isNaN(day.getTime()) && day.toISOString().slice(0, 10) === value;
}

export const isTime = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value));

/** Only web pages may be opened as links. */
export const isWebPage = (value: unknown): value is string =>
  typeof value === 'string' && /^https?:\/\//i.test(value);

export type Source = { name: string; url: string };

export const readSource = (value: unknown): Source | null =>
  isObject(value) && typeof value.name === 'string' && isWebPage(value.url)
    ? { name: value.name, url: value.url }
    : null;

/** Null when one of the items can't be read. */
export function readAll<T>(values: unknown, read: (value: unknown) => T | null): T[] | null {
  if (!Array.isArray(values)) return null;
  const items = values.map(read).filter((item) => item !== null);
  return items.length === values.length ? items : null;
}

/** Asks the Daily API. `read` checks the answer, and returns null when its shape is unexpected. */
export async function request<T>(path: string, read: (body: unknown) => T | null): Promise<T> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${BASE_URL}${path}`, { signal: abort.signal });
    if (!response.ok) throw new Error(`The request failed with status ${response.status}`);
    const answer = read(await response.json());
    if (answer === null) throw new Error('The answer has an unexpected shape');
    return answer;
  } finally {
    clearTimeout(timer);
  }
}
