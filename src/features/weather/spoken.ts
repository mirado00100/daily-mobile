import type { Language } from '@/i18n';
import type { Strings } from '@/i18n/fr';

import { weekday } from './clock';
import type { Condition } from './condition';
import { chanceText } from './numbers';
import type { Day, Hour } from './weather-api';

type Sky = { condition: Condition; precipitationChance: number | null };

/** Screen readers read these sentences: on screen, only the place and colour of a number tell what it is. */
const sentence = (parts: (string | null)[]) => parts.filter((part) => part !== null).join(', ');

const skyWords = (condition: Condition, { weather }: Strings) =>
  condition === 'unknown' ? null : weather.conditions[condition].toLowerCase();

const rainWords = (chance: Sky['precipitationChance'], { weather }: Strings, language: Language) =>
  chance === null ? null : weather.spoken.rain(chanceText(chance, language));

function rangeWords({ minTemperature, maxTemperature }: Day, { weather }: Strings): string | null {
  const { degrees, range, lowest, highest } = weather.spoken;
  const min = minTemperature === null ? null : Math.round(minTemperature);
  const max = maxTemperature === null ? null : Math.round(maxTemperature);
  if (min !== null && max !== null) return min === max ? degrees(max) : range(min, degrees(max));
  if (min !== null) return lowest(degrees(min));
  return max === null ? null : highest(degrees(max));
}

export const spokenDay = (day: Day, today: string, strings: Strings, language: Language): string =>
  sentence([
    day.date === today ? strings.weather.spoken.today : weekday(day.date, language),
    skyWords(day.condition, strings),
    rainWords(day.precipitationChance, strings, language),
    rangeWords(day, strings),
  ]);

/** `name` is the hour, or the word for now. */
export const spokenHour = (
  name: string,
  { condition, temperature, precipitationChance }: Sky & Pick<Hour, 'temperature'>,
  strings: Strings,
  language: Language,
): string =>
  sentence([
    name,
    skyWords(condition, strings),
    temperature === null ? null : strings.weather.spoken.degrees(Math.round(temperature)),
    rainWords(precipitationChance, strings, language),
  ]);
