import type { Scene } from '@/theme';

import { inZone, type LocalTime } from './clock';
import { skyFor } from './condition';
import type { Current, Day, Hour, Weather } from './weather-api';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const TWILIGHT = 45 * MINUTE;

/** The date and hour at the place of the forecast. */
export const localTime = (weather: Weather, time: string | number): LocalTime =>
  inZone(new Date(time).toISOString(), weather.timeZone, weather.current.time);

/** The forecast may have been saved hours ago: what is over is left out. */
export const upcomingHours = (weather: Weather, now: number): Hour[] =>
  weather.hourly.filter((hour) => Date.parse(hour.time) > now - HOUR);

export function upcomingDays(weather: Weather, now: number): Day[] {
  const today = localTime(weather, now).date;
  return weather.daily.filter((day) => day.date >= today);
}

/** Null when the forecast is over. */
export function conditionNow(weather: Weather, now: number): Current | Hour | null {
  const isRecent = Math.abs(now - Date.parse(weather.current.time)) < HOUR;
  return isRecent ? weather.current : (upcomingHours(weather, now)[0] ?? null);
}

export function temperatureRange(days: Day[]): { low: number; high: number } | null {
  const known = days
    .flatMap((day) => [day.minTemperature, day.maxTemperature])
    .filter((temperature) => temperature !== null);
  return known.length > 0 ? { low: Math.min(...known), high: Math.max(...known) } : null;
}

const sunTimes = (weather: Weather) =>
  weather.daily.flatMap(({ sunrise, sunset }) =>
    sunrise && sunset ? [{ rise: Date.parse(sunrise), set: Date.parse(sunset) }] : [],
  );

const middle = ({ rise, set }: { rise: number; set: number }) => (rise + set) / 2;

export function isNight(weather: Weather, time: number): boolean {
  const suns = sunTimes(weather);
  if (suns.some(({ rise, set }) => time >= rise && time < set)) return false;

  const { date } = localTime(weather, time);
  const day = weather.daily.find((other) => other.date === date);
  if (day?.sunrise && day.sunset) return true;

  // Near the poles the sun can stay up or down for days. The closest day with a sunrise tells which.
  const [closest] = suns.sort((a, b) => Math.abs(middle(a) - time) - Math.abs(middle(b) - time));
  return closest ? closest.set - closest.rise < 12 * HOUR : weather.current.isDay === false;
}

/** The sky to draw behind the weather. Null when the forecast is over. */
export function skyScene(weather: Weather, now: number): Scene | null {
  const current = conditionNow(weather, now);
  if (!current) return null;

  const sky = skyFor(current.condition);
  if (sky === 'stormy') return 'stormy';

  const twilight = sunTimes(weather).some(
    ({ rise, set }) => Math.abs(now - rise) < TWILIGHT || Math.abs(now - set) < TWILIGHT,
  );
  if (sky === 'clear' && twilight) return 'dusk';
  if (isNight(weather, now)) return 'night';
  return sky === 'cloudy' ? 'cloudy' : 'day';
}
