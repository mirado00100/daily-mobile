import { createContext, use, useState, type ReactNode } from 'react';

import { loadSaved, save } from '@/storage/saved';

import { isCurrency, type Currency } from './currencies';

const KEY = 'currency.preferences.v1';

export type Preferences = { from: Currency; to: Currency; favourites: Currency[] };

const DEFAULTS: Preferences = {
  from: 'EUR',
  to: 'MGA',
  favourites: ['MGA', 'EUR', 'USD', 'GBP', 'CNY', 'MUR', 'ZAR', 'CHF'],
};

function read(value: unknown): Preferences | null {
  const { from, to, favourites } = value as Partial<Preferences>;
  return isCurrency(from) && isCurrency(to) && Array.isArray(favourites)
    ? { from, to, favourites: favourites.filter(isCurrency) }
    : null;
}

type PreferencesStore = Preferences & { change: (changes: Partial<Preferences>) => void };

const PreferencesContext = createContext<PreferencesStore | null>(null);

/** Shares the chosen currencies between the screens, and remembers them. */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(() => loadSaved(KEY, read) ?? DEFAULTS);

  const change = (changes: Partial<Preferences>) => {
    const next = { ...preferences, ...changes };
    setPreferences(next);
    save(KEY, next);
  };

  return <PreferencesContext value={{ ...preferences, change }}>{children}</PreferencesContext>;
}

export function usePreferences(): PreferencesStore {
  const store = use(PreferencesContext);
  if (!store) throw new Error('usePreferences needs a PreferencesProvider');
  return store;
}
