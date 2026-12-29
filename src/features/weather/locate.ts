import * as Location from 'expo-location';

import { roundedPosition, type Position } from './places';

const HALF_AN_HOUR = 30 * 60 * 1000;
const TWENTY_SECONDS = 20 * 1000;

async function findPosition(): Promise<Location.LocationObject> {
  // The last known position is immediate, and precise enough for the weather.
  const last = await Location.getLastKnownPositionAsync({ maxAge: HALF_AN_HOUR });
  if (last) return last;

  // Android may ask to turn the position on. That answer can take as long as it needs.
  await Location.enableNetworkProviderAsync();
  return withinLimit(
    Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Low,
      mayShowUserSettingsDialog: false,
    }),
  );
}

/** The phone can search without ever answering. An answer that comes too late is ignored. */
async function withinLimit<T>(answer: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('No position in time')), TWENTY_SECONDS);
  });
  try {
    return await Promise.race([answer, limit]);
  } finally {
    clearTimeout(timer);
  }
}

/** Asks for the phone's position, only when the person wants it. Kept to about a kilometre. */
export async function locate(): Promise<Position | 'refused'> {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  if (!granted) return 'refused';

  const { coords } = await findPosition();
  const { latitude, longitude } = roundedPosition(coords);
  return { latitude: Number(latitude), longitude: Number(longitude) };
}
