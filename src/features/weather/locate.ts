import * as Location from 'expo-location';

import { roundedPosition, type Position } from './places';

const HALF_AN_HOUR = 30 * 60 * 1000;

/** Asks for the phone's position, only when the person wants it. Kept to about a kilometre. */
export async function locate(): Promise<Position | 'refused'> {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return 'refused';

  // The last known position is immediate, and precise enough for the weather.
  const { coords } =
    (await Location.getLastKnownPositionAsync({ maxAge: HALF_AN_HOUR })) ??
    (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }));
  const { latitude, longitude } = roundedPosition(coords);
  return { latitude: Number(latitude), longitude: Number(longitude) };
}
