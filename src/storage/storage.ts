import Storage from 'expo-sqlite/kv-store';

/** Small values kept on the phone. Reading is immediate, so saved data is on the first frame. */
export const storage = {
  get: (key: string): string | null => Storage.getItemSync(key),
  set: (key: string, value: string): void => Storage.setItemSync(key, value),
  remove: (key: string): void => void Storage.removeItemSync(key),
};
