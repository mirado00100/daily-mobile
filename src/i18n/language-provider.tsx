import { createContext, use, useState, type ReactNode } from 'react';

import { loadSaved, save } from '@/storage/saved';

import { isLanguage, LanguageContext, type Language } from '.';

const KEY = 'settings.language.v1';

const ChangeContext = createContext<(language: Language) => void>(() => {});

/** Shares the chosen language with every screen, and remembers it. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(
    () => loadSaved(KEY, (value) => (isLanguage(value) ? value : null)) ?? 'fr',
  );

  const change = (next: Language) => {
    setLanguage(next);
    save(KEY, next);
  };

  return (
    <LanguageContext value={language}>
      <ChangeContext value={change}>{children}</ChangeContext>
    </LanguageContext>
  );
}

export const useChangeLanguage = () => use(ChangeContext);
