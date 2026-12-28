import type { Strings } from '@/i18n/fr';

import type { Place } from './places';

export const placeName = (place: Place, strings: Strings): string =>
  place.here ? strings.weather.myPosition : place.name;
