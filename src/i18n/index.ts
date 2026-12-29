import { createContext, use } from 'react';

import { en } from './en';
import { fr, type Strings } from './fr';

export type Language = 'fr' | 'en';

export const LOCALES: Record<Language, string> = { fr: 'fr-FR', en: 'en-GB' };

const STRINGS: Record<Language, Strings> = { fr, en };

export const LanguageContext = createContext<Language>('fr');

export function useStrings(): { language: Language; strings: Strings } {
  const language = use(LanguageContext);
  return { language, strings: STRINGS[language] };
}

export const isLanguage = (value: unknown): value is Language => value === 'fr' || value === 'en';
