import type { IconName } from '@/components/icon';
import type { Language } from '@/i18n';
import type { Strings } from '@/i18n/fr';

import { hourText } from './clock';
import { iconFor } from './condition';
import { conditionNow, isNight, localTime } from './forecast';
import { chanceText, degreesText } from './numbers';
import { spokenHour } from './spoken';
import type { Hour, Weather } from './weather-api';

export type HourDetails = {
  key: string;
  label: string;
  temperature: number | null;
  temperatureText: string;
  icon: IconName;
  rainText: string;
  /** The whole hour in words, for screen readers. */
  spoken: string;
};

type Context = { weather: Weather; now: number; strings: Strings; language: Language };

/** What an hour shows and says. The current one has the weather of this moment. */
export function hourDetails(
  hour: Hour,
  isNow: boolean,
  { weather, now, strings, language }: Context,
): HourDetails {
  const words = strings.weather;
  const { temperature, condition } = (isNow && conditionNow(weather, now)) || hour;
  const time = hourText(localTime(weather, hour.time).hour, language);
  return {
    key: hour.time,
    label: isNow ? words.now : time,
    temperature,
    temperatureText: degreesText(temperature),
    icon: iconFor(condition, isNight(weather, isNow ? now : Date.parse(hour.time))),
    rainText: chanceText(hour.precipitationChance, language),
    spoken: spokenHour(
      isNow ? words.spoken.now : time,
      { ...hour, temperature, condition },
      strings,
      language,
    ),
  };
}
