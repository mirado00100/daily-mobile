import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space, text } from '@/theme';

import { formatLeft, timeLeft, type Timer } from './timer';

/** The width of `hh:mm:ss`, in parts of its text size. */
const WIDTH = 4.5;

/** The least width for the controls on one row. Half of a split screen is wide too, but too narrow. */
const ROW = 560;

export const isSideways = ({ width, height }: { width: number; height: number }) =>
  width > height && width >= ROW;

type Space = {
  width: number;
  height: number;
  /** What the camera takes on one side, left free on both so that the time stays in the middle. */
  side: number;
  /** Nothing else needs the room. */
  alone: boolean;
};

/** As large as the width allows. On a phone held sideways, the height is the limit. */
export function counterSize({ width, height, side, alone }: Space): number {
  const most = isSideways({ width, height })
    ? height * (alone ? 0.42 : 0.2)
    : text.counter.fontSize;
  return Math.min(most, (width - 2 * (space.l + side)) / WIDTH);
}

type Props = { timer: Timer; colour: string; ticking: boolean; alone?: boolean };

/** The time left, written again each time a second ends. */
export function TimeLeft({ timer, ...props }: Props) {
  const { clock } = timer;
  // A new start or pause reads the clock again at once.
  const key = clock.status === 'running' ? clock.endsAt : clock.status;
  return <Time key={key} timer={timer} {...props} />;
}

function Time({ timer, colour, ticking, alone = false }: Props) {
  const { width, height } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const fontSize = counterSize({ width, height, side: Math.max(left, right), alone });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!ticking || timer.clock.status !== 'running') return;
    let timeout: ReturnType<typeof setTimeout>;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      timeout = setTimeout(tick, timeLeft(timer, time) % 1_000 || 1_000);
    };
    tick();
    return () => clearTimeout(timeout);
  }, [timer, ticking]);

  return (
    <Text
      accessibilityRole="timer"
      numberOfLines={1}
      maxFontSizeMultiplier={1}
      style={[text.counter, styles.time, { color: colour, fontSize }]}
    >
      {formatLeft(timeLeft(timer, now))}
    </Text>
  );
}

const styles = StyleSheet.create({
  time: { fontVariant: ['tabular-nums'], textAlign: 'center' },
});
