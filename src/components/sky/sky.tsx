import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { sceneStrength, type Colours } from '@/theme';

/** Height of the hills. Content above the background must end before them. */
export const HILLS_HEIGHT = 44;

const DRIFT = 45;
const DRIFT_MS = 45_000;
const STARS = [
  [60, 12],
  [85, 34],
  [92, 58],
  [72, 78],
  [15, 86],
  [40, 90],
] as const;

type Props = { colours: Colours; moving: boolean };

/** A quiet sky that fills its parent. The drawings never change: only the cloud's position moves. */
export function Sky({ colours, moving }: Props) {
  return (
    <View
      style={styles.fill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height="100%" style={styles.fill}>
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colours.skyTop} />
            <Stop offset="1" stopColor={colours.skyLow} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
        <G opacity={sceneStrength}>
          {STARS.map(([x, y]) => (
            <Circle key={x} cx={`${x}%`} cy={`${y}%`} r={1.4} fill={colours.star} />
          ))}
        </G>
      </Svg>
      <Cloud colour={colours.cloud} moving={moving} />
      <Svg style={styles.hills} viewBox="0 0 390 44" preserveAspectRatio="none">
        <G opacity={sceneStrength}>
          <Path d="M0 14C60 4 120 6 180 14S310 2 390 12V44H0z" fill={colours.ridgeFar} />
          <Path d="M0 26C70 24 130 14 210 16S330 28 390 22V44H0z" fill={colours.ridge} />
        </G>
        <Path d="M0 32C90 18 150 42 230 36S340 20 390 30V44H0z" fill={colours.panel} />
      </Svg>
    </View>
  );
}

function Cloud({ colour, moving }: { colour: string; moving: boolean }) {
  const drift = useSharedValue(-DRIFT);

  useEffect(() => {
    if (!moving) return;
    // Reanimated keeps this still when the phone is set to reduce motion.
    drift.set(
      withRepeat(
        withTiming(DRIFT, { duration: DRIFT_MS, easing: Easing.inOut(Easing.quad) }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(drift);
  }, [drift, moving]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: drift.get() }] }));

  return (
    <Animated.View style={[styles.cloud, style]}>
      <Svg width={112} height={54} viewBox="0 0 148 72">
        <Path
          d="M24 70a22 22 0 0 1 3-44 34 34 0 0 1 63-8 27 27 0 0 1 41 16 18 18 0 0 1 5 36z"
          fill={colour}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', inset: 0, overflow: 'hidden' },
  cloud: { position: 'absolute', top: 36, right: 24, opacity: sceneStrength },
  hills: { position: 'absolute', left: 0, right: 0, bottom: -1, height: HILLS_HEIGHT },
});
