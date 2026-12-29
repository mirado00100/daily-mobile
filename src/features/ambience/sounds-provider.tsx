import { createContext, use, useState, type ReactNode } from 'react';

import { loadSaved, save } from '@/storage/saved';

const KEY = 'settings.sounds.v1';

type SoundsChoice = { on: boolean; change: (on: boolean) => void };

const SoundsContext = createContext<SoundsChoice | null>(null);

/** Shares whether the background sounds are on, and remembers it. */
export function SoundsProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(
    () => loadSaved(KEY, (value) => (typeof value === 'boolean' ? value : null)) ?? true,
  );

  const change = (next: boolean) => {
    setOn(next);
    save(KEY, next);
  };

  return <SoundsContext value={{ on, change }}>{children}</SoundsContext>;
}

export function useSounds(): SoundsChoice {
  const choice = use(SoundsContext);
  if (!choice) throw new Error('useSounds needs a SoundsProvider');
  return choice;
}
