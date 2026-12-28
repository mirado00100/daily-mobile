import { isObject, request } from '@/api/request';
import type { Language } from '@/i18n';

import { readCondition, type Condition } from './condition';
import { roundedPosition, type Place, type Position } from './places';

export type Current = {
  time: string;
  temperature: number | null;
  condition: Condition;
  isDay: boolean | null;
  /** In km/h. */
  windSpeed: number | null;
};

export type Hour = {
  time: string;
  temperature: number | null;
  condition: Condition;
  precipitationChance: number | null;
  /** In km/h. */
  windSpeed: number | null;
};

export type Day = {
  date: string;
  minTemperature: number | null;
  maxTemperature: number | null;
  condition: Condition;
  precipitationChance: number | null;
  /** Null when the sun stays up or down all day. */
  sunrise: string | null;
  sunset: string | null;
};

export type Weather = {
  timeZone: string;
  current: Current;
  hourly: Hour[];
  daily: Day[];
  retrievedAt: string;
};

const numberOrNull = (value: unknown) => (typeof value === 'number' ? value : null);
const textOrNull = (value: unknown) => (typeof value === 'string' ? value : null);
const isTime = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value));

function readHour(value: unknown): Hour | null {
  if (!isObject(value) || !isTime(value.time)) return null;
  return {
    time: value.time,
    temperature: numberOrNull(value.temperature),
    condition: readCondition(value.condition),
    precipitationChance: numberOrNull(value.precipitationChance),
    windSpeed: numberOrNull(value.windSpeed),
  };
}

function readDay(value: unknown): Day | null {
  if (!isObject(value) || !isTime(value.date)) return null;
  return {
    date: value.date,
    minTemperature: numberOrNull(value.minTemperature),
    maxTemperature: numberOrNull(value.maxTemperature),
    condition: readCondition(value.condition),
    precipitationChance: numberOrNull(value.precipitationChance),
    sunrise: isTime(value.sunrise) ? value.sunrise : null,
    sunset: isTime(value.sunset) ? value.sunset : null,
  };
}

/** Null when one of the items can't be read. */
function readAll<T>(values: unknown, read: (value: unknown) => T | null): T[] | null {
  if (!Array.isArray(values)) return null;
  const items = values.map(read).filter((item) => item !== null);
  return items.length === values.length ? items : null;
}

/** Reads an answer of the API, or one saved earlier. Keeps only what the app shows. */
export function readWeather(value: unknown): Weather | null {
  if (!isObject(value) || !isObject(value.current)) return null;
  const { timeZone, current, retrievedAt } = value;
  const hourly = readAll(value.hourly, readHour);
  const daily = readAll(value.daily, readDay);
  if (typeof timeZone !== 'string' || !isTime(retrievedAt) || !isTime(current.time)) return null;
  if (!hourly || !daily) return null;
  return {
    timeZone,
    current: {
      time: current.time,
      temperature: numberOrNull(current.temperature),
      condition: readCondition(current.condition),
      isDay: typeof current.isDay === 'boolean' ? current.isDay : null,
      windSpeed: numberOrNull(current.windSpeed),
    },
    hourly,
    daily,
    retrievedAt,
  };
}

/** Sends the position rounded to about a kilometre: the exact one never leaves the phone. */
export function fetchWeather(position: Position): Promise<Weather> {
  const { latitude, longitude } = roundedPosition(position);
  return request(`/weather?latitude=${latitude}&longitude=${longitude}`, readWeather);
}

function readPlace(value: unknown): Place | null {
  if (!isObject(value) || typeof value.name !== 'string') return null;
  const { name, latitude, longitude } = value;
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return null;
  return {
    name,
    region: textOrNull(value.region),
    country: textOrNull(value.country),
    latitude,
    longitude,
  };
}

export const searchPlaces = (name: string, language: Language): Promise<Place[]> =>
  request(`/weather/places?name=${encodeURIComponent(name)}&language=${language}`, (body) =>
    isObject(body) ? readAll(body.places, readPlace) : null,
  );
