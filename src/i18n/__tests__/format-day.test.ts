import { weekday } from '../format-day';

test('weekdays follow the language', () => {
  expect(weekday('2026-12-30', 'fr')).toBe('Mercredi');
  expect(weekday('2026-12-30', 'en')).toBe('Wednesday');
});
