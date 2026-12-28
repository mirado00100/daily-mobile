/** The currencies offered by the app. Their names are in `src/i18n`. */
export const CURRENCIES = [
  'MGA',
  'EUR',
  'USD',
  'GBP',
  'CHF',
  'CNY',
  'MUR',
  'ZAR',
  'CAD',
  'AUD',
  'JPY',
  'INR',
  'KES',
  'TZS',
  'SCR',
  'KMF',
  'XOF',
  'XAF',
  'MAD',
  'AED',
  'SAR',
  'THB',
  'SGD',
  'HKD',
  'KRW',
  'TRY',
  'BRL',
  'SEK',
  'NOK',
  'DKK',
  'PLN',
] as const;

export type Currency = (typeof CURRENCIES)[number];

export const isCurrency = (value: unknown): value is Currency =>
  (CURRENCIES as readonly unknown[]).includes(value);

/** What is written after an amount. */
export const unitOf = (currency: Currency): string => (currency === 'MGA' ? 'Ar' : currency);
