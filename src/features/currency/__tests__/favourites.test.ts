import { listFor, toggle } from '../favourites';

describe('favourites', () => {
  test('leaves out the two currencies being converted', () => {
    expect(listFor(['USD', 'EUR', 'GBP'], 'EUR', 'MGA')).toEqual(['USD', 'GBP']);
  });

  test('adds a currency at the end and removes it again', () => {
    expect(toggle(['USD'], 'GBP')).toEqual(['USD', 'GBP']);
    expect(toggle(['USD', 'GBP'], 'USD')).toEqual(['GBP']);
  });
});
