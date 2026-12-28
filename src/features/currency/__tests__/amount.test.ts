import { formatAmount, parseAmount } from '../amount';

describe('parseAmount', () => {
  test.each([
    ['100', 100],
    ['1250,5', 1250.5],
    ['1250.5', 1250.5],
    ['1 250,5', 1250.5],
    ['1\u202f250,5', 1250.5],
    ['1,250.50', 1250.5],
    ['1.250,50', 1250.5],
    ['1.250.000', 1250000],
    ['1.250', 1250],
    ['50.000', 50000],
    ['50,000', 50000],
    ['1.250.000,5', 1250000.5],
    ['0,125', 0.125],
    ['1250,125', 1250.125],
    [',5', 0.5],
    ['12,', 12],
  ])('reads %p as %p', (text, expected) => {
    expect(parseAmount(text)).toBe(expected);
  });

  test.each(['', ' ', ',', 'abc', '-5', '1e5', '12a', '12,5,', '12,,5', '1.2.5', '1,250,50'])(
    'does not read %p as an amount',
    (text) => {
      expect(parseAmount(text)).toBeNull();
    },
  );
});

describe('formatAmount', () => {
  const plain = (text: string) => text.replace(/[\u202f\u00a0]/g, ' ');

  test('follows the language', () => {
    expect(plain(formatAmount(494462, 'fr'))).toBe('494 462,00');
    expect(formatAmount(494462, 'en')).toBe('494,462.00');
  });

  test('never shows a small amount as zero', () => {
    expect(formatAmount(0.000202, 'fr')).toBe('0,0002');
  });

  test('shows zero as zero', () => {
    expect(formatAmount(0, 'fr')).toBe('0,00');
  });
});
