import { useNow } from '@/hooks/use-now';

import { conditionNow, skyScene } from './forecast';
import { usePlaces } from './places-provider';
import { useWeather } from './use-weather';

/** The weather of the selected place, and the sky to draw behind it. */
export function useSelectedWeather() {
  const { selected: place } = usePlaces();
  const { data, failed, fetching, refetch } = useWeather(place);
  const now = useNow();
  // A forecast that is over says nothing about now.
  const weather = data && conditionNow(data, now) ? data : null;

  return {
    place,
    weather,
    scene: weather && skyScene(weather, now),
    now,
    /** Known even when the forecast is over. */
    timeZone: data?.timeZone ?? null,
    loading: fetching && !failed,
    retrying: fetching,
    retry: refetch,
  };
}
