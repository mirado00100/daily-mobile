const items = new Map<string, string>();

/** Used by tests that call `jest.mock('@/storage/storage')`. */
export const storage = {
  get: (key: string): string | null => items.get(key) ?? null,
  set: (key: string, value: string): void => void items.set(key, value),
  remove: (key: string): void => void items.delete(key),
  clear: (): void => items.clear(),
};
