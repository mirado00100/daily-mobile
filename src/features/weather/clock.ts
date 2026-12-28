import type { Language } from '@/i18n';

export type LocalTime = { date: string; hour: number; minute: number };

// Creating a formatter is slow, so there is one for each time zone. Null when the phone lacks the zone.
const formatters = new Map<string, Intl.DateTimeFormat | null>();

function formatterFor(timeZone: string): Intl.DateTimeFormat | null {
  let formatter = formatters.get(timeZone);
  if (formatter === undefined) {
    try {
      formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      });
    } catch {
      formatter = null;
    }
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

/** Moves a time by the offset written in another one, such as +03:00. */
function withWrittenOffset(time: string, source: string): LocalTime {
  const [, sign, hours, minutes] = /([+-])(\d\d):(\d\d)$/.exec(source) ?? [];
  const offset = (Number(hours ?? 0) * 60 + Number(minutes ?? 0)) * (sign === '-' ? -1 : 1);
  const local = new Date(Date.parse(time) + offset * 60_000);
  return {
    date: local.toISOString().slice(0, 10),
    hour: local.getUTCHours(),
    minute: local.getUTCMinutes(),
  };
}

/**
 * The date and hour at a place. The API writes one offset for the whole forecast, which is wrong after a
 * clock change, so the time zone is used first. `offsetSource` is a time of the forecast, whose offset is
 * used when the phone doesn't know the zone.
 */
export function inZone(time: string, timeZone: string, offsetSource = time): LocalTime {
  const written = formatterFor(timeZone)?.format(new Date(time)).match(/\d+/g);
  const [day, month, year, hour, minute] = written ?? [];
  return year && hour && minute
    ? { date: `${year}-${month}-${day}`, hour: Number(hour), minute: Number(minute) }
    : withWrittenOffset(time, offsetSource);
}

const twoDigits = (value: number) => String(value).padStart(2, '0');

export const hourText = (hour: number, language: Language): string =>
  language === 'fr' ? `${hour} h` : `${twoDigits(hour)}:00`;

export const timeText = (
  { hour, minute }: Pick<LocalTime, 'hour' | 'minute'>,
  language: Language,
): string =>
  language === 'fr' ? `${hour} h ${twoDigits(minute)}` : `${twoDigits(hour)}:${twoDigits(minute)}`;

const WEEKDAYS: Record<Language, string[]> = {
  fr: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

export const weekday = (date: string, language: Language): string =>
  WEEKDAYS[language][new Date(`${date}T00:00:00Z`).getUTCDay()] ?? date;
