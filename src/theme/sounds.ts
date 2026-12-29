/**
 * The background sound of each sky. To replace one, change its file in `assets/sounds` or its volume
 * here: nothing else depends on them. The end of a file must run into its start.
 */
import type { Scene } from '.';

type Sound = {
  /** What `require` gives for a bundled file. */
  file: number;
  /** From 0 to 1. */
  volume: number;
};

export const sounds: Record<Scene, Sound> = {
  day: { file: require('../../assets/sounds/day.wav'), volume: 0.15 },
  dusk: { file: require('../../assets/sounds/dusk.wav'), volume: 0.15 },
  cloudy: { file: require('../../assets/sounds/cloudy.wav'), volume: 0.2 },
  stormy: { file: require('../../assets/sounds/stormy.wav'), volume: 0.25 },
  night: { file: require('../../assets/sounds/night.wav'), volume: 0.1 },
};

/** How long a sound takes to appear or disappear, in milliseconds. */
export const FADE_MS = 1500;
