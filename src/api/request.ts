const BASE_URL = 'https://daily-api.mushinry.com/v1';
const TIMEOUT_MS = 10_000;

export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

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
