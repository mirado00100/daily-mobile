import type { Currency } from './currencies';

export const listFor = (favourites: Currency[], from: Currency, to: Currency): Currency[] =>
  favourites.filter((currency) => currency !== from && currency !== to);

export const toggle = (favourites: Currency[], currency: Currency): Currency[] =>
  favourites.includes(currency)
    ? favourites.filter((other) => other !== currency)
    : [...favourites, currency];
