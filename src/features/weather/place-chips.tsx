import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { useColours } from '@/components/sky/scene-provider';
import { useStrings } from '@/i18n';
import { space, text, touchTarget } from '@/theme';

import { placeName } from './place-name';
import { placeKey } from './places';
import { usePlaces } from './places-provider';

export function PlaceChips() {
  const colours = useColours();
  const { strings } = useStrings();
  const { places, selected, select, remove } = usePlaces();
  const words = strings.weather;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      contentContainerStyle={styles.list}
    >
      {places.map((place) => {
        const key = placeKey(place);
        const isSelected = key === placeKey(selected);
        const name = placeName(place, strings);
        const colour = isSelected ? colours.onSkyInverse : colours.onSky;
        const removable = isSelected && places.length > 1;
        return (
          <View
            key={key}
            style={[styles.chip, { backgroundColor: isSelected ? colours.onSky : colours.chip }]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={name}
              accessibilityState={{ selected: isSelected }}
              onPress={() => select(place)}
              style={[styles.name, removable && styles.beforeRemove]}
            >
              <Text style={[text.strong, { color: colour }]}>{name}</Text>
            </Pressable>
            {removable && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={words.remove(name)}
                onPress={() => remove(place)}
                style={styles.remove}
              >
                <Icon name="close" colour={colour} size={18} />
              </Pressable>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  strip: { flexGrow: 0 },
  list: { gap: space.s, paddingHorizontal: space.l },
  chip: { flexDirection: 'row', borderRadius: touchTarget / 2 },
  name: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: space.m },
  beforeRemove: { paddingRight: 0 },
  remove: {
    width: touchTarget,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
