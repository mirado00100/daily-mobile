import { LOCALES, type Language } from '.';

const STYLES = {
  weekday: { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' },
  year: { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

const WEEKDAYS: Record<Language, string[]> = {
  fr: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

// Creating a formatter is slow, so each one is created once.
const formatters = new Map<string, Intl.DateTimeFormat>();

const startOf = (day: string) => new Date(`${day}T00:00:00Z`);

function write(day: string, language: Language, style: keyof typeof STYLES): string {
  const key = `${language}-${style}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(LOCALES[language], STYLES[style]);
    formatters.set(key, formatter);
  }
  return formatter.format(startOf(day));
}

/** Writes a YYYY-MM-DD day with its weekday, such as "mardi 29 décembre". */
export const formatWeekday = (day: string, language: Language): string =>
  write(day, language, 'weekday');

/** Writes a YYYY-MM-DD day in words, whatever the phone's time zone. */
export const formatDay = (day: string, language: Language): string => write(day, language, 'year');

/** The weekday alone, with a capital letter. */
export const weekday = (date: string, language: Language): string =>
  WEEKDAYS[language][startOf(date).getUTCDay()] ?? date;
