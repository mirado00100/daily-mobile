import { useQuery } from '@tanstack/react-query';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useColours } from '@/components/sky/scene-provider';
import { useSettled } from '@/hooks/use-settled';
import { useStrings } from '@/i18n';
import { space, text, touchTarget } from '@/theme';

import type { Place } from './places';
import { searchPlaces } from './weather-api';

const TYPING_PAUSE_MS = 400;
const MIN_LENGTH = 2;

type Props = { search: string; onPick: (place: Place) => void };

export function PlaceResults({ search, onPick }: Props) {
  const colours = useColours();
  const { language, strings } = useStrings();
  const words = strings.weather;

  const typed = search.trim();
  // Each different text is a new request, so only a pause in typing starts one.
  const name = useSettled(typed, TYPING_PAUSE_MS);
  const { data: places, isError } = useQuery({
    queryKey: ['weather.places', language, name],
    queryFn: () => searchPlaces(name, language),
    enabled: name === typed && name.length >= MIN_LENGTH,
    staleTime: Infinity,
    retry: false,
  });

  if (typed.length < MIN_LENGTH) return null;
  if (name !== typed || !places || places.length === 0) {
    const message =
      name !== typed
        ? words.searching
        : isError
          ? words.searchFailed
          : places
            ? words.noPlace
            : words.searching;
    return <Text style={[text.body, { color: colours.onPanel }]}>{message}</Text>;
  }

  return places.map((place, index) => (
    <Pressable
      key={`${place.latitude},${place.longitude},${index}`}
      accessibilityRole="button"
      onPress={() => onPick(place)}
      style={[styles.row, { borderTopColor: colours.panelLine }]}
    >
      <View>
        <Text style={[text.strong, { color: colours.onPanel }]}>{place.name}</Text>
        <Text style={[text.small, { color: colours.panelSoft }]}>
          {[place.region, place.country].filter(Boolean).join(', ')}
        </Text>
      </View>
    </Pressable>
  ));
}

const styles = StyleSheet.create({
  row: {
    minHeight: touchTarget + space.s,
    justifyContent: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
