import type { Language } from '@/i18n';

const LOCALES: Record<Language, string> = { fr: 'fr-FR', en: 'en-GB' };

// Creating a formatter is slow, so each one is created once.
const formatters = new Map<string, Intl.NumberFormat>();

function formatter(language: Language, small: boolean): Intl.NumberFormat {
  const key = `${language}-${small}`;
  let found = formatters.get(key);
  if (!found) {
    found = new Intl.NumberFormat(
      LOCALES[language],
      small
        ? { maximumSignificantDigits: 2 }
        : { minimumFractionDigits: 2, maximumFractionDigits: 2 },
    );
    formatters.set(key, found);
  }
  return found;
}

/** Two decimals, or two significant digits when that would show a small amount as zero. */
export function formatAmount(value: number, language: Language): string {
  return formatter(language, value > 0 && value < 0.01).format(value);
}

const DECIMAL = /^(?=.*\d)\d*[.,]?\d*$/;
// 50.000 or 1,250,000, then possibly the other separator and decimals.
const GROUPED = /^([1-9]\d{0,2}(?:([.,])\d{3})(?:\2\d{3})*)(?:(?!\2)[.,](\d*))?$/;

/**
 * Reads what a person types, with a comma or a point for decimals. Null when it is not an amount.
 * One separator before exactly three digits groups them: 50.000 is fifty thousand.
 */
export function parseAmount(text: string): number | null {
  const compact = text.replace(/\s/g, '');

  const grouped = GROUPED.exec(compact);
  if (grouped) return Number(`${grouped[1]?.replace(/[.,]/g, '')}.${grouped[3] || '0'}`);

  return DECIMAL.test(compact) ? Number(compact.replace(',', '.')) : null;
}
