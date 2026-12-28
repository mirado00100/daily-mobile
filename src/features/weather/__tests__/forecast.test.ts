import {
  conditionNow,
  isNight,
  skyScene,
  temperatureRange,
  upcomingDays,
  upcomingHours,
} from '../forecast';
import { NOON, weather } from './sample';

const HOUR = 3_600_000;

test('hours start with the current one', () => {
  expect(upcomingHours(weather, NOON)).toHaveLength(48);
  expect(upcomingHours(weather, NOON + 3 * HOUR)[0]?.time).toBe('2026-12-29T13:00:00.000Z');
  expect(upcomingHours(weather, NOON + 72 * HOUR)).toEqual([]);
});

test('days start with today at the place', () => {
  expect(upcomingDays(weather, NOON).map((day) => day.date)).toEqual([
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
  ]);
  expect(upcomingDays(weather, NOON + 12 * HOUR)[0]?.date).toBe('2026-12-30');
});

test('the condition now comes from the current one, or from the hour when that is old', () => {
  expect(conditionNow(weather, NOON)?.temperature).toBe(27.6);
  expect(conditionNow(weather, NOON + 2 * HOUR)?.condition).toBe('showers');
  expect(conditionNow(weather, NOON + 72 * HOUR)).toBeNull();
});

test('the range covers the coldest and the warmest day, without unknown values', () => {
  const days = [...weather.daily, { ...weather.daily[0]!, minTemperature: null }];
  expect(temperatureRange(days)).toEqual({ low: 17, high: 30 });
  expect(temperatureRange([])).toBeNull();
});

describe('skyScene', () => {
  const at = (time: string) => Date.parse(`2026-12-29T${time}:00+03:00`);
  const withCondition = (condition: (typeof weather)['current']['condition'], time: string) => {
    const now = at(time);
    const current = { ...weather.current, time: new Date(now).toISOString(), condition };
    return skyScene({ ...weather, current }, now);
  };

  test.each([
    ['clear', '13:00', 'day'],
    ['partly-cloudy', '18:20', 'dusk'],
    ['clear', '05:20', 'dusk'],
    ['clear', '22:00', 'night'],
    ['overcast', '13:00', 'cloudy'],
    ['light-drizzle', '13:00', 'cloudy'],
    ['overcast', '22:00', 'night'],
    ['showers', '13:00', 'stormy'],
    ['thunderstorm', '22:00', 'stormy'],
  ] as const)('%s at %s is %s', (condition, time, scene) => {
    expect(withCondition(condition, time)).toBe(scene);
  });

  test('is unknown when the weather is too old', () => {
    expect(skyScene(weather, NOON + 72 * HOUR)).toBeNull();
  });
});

describe('isNight near the poles', () => {
  const [first, ...others] = weather.daily;
  const withFirstSun = (sunrise: string, sunset: string) => ({
    ...weather,
    daily: [
      { ...first!, sunrise, sunset },
      ...others.map((day) => ({ ...day, sunrise: null, sunset: null })),
    ],
  });
  const nextNoon = Date.parse('2026-12-30T12:00:00+03:00');

  test('the sun stays up after a very long day', () => {
    const summer = withFirstSun('2026-12-29T01:00:00+03:00', '2026-12-29T23:30:00+03:00');
    expect(isNight(summer, nextNoon)).toBe(false);
  });

  test('the sun stays down after a very short day', () => {
    const winter = withFirstSun('2026-12-29T11:30:00+03:00', '2026-12-29T12:30:00+03:00');
    expect(isNight(winter, nextNoon)).toBe(true);
  });
});
