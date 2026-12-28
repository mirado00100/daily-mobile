import type { IconName } from '@/components/icon';

/** Every condition the API can send. */
export const CONDITIONS = [
  'unknown',
  'clear',
  'mostly-clear',
  'partly-cloudy',
  'overcast',
  'fog',
  'freezing-fog',
  'light-drizzle',
  'drizzle',
  'heavy-drizzle',
  'light-freezing-drizzle',
  'freezing-drizzle',
  'light-rain',
  'rain',
  'heavy-rain',
  'light-freezing-rain',
  'freezing-rain',
  'light-snow',
  'snow',
  'heavy-snow',
  'snow-grains',
  'light-showers',
  'showers',
  'heavy-showers',
  'light-snow-showers',
  'heavy-snow-showers',
  'thunderstorm',
  'thunderstorm-hail',
  'thunderstorm-heavy-hail',
] as const;

export type Condition = (typeof CONDITIONS)[number];

/** A condition added to the API after this version of the app is shown as unknown. */
export const readCondition = (value: unknown): Condition =>
  CONDITIONS.find((condition) => condition === value) ?? 'unknown';

const STORMY = /^(thunderstorm.*|heavy-(rain|showers|drizzle)|rain|showers|freezing-rain)$/;
const CLEAR: Condition[] = ['unknown', 'clear', 'mostly-clear', 'partly-cloudy'];

export function skyFor(condition: Condition): 'clear' | 'cloudy' | 'stormy' {
  if (STORMY.test(condition)) return 'stormy';
  return CLEAR.includes(condition) ? 'clear' : 'cloudy';
}

export function iconFor(condition: Condition, night: boolean): IconName {
  if (condition === 'unknown') return 'unknown';
  if (condition.startsWith('thunderstorm')) return 'storm';
  if (condition.includes('snow')) return 'snow';
  if (/rain|drizzle|showers/.test(condition)) return 'rain';
  if (condition.endsWith('fog')) return 'fog';
  if (condition === 'overcast' || condition === 'partly-cloudy') return 'cloud';
  return night ? 'moon' : 'sun';
}
