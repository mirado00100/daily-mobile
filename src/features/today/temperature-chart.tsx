import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Icon, type IconName } from '@/components/icon';
import { useColours } from '@/components/sky/scene-provider';
import { chartStrength, space, text } from '@/theme';

import { curve } from './curve';

const STEP = 54;
const HEIGHT = 96;
const LABEL_HEIGHT = 24;
const SIZE = { step: STEP, top: LABEL_HEIGHT + space.s, bottom: HEIGHT - space.l };

export type ChartHour = {
  key: string;
  label: string;
  temperature: number | null;
  temperatureText: string;
  icon: IconName;
  rainText: string;
  /** The whole hour in words, for screen readers. */
  spoken: string;
};

/** The first hour is the current one. */
export function TemperatureChart({ hours }: { hours: ChartHour[] }) {
  const colours = useColours();
  const { heights, line } = curve(
    hours.map((hour) => hour.temperature),
    SIZE,
  );
  const width = hours.length * STEP;
  const known = heights.flatMap((height, index) => (height === null ? [] : [(index + 0.5) * STEP]));
  const now = heights[0];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      overScrollMode="never"
    >
      <Svg width={width} height={HEIGHT} style={styles.drawing}>
        {line && (
          <>
            <Path
              d={`${line}V${HEIGHT}H${known[0]}z`}
              fill={colours.accent}
              opacity={chartStrength}
            />
            <Path
              d={line}
              fill="none"
              stroke={colours.accent}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </>
        )}
        {typeof now === 'number' && <Circle cx={STEP / 2} cy={now} r={6} fill={colours.accent} />}
      </Svg>
      {hours.map((hour, index) => (
        <View key={hour.key} accessible accessibilityLabel={hour.spoken} style={styles.hour}>
          <Text
            maxFontSizeMultiplier={1.2}
            style={[
              text.strong,
              styles.temperature,
              {
                color: colours.onPanel,
                top: (heights[index] ?? SIZE.bottom) - LABEL_HEIGHT - space.s,
              },
            ]}
          >
            {hour.temperatureText}
          </Text>
          <Icon name={hour.icon} colour={colours.onPanel} size={22} />
          <Text maxFontSizeMultiplier={1.3} style={[text.small, { color: colours.panelRain }]}>
            {hour.rainText}
          </Text>
          <Text
            maxFontSizeMultiplier={1.3}
            style={[text.small, { color: index === 0 ? colours.onPanel : colours.panelSoft }]}
          >
            {hour.label}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  strip: { flexGrow: 0, marginHorizontal: -space.l },
  drawing: { position: 'absolute', top: 0, left: 0 },
  hour: { width: STEP, paddingTop: HEIGHT + space.xs, alignItems: 'center', gap: space.xs },
  temperature: { position: 'absolute', lineHeight: LABEL_HEIGHT },
});
