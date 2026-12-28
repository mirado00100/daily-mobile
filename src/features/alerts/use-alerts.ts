import { useSavedQuery } from '@/api/use-saved-query';
import { placeKey, type Place, type Position } from '@/features/weather/places';

import { alertStatus } from './alert-status';
import { fetchAlerts, readAlerts } from './alerts-api';

/** How long the API reuses its own answer. */
const FIVE_MINUTES = 5 * 60 * 1000;

export const alertsKey = (position: Position) => `alerts.v1.${placeKey(position)}`;

export function useAlerts(place: Place, now: number) {
  const { data, failed, fetching, refetch } = useSavedQuery({
    key: alertsKey(place),
    fetch: () => fetchAlerts(place),
    read: readAlerts,
    freshFor: FIVE_MINUTES,
  });
  return {
    status: alertStatus(data, now, fetching && !failed),
    source: data?.source ?? null,
    checkedAt: data?.retrievedAt ?? null,
    checking: fetching,
    check: refetch,
  };
}
