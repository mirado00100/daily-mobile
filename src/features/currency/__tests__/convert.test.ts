import { convert } from '../convert';

const euroRates = { MGA: 4944.62, USD: 1.0692 };

describe('convert', () => {
  test('converts from the euro', () => {
    expect(convert(100, 'EUR', 'MGA', euroRates)).toBeCloseTo(494462);
  });

  test('converts to the euro', () => {
    expect(convert(494462, 'MGA', 'EUR', euroRates)).toBeCloseTo(100);
  });

  test('converts a pair without the euro', () => {
    expect(convert(1, 'USD', 'MGA', euroRates)).toBeCloseTo(4624.6, 1);
  });

  test('keeps the amount for the same currency', () => {
    expect(convert(12.3, 'USD', 'USD', euroRates)).toBeCloseTo(12.3);
  });

  test('has no answer when a rate is missing', () => {
    expect(convert(1, 'EUR', 'CHF', euroRates)).toBeNull();
  });
});
