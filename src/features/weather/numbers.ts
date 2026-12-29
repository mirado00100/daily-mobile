import type { Language } from '@/i18n';

const UNKNOWN = '–';

export const degreesText = (value: number | null): string =>
  value === null ? UNKNOWN : `${Math.round(value)}°`;

/** In French, a space that can't break keeps the sign next to its number. */
export const chanceText = (value: number | null, language: Language): string =>
  value === null ? UNKNOWN : `${Math.round(value)}${language === 'fr' ? '\u00a0' : ''}%`;
