import { inZone, timeText, weekday } from '../clock';

describe('inZone', () => {
  test('gives the hour and the day at the place', () => {
    expect(inZone('2026-12-29T22:30:00Z', 'Indian/Antananarivo')).toEqual({
      date: '2026-12-30',
      hour: 1,
      minute: 30,
    });
  });

  test('is right after a clock change, whatever the offset written in the time', () => {
    // Paris moves from +01:00 to +02:00 on 28 March 2027.
    expect(inZone('2027-03-28T12:00:00+01:00', 'Europe/Paris').hour).toBe(13);
  });

  test('uses the written offset when the zone is unknown to the phone', () => {
    expect(inZone('2026-12-29T13:05:00+03:00', 'Nowhere/Town')).toEqual({
      date: '2026-12-29',
      hour: 13,
      minute: 5,
    });
  });
});

test('times follow the language', () => {
  expect(timeText({ hour: 5, minute: 3 }, 'fr')).toBe('5 h 03');
  expect(timeText({ hour: 5, minute: 3 }, 'en')).toBe('05:03');
});

test('weekdays follow the language', () => {
  expect(weekday('2026-12-30', 'fr')).toBe('Mercredi');
  expect(weekday('2026-12-30', 'en')).toBe('Wednesday');
});

test('a UTC time follows the offset of the forecast when the zone is unknown to the phone', () => {
  const forecastTime = '2026-12-29T21:00:00-03:00';
  expect(inZone('2026-12-30T01:00:00.000Z', 'Nowhere/Town', forecastTime)).toEqual({
    date: '2026-12-29',
    hour: 22,
    minute: 0,
  });
});
