import type { Condition } from '@/features/weather/condition';
import { conditionNow, upcomingHours } from '@/features/weather/forecast';
import type { Hour, Weather } from '@/features/weather/weather-api';

const HOURS_AHEAD = 12;
/** Rain less likely than this is not worth announcing. */
const MIN_CHANCE = 30;
/** Smaller changes are not felt. */
const MIN_CHANGE = 3;

export type Headline = {
  sky:
    | { when: 'now' | 'lasting'; condition: Condition }
    | { when: 'from' | 'until'; condition: Condition; time: string }
    | null;
  temperature: { trend: 'up' | 'down' | 'steady'; value: number } | null;
};

const isWet = (condition: Condition) => /rain|drizzle|showers|snow|thunder/.test(condition);
const isStorm = (condition: Condition) => condition.startsWith('thunderstorm');

/** What matters most in the next hours. The words are chosen by the screen. */
export function headline(weather: Weather, now: number): Headline {
  const current = conditionNow(weather, now);
  const next = upcomingHours(weather, now).slice(1, HOURS_AHEAD + 1);
  return {
    sky: current && skyOf(current.condition, next),
    temperature: temperatureOf(current?.temperature ?? null, next),
  };
}

const isLikelyWet = ({ condition, precipitationChance }: Hour) =>
  isWet(condition) && (precipitationChance ?? 100) >= MIN_CHANCE;

function skyOf(condition: Condition, next: Hour[]): Headline['sky'] {
  const likely = next.filter(isLikelyWet);
  const storm = isStorm(condition) ? undefined : likely.find((hour) => isStorm(hour.condition));
  const coming = storm ?? (isWet(condition) ? undefined : likely[0]);
  if (coming) return { when: 'from', condition: coming.condition, time: coming.time };

  if (condition === 'unknown') return null;
  if (!isWet(condition)) return { when: 'now', condition };

  const end = next.find((hour) => !isLikelyWet(hour));
  if (end && end.condition !== 'unknown') return { when: 'until', condition, time: end.time };
  // Without 12 known hours, nothing says how long it lasts.
  return { when: !end && next.length === HOURS_AHEAD ? 'lasting' : 'now', condition };
}

function temperatureOf(from: number | null, next: Hour[]): Headline['temperature'] {
  if (from === null) return null;
  const change = next
    .flatMap(({ temperature }) => (temperature === null ? [] : [temperature - from]))
    .reduce((largest, other) => (Math.abs(other) > Math.abs(largest) ? other : largest), 0);
  if (Math.abs(change) < MIN_CHANGE) return { trend: 'steady', value: from };
  return { trend: change > 0 ? 'up' : 'down', value: from + change };
}
