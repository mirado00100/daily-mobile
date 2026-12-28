import { hourText } from '@/features/weather/clock';
import { conditionNow, localTime } from '@/features/weather/forecast';
import { degreesText } from '@/features/weather/numbers';
import type { Weather } from '@/features/weather/weather-api';
import type { Language } from '@/i18n';
import type { Strings } from '@/i18n/fr';

import { headline } from './headline';

export const capitalised = (words: string) => words.charAt(0).toUpperCase() + words.slice(1);

/** The day in one sentence, such as "Averses vers 15 h, puis 20°". Null when nothing is known. */
export function headlineText(
  weather: Weather,
  now: number,
  { today, weather: { conditions } }: Strings,
  language: Language,
): string | null {
  const { sky, temperature } = headline(weather, now);
  const parts: string[] = [];

  if (sky) {
    const name = conditions[sky.condition];
    if ('time' in sky) {
      parts.push(today[sky.when](name, hourText(localTime(weather, sky.time).hour, language)));
    } else {
      parts.push(sky.when === 'lasting' ? today.lasting(name) : name);
    }
  }
  if (temperature) parts.push(today[temperature.trend](degreesText(temperature.value)));

  return parts.length > 0 ? capitalised(parts.join(', ')) : null;
}

/** The weather of this moment, such as "28° maintenant, ciel clair, vent 5 km/h". */
export function nowText(
  weather: Weather,
  now: number,
  { today, weather: { conditions } }: Strings,
): string {
  const current = conditionNow(weather, now);
  if (!current) return '';
  const { temperature, condition, windSpeed } = current;
  const parts = [
    temperature !== null && today.now(degreesText(temperature)),
    condition !== 'unknown' && conditions[condition].toLowerCase(),
    windSpeed !== null && today.wind(Math.round(windSpeed)),
  ];
  return capitalised(parts.filter(Boolean).join(', '));
}
