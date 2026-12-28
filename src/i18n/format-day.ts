import type { Language } from '.';

const LOCALES: Record<Language, string> = { fr: 'fr-FR', en: 'en-GB' };

/** Writes a YYYY-MM-DD day with its weekday, such as "mardi 29 décembre". */
export const formatWeekday = (day: string, language: Language): string =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString(LOCALES[language], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });

/** Writes a YYYY-MM-DD day in words, whatever the phone's time zone. */
export const formatDay = (day: string, language: Language): string =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString(LOCALES[language], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
