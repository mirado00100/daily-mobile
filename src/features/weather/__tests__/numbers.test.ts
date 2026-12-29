import { chanceText, degreesText } from '../numbers';

test.each([
  [27.5, '28°'],
  [27.4, '27°'],
  [0, '0°'],
  // Never "-0°".
  [-0.4, '0°'],
  [-0.6, '-1°'],
  [null, '–'],
])('%p degrees is written %p', (value, expected) => {
  expect(degreesText(value)).toBe(expected);
});

test('a chance follows the language', () => {
  // In French, the space keeps the number and its sign on one line.
  expect(chanceText(55.6, 'fr')).toBe('56\u00a0%');
  expect(chanceText(55.6, 'en')).toBe('56%');
});

test('a chance of zero is known, and an unknown one is not zero', () => {
  expect(chanceText(0, 'en')).toBe('0%');
  expect(chanceText(null, 'en')).toBe('–');
});
