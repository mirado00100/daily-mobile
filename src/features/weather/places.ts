import { isObject } from '@/api/request';

export type Position = { latitude: number; longitude: number };

export type Place = Position & {
  name: string;
  region?: string | null;
  country?: string | null;
  /** True for the phone's own position, which has no name. */
  here?: boolean;
};

export type Places = { places: Place[]; selected: string };

export const ANTANANARIVO: Place = { name: 'Antananarivo', latitude: -18.91, longitude: 47.54 };

/** Rounded to about a kilometre, like the API's own weather. */
export const roundedPosition = ({ latitude, longitude }: Position) => ({
  latitude: latitude.toFixed(2),
  longitude: longitude.toFixed(2),
});

export function placeKey(position: Position): string {
  const { latitude, longitude } = roundedPosition(position);
  return `${latitude},${longitude}`;
}

/** Everything saved about a place. Change a version when its shape changes. */
const PLACE_DATA = { weather: 'weather.v1', alerts: 'alerts.v1' };

export const placeDataKey = (kind: keyof typeof PLACE_DATA, position: Position): string =>
  `${PLACE_DATA[kind]}.${placeKey(position)}`;

/** All of it leaves the phone with the place. */
export const placeDataKeys = (position: Position): string[] =>
  Object.values(PLACE_DATA).map((name) => `${name}.${placeKey(position)}`);

export function addPlace({ places }: Places, place: Place): Places {
  const selected = placeKey(place);
  const others = place.here ? places.filter((other) => !other.here) : places;
  const known = others.find((other) => placeKey(other) === selected);
  if (!known) return { places: [...others, place], selected };
  // A name found by searching is better than "my position", which moves with the phone.
  const named = known.here ? place : known;
  return { places: others.map((other) => (other === known ? named : other)), selected };
}

export function removePlace(state: Places, key: string): Places {
  const places = state.places.filter((place) => placeKey(place) !== key);
  const [first] = places;
  if (!first) return state;
  return { places, selected: state.selected === key ? placeKey(first) : state.selected };
}

const isPlace = (value: unknown): value is Place =>
  isObject(value) &&
  typeof value.name === 'string' &&
  typeof value.latitude === 'number' &&
  typeof value.longitude === 'number';

export function readPlaces(value: unknown): Places | null {
  if (!isObject(value) || !Array.isArray(value.places) || !value.places.every(isPlace)) return null;
  const places: Place[] = value.places;
  const selected = places.find((place) => placeKey(place) === value.selected) ?? places[0];
  return selected ? { places, selected: placeKey(selected) } : null;
}
