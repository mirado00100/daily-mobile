import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { useColours } from '@/components/sky/scene-provider';
import { useStrings } from '@/i18n';
import { space, text } from '@/theme';

import { hourText } from './clock';
import { iconFor } from './condition';
import { conditionNow, isNight, localTime, upcomingHours } from './forecast';
import { chanceText, degreesText } from './numbers';
import { spokenHour } from './spoken';
import type { Weather } from './weather-api';

const CELL_WIDTH = 60;

export function Hours({ weather, now }: { weather: Weather; now: number }) {
  const colours = useColours();
  const { language, strings } = useStrings();
  const words = strings.weather;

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
        const { temperature, condition } = (isNow && conditionNow(weather, now)) || hour;
        const time = hourText(localTime(weather, hour.time).hour, language);
        const colour = isNow ? colours.onAccent : colours.onSky;
        return (
          <View
            accessible
            accessibilityLabel={spokenHour(
              isNow ? words.spoken.now : time,
              { ...hour, temperature, condition },
              strings,
              language,
            )}
            style={[styles.cell, isNow && { backgroundColor: colours.accent }]}
          >
            <Text style={[text.medium, { color: colour }]}>{isNow ? words.now : time}</Text>
            <Icon
              name={iconFor(condition, isNight(weather, isNow ? now : Date.parse(hour.time)))}
              colour={colour}
            />
            <Text style={[text.value, { color: colour }]}>{degreesText(temperature)}</Text>
            <Text style={[text.small, { color: colour }]}>
              {chanceText(hour.precipitationChance, language)}
            </Text>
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
