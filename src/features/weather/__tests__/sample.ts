import type { Weather } from '../weather-api';

/** Antananarivo on 29 December 2026, from 13:00 local time (10:00 UTC). */
export const NOON = Date.parse('2026-12-29T13:05:00+03:00');

const hour = (index: number) => {
  const time = new Date(Date.parse('2026-12-29T13:00:00+03:00') + index * 3_600_000);
  return {
    time: time.toISOString(),
    temperature: 28 - (index % 10),
    condition: index === 2 ? ('showers' as const) : ('clear' as const),
    precipitationChance: index === 2 ? 56 : 0,
    windSpeed: 9,
  };
};

export const weather: Weather = {
  timeZone: 'Indian/Antananarivo',
  current: {
    time: '2026-12-29T13:00:00+03:00',
    temperature: 27.6,
    condition: 'clear',
    isDay: true,
    windSpeed: 5.2,
  },
  hourly: Array.from({ length: 48 }, (_, index) => hour(index)),
  daily: ['2026-12-29', '2026-12-30', '2026-12-31'].map((date, index) => ({
    date,
    minTemperature: 17 + index,
    maxTemperature: 28 + index,
    condition: 'partly-cloudy',
    precipitationChance: 18,
    sunrise: `${date}T05:13:50+03:00`,
    sunset: `${date}T18:29:36+03:00`,
  })),
  retrievedAt: '2026-12-29T10:00:00+00:00',
};
