/**
 * The background sounds. To replace one, change its file in `assets/sounds` or its volume here:
 * nothing else depends on them. The end of a file must run into its start.
 */
import type { Scene } from '.';
import type { FocusTheme } from './focus-themes';

export type Sound = {
  /** What `require` gives for a bundled file. */
  file: number;
  /** From 0 to 1. */
  volume: number;
  /**
   * Whether the person starts it. It then plays in silent mode, goes on while the phone is locked,
   * and stops the music of other apps.
   */
  started?: boolean;
};

/** One for each sky. */
export const sounds: Record<Scene, Sound> = {
  day: { file: require('../../assets/sounds/day.wav'), volume: 0.15 },
  dusk: { file: require('../../assets/sounds/dusk.wav'), volume: 0.15 },
  cloudy: { file: require('../../assets/sounds/cloudy.wav'), volume: 0.2 },
  stormy: { file: require('../../assets/sounds/stormy.wav'), volume: 0.25 },
  night: { file: require('../../assets/sounds/night.wav'), volume: 0.1 },
};

const started = (file: number, volume: number): Sound => ({ file, volume, started: true });

/** One for each focus theme. */
export const focusSounds: Record<FocusTheme, Sound> = {
  blue: started(require('../../assets/sounds/focus-blue.wav'), 0.25),
  green: started(require('../../assets/sounds/focus-green.wav'), 0.2),
  yellow: started(require('../../assets/sounds/focus-yellow.wav'), 0.2),
  red: started(require('../../assets/sounds/focus-red.wav'), 0.25),
  black: started(require('../../assets/sounds/focus-black.wav'), 0.25),
  white: started(require('../../assets/sounds/focus-white.wav'), 0.06),
};

/** How long a sound takes to appear or disappear, in milliseconds. */
export const FADE_MS = 1500;
