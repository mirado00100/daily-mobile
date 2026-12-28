import type { Preferences } from '../preferences';
import { referenceRates } from '../reference-rates';

const euroRates = { MGA: 5000, USD: 1.25, GBP: 0.8 };
const preferences: Preferences = {
  from: 'EUR',
  to: 'MGA',
  favourites: ['MGA', 'EUR', 'USD', 'GBP'],
};

test('gives the value of one euro and of the next favourite', () => {
  const expected = [
    { of: 'EUR', in: 'MGA', value: 5000 },
    { of: 'USD', in: 'MGA', value: 4000 },
  ];
  expect(referenceRates(preferences, euroRates)).toEqual(expected);
  // One ariary is worth almost nothing: the same rates are shown after a swap.
  expect(referenceRates({ ...preferences, from: 'MGA', to: 'EUR' }, euroRates)).toEqual(expected);
});

test('leaves out a currency without a rate', () => {
  expect(referenceRates({ ...preferences, favourites: ['CHF', 'GBP'] }, euroRates)).toEqual([
    { of: 'EUR', in: 'MGA', value: 5000 },
    { of: 'GBP', in: 'MGA', value: 6250 },
  ]);
});

test('gives nothing for the same currency twice without favourites', () => {
  expect(referenceRates({ from: 'EUR', to: 'EUR', favourites: [] }, euroRates)).toEqual([]);
});

test('leaves out favourites too weak to be read', () => {
  expect(referenceRates({ ...preferences, to: 'USD' }, euroRates)).toEqual([
    { of: 'EUR', in: 'USD', value: 1.25 },
    { of: 'GBP', in: 'USD', value: 1.5625 },
  ]);
});
