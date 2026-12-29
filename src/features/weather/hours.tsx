import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { useColours } from '@/components/sky/scene-provider';
import { useStrings } from '@/i18n';
import { space, text } from '@/theme';

import { upcomingHours } from './forecast';
import { hourDetails } from './hour-details';
import type { Weather } from './weather-api';

const CELL_WIDTH = 60;

export function Hours({ weather, now }: { weather: Weather; now: number }) {
  const colours = useColours();
  const { language, strings } = useStrings();

  return (
    <FlatList
      horizontal
      data={upcomingHours(weather, now)}
      keyExtractor={(hour) => hour.time}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      style={styles.strip}
      initialNumToRender={8}
      getItemLayout={(_, index) => ({ length: CELL_WIDTH, offset: CELL_WIDTH * index, index })}
      renderItem={({ item: hour, index }) => {
        const isNow = index === 0;
        const details = hourDetails(hour, isNow, { weather, now, strings, language });
        const colour = isNow ? colours.onAccent : colours.onSky;
        return (
          <View
            accessible
            accessibilityLabel={details.spoken}
            style={[styles.cell, isNow && { backgroundColor: colours.accent }]}
          >
            <Text style={[text.medium, { color: colour }]}>{details.label}</Text>
            <Icon name={details.icon} colour={colour} />
            <Text style={[text.value, { color: colour }]}>{details.temperatureText}</Text>
            <Text style={[text.small, { color: colour }]}>{details.rainText}</Text>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  strip: { flexGrow: 0 },
  list: { paddingHorizontal: space.m },
  cell: {
    width: CELL_WIDTH,
    paddingVertical: space.s,
    borderRadius: space.m,
    alignItems: 'center',
    gap: space.xs,
  },
});
