import { useQueryClient } from '@tanstack/react-query';
import { createContext, use, useRef, useState, type ReactNode } from 'react';

import { alertsKey } from '@/features/alerts/use-alerts';
import { forget, loadSaved, save } from '@/storage/saved';

import {
  addPlace,
  ANTANANARIVO,
  placeKey,
  readPlaces,
  removePlace,
  type Place,
  type Places,
} from './places';
import { weatherKey } from './use-weather';

const KEY = 'weather.places.v1';
const DEFAULTS: Places = { places: [ANTANANARIVO], selected: placeKey(ANTANANARIVO) };

type PlacesStore = {
  places: Place[];
  selected: Place;
  add: (place: Place) => void;
  select: (place: Place) => void;
  remove: (place: Place) => void;
};

const PlacesContext = createContext<PlacesStore | null>(null);

/** Shares the saved places between the screens, and remembers them. */
export function PlacesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => loadSaved(KEY, readPlaces) ?? DEFAULTS);

  // Finding the phone's position takes time, so a change starts from the latest places, not the drawn ones.
  const latest = useRef(state);
  const queryClient = useQueryClient();

  const change = (update: (places: Places) => Places) => {
    const previous = latest.current;
    const next = update(previous);
    latest.current = next;
    setState(next);
    save(KEY, next);

    // The data of a place that is gone would stay on the phone, with its position.
    const kept = next.places.map(placeKey);
    for (const place of previous.places) {
      if (kept.includes(placeKey(place))) continue;
      for (const key of [weatherKey(place), alertsKey(place)]) {
        void queryClient.cancelQueries({ queryKey: [key] });
        queryClient.removeQueries({ queryKey: [key] });
        forget(key);
      }
    }
  };

  const store: PlacesStore = {
    places: state.places,
    selected: state.places.find((place) => placeKey(place) === state.selected) ?? ANTANANARIVO,
    add: (place) => change((places) => addPlace(places, place)),
    select: (place) => change((places) => ({ ...places, selected: placeKey(place) })),
    remove: (place) => change((places) => removePlace(places, placeKey(place))),
  };

  return <PlacesContext value={store}>{children}</PlacesContext>;
}

export function usePlaces(): PlacesStore {
  const store = use(PlacesContext);
  if (!store) throw new Error('usePlaces needs a PlacesProvider');
  return store;
}
