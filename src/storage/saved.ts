import { storage } from './storage';

/** Reads a saved value. `read` checks its shape, because an older version may have written it. */
export function loadSaved<T>(key: string, read: (value: unknown) => T | null): T | null {
  try {
    const text = storage.get(key);
    return text === null ? null : read(JSON.parse(text));
  } catch {
    return null;
  }
}

/** The app works without saving, so a full or broken storage is not an error for the person. */
export function save(key: string, value: unknown): void {
  try {
    storage.set(key, JSON.stringify(value));
  } catch (error) {
    console.warn('A value could not be saved', error);
  }
}

export function forget(key: string): void {
  try {
    storage.remove(key);
  } catch (error) {
    console.warn('A value could not be removed', error);
  }
}
