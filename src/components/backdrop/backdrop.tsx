import { useEffect, useId } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { sceneStrength } from '@/theme';
import { darkView, focusThemes, type FocusTheme } from '@/theme/focus-themes';

import { drawings, type Layer } from './shapes';

const DRIFT = 24;
const DARKEN_MS = 1_200;

type Props = {
  theme: FocusTheme;
  moving: boolean;
  /** Keeps the image, much darker, so that what is written on it stands out. */
  dark: boolean;
};

/** The image of a focus theme. It fills its parent, and knows nothing about the screens. */
export function Backdrop({ theme, moving, dark }: Props) {
  const gradient = useId();
  const { width, height } = useWindowDimensions();
  const colours = focusThemes[theme];
  const { sun, layers } = drawings[theme];

  return (
    <View
      style={[styles.fill, { backgroundColor: colours.low }]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height="100%" style={styles.fill}>
        <Defs>
          <LinearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colours.top} />
            <Stop offset="1" stopColor={colours.low} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradient})`} />
        {sun && (
          <Circle
            cx={sun.x * width}
            cy={sun.y * height}
            r={sun.radius}
            fill={colours.light}
            opacity={sceneStrength}
          />
        )}
      </Svg>
      {layers.map((layer) => (
        <Drifting
          key={`${theme} ${layer.colour}`}
          layer={layer}
          colour={colours[layer.colour]}
          moving={moving}
        />
      ))}
      <Shade dark={dark} />
    </View>
  );
}

/** Wider than the screen, so that its sides are never seen. */
function Drifting({ layer, colour, moving }: { layer: Layer; colour: string; moving: boolean }) {
  const { path, height, driftMs } = layer;
  const drift = useSharedValue(-DRIFT);

  useEffect(() => {
    if (!moving || !driftMs) return;
    // It goes back and forth from where it starts, which must be one of the sides.
    drift.set(-DRIFT);
    // Reanimated keeps this still when the phone is set to reduce motion.
    drift.set(
      withRepeat(
        withTiming(DRIFT, { duration: driftMs, easing: Easing.inOut(Easing.quad) }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(drift);
  }, [drift, driftMs, moving]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: drift.get() }] }));

  return (
    <Animated.View style={[styles.layer, { height: `${height * 100}%` }, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 100" preserveAspectRatio="none">
        <Path d={path} fill={colour} />
      </Svg>
    </Animated.View>
  );
}

function Shade({ dark }: { dark: boolean }) {
  const strength = useSharedValue(0);
  useEffect(() => {
    strength.set(withTiming(dark ? darkView.strength : 0, { duration: DARKEN_MS }));
  }, [strength, dark]);
  const style = useAnimatedStyle(() => ({ opacity: strength.get() }));
  return <Animated.View style={[styles.fill, { backgroundColor: darkView.shade }, style]} />;
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', inset: 0, overflow: 'hidden' },
  layer: { position: 'absolute', left: -DRIFT, right: -DRIFT, bottom: -1 },
});
