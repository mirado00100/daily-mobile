import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions } from 'react-native';

import { space, text } from '@/theme';

import { formatLeft, timeLeft, type Timer } from './timer';

/** The width of `hh:mm:ss`, in parts of its text size. */
const WIDTH = 4.5;

type Props = { timer: Timer; colour: string; ticking: boolean };

/** The time left, written again each time a second ends. */
export function TimeLeft({ timer, ...props }: Props) {
  const { clock } = timer;
  // A new start or pause reads the clock again at once.
  const key = clock.status === 'running' ? clock.endsAt : clock.status;
  return <Time key={key} timer={timer} {...props} />;
}

function Time({ timer, colour, ticking }: Props) {
  const room = useWindowDimensions().width - 2 * space.l;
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
      style={[
        text.counter,
        styles.time,
        { color: colour, fontSize: Math.min(text.counter.fontSize, room / WIDTH) },
      ]}
    >
      {formatLeft(timeLeft(timer, now))}
    </Text>
  );
}

const styles = StyleSheet.create({
  time: { fontVariant: ['tabular-nums'], textAlign: 'center' },
});
