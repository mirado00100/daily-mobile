import { NOON, weather } from '@/features/weather/__tests__/sample';
import type { Condition } from '@/features/weather/condition';
import type { Hour, Weather } from '@/features/weather/weather-api';

import { headline } from '../headline';

/** Dry hours at the temperature of now, except for the changes. The index is the number of hours from now. */
function forecast(now: Condition, changes: Record<number, Partial<Hour>> = {}): Weather {
  return {
    ...weather,
    current: { ...weather.current, condition: now, temperature: 25 },
    hourly: weather.hourly.map((hour, index) => ({
      ...hour,
      temperature: 25,
      condition: 'clear',
      precipitationChance: 0,
      ...changes[index],
    })),
  };
}
const wet = (condition: Condition, precipitationChance: number | null = 80) => ({
  condition,
  precipitationChance,
});
const timeOf = (index: number) => weather.hourly[index]?.time;
const skyOf = (value: Weather, now = NOON) => headline(value, now).sky;

test('announces the rain to come, then the temperature', () => {
  expect(headline(weather, NOON)).toEqual({
    sky: { when: 'from', condition: 'showers', time: timeOf(2) },
    temperature: { trend: 'down', value: 19 },
  });
});

test('says what the sky is like when no rain is coming', () => {
  expect(skyOf(forecast('overcast'))).toEqual({ when: 'now', condition: 'overcast' });
});

test('says when the rain ends', () => {
  const value = forecast('rain', { 1: wet('light-rain'), 2: wet('drizzle') });
  expect(skyOf(value)).toEqual({ when: 'until', condition: 'rain', time: timeOf(3) });
});

test('says when the rain does not end within 12 hours', () => {
  const always = Object.fromEntries(Array.from({ length: 13 }, (_, i) => [i, wet('rain')]));
  expect(skyOf(forecast('rain', always))).toEqual({ when: 'lasting', condition: 'rain' });
});

test('a storm to come matters more than rain', () => {
  const later = { 5: wet('thunderstorm') };
  const expected = { when: 'from', condition: 'thunderstorm', time: timeOf(5) };
  expect(skyOf(forecast('clear', { 1: wet('light-rain'), ...later }))).toEqual(expected);
  expect(skyOf(forecast('rain', later))).toEqual(expected);
});

test('unlikely rain is not announced, rain of unknown likelihood is', () => {
  expect(skyOf(forecast('clear', { 3: wet('rain', 20) }))?.when).toBe('now');
  expect(skyOf(forecast('clear', { 3: wet('rain', null) }))?.when).toBe('from');
});

test('rain after the next 12 hours is not announced', () => {
  expect(skyOf(forecast('clear', { 13: wet('rain') }))?.when).toBe('now');
});

test('follows the largest change of temperature', () => {
  const temperatureOf = (changes: Record<number, Partial<Hour>>) =>
    headline(forecast('clear', changes), NOON).temperature;
  expect(temperatureOf({ 2: { temperature: 31 }, 9: { temperature: 21 } })).toEqual({
    trend: 'up',
    value: 31,
  });
  expect(temperatureOf({ 4: { temperature: 26 } })).toEqual({ trend: 'steady', value: 25 });
});

test('leaves out what is unknown', () => {
  const nothing = forecast('unknown');
  nothing.current.temperature = null;
  expect(headline(nothing, NOON)).toEqual({ sky: null, temperature: null });
});

test('a forecast that ends soon does not say how long the rain lasts', () => {
  const lastHour = { ...forecast('rain'), hourly: weather.hourly.slice(0, 1) };
  expect(skyOf(lastHour)).toEqual({ when: 'now', condition: 'rain' });
});

test('an hour of unknown weather is not the end of the rain', () => {
  const value = forecast('rain', { 1: wet('unknown'), 2: wet('rain') });
  expect(skyOf(value)).toEqual({ when: 'now', condition: 'rain' });
});

test('unlikely rain does not make the rain last longer', () => {
  const value = forecast('rain', { 1: wet('rain'), 2: wet('light-drizzle', 5) });
  expect(skyOf(value)).toEqual({ when: 'until', condition: 'rain', time: timeOf(2) });
});
