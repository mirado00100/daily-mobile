import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { useColours } from '@/components/sky/scene-provider';
import { useStrings } from '@/i18n';
import { weekday } from '@/i18n/format-day';
import { space, text, touchTarget } from '@/theme';

import { timeText } from './clock';
import { iconFor } from './condition';
import { localTime, temperatureRange, upcomingDays } from './forecast';
import { chanceText, degreesText } from './numbers';
import { spokenDay } from './spoken';
import type { Day, Weather } from './weather-api';

export function Days({ weather, now }: { weather: Weather; now: number }) {
  const colours = useColours();
  const { language, strings } = useStrings();
  const words = strings.weather;

  const days = upcomingDays(weather, now);
  const range = temperatureRange(days);
  const today = localTime(weather, now).date;
  const sun = days[0];
  const at = (time: string) => timeText(localTime(weather, time), language);

  return (
    <View>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={[text.title, { color: colours.onPanel }]}>
          {words.week}
        </Text>
        {sun?.sunrise && sun.sunset && (
          <Text style={[text.medium, { color: colours.panelSoft }]}>
            {words.sun(at(sun.sunrise), at(sun.sunset))}
          </Text>
        )}
      </View>
      {days.map((day) => (
        <View
          key={day.date}
          accessible
          accessibilityLabel={spokenDay(day, today, strings, language)}
          style={[styles.row, { borderTopColor: colours.panelLine }]}
        >
          <Text style={[text.strong, styles.name, { color: colours.onPanel }]}>
            {day.date === today ? words.today : weekday(day.date, language)}
          </Text>
          <Icon name={iconFor(day.condition, false)} colour={colours.onPanel} size={22} />
          <Text style={[text.medium, styles.chance, { color: colours.panelRain }]}>
            {chanceText(day.precipitationChance, language)}
          </Text>
          <Text style={[text.body, styles.degrees, { color: colours.panelSoft }]}>
            {degreesText(day.minTemperature)}
          </Text>
          <RangeBar day={day} range={range} />
          <Text style={[text.strong, styles.degrees, { color: colours.onPanel }]}>
            {degreesText(day.maxTemperature)}
          </Text>
        </View>
      ))}
    </View>
  );
}

type RangeBarProps = { day: Day; range: { low: number; high: number } | null };

/** Where the day's temperatures lie between the coldest and the warmest of the week. */
function RangeBar({ day, range }: RangeBarProps) {
  const colours = useColours();
  const { minTemperature: min, maxTemperature: max } = day;
  const span = range ? range.high - range.low : 0;

  return (
    <View style={[styles.bar, { backgroundColor: colours.panelLine }]}>
      {range && span > 0 && min !== null && max !== null && (
        <View
          style={[
            styles.barPart,
            {
              backgroundColor: colours.accent,
              left: `${((min - range.low) / span) * 100}%`,
              right: `${((range.high - max) / span) * 100}%`,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingBottom: space.s,
  },
  row: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  name: { width: 88 },
  chance: { width: 46 },
  degrees: { width: 34, textAlign: 'right' },
  bar: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  barPart: { position: 'absolute', top: 0, bottom: 0, borderRadius: 3 },
});
