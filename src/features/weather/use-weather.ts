import { useSavedQuery } from '@/api/use-saved-query';

import { placeKey, type Place, type Position } from './places';
import { fetchWeather, readWeather } from './weather-api';

/** How long the API reuses its own weather. Asking earlier would give the same answer. */
const FIFTEEN_MINUTES = 15 * 60 * 1000;

export const weatherKey = (position: Position) => `weather.v1.${placeKey(position)}`;

export const useWeather = (place: Place) =>
  useSavedQuery({
    key: weatherKey(place),
    fetch: () => fetchWeather(place),
    read: readWeather,
    freshFor: FIFTEEN_MINUTES,
  });
