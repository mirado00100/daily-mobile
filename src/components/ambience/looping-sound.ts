import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { FADE_MS, type Sound } from '@/theme/sounds';

const STEP_MS = 50;

/** Respects silent mode unless told otherwise, and leaves the person's own music alone. */
const setMode = (inSilentMode: boolean) =>
  setAudioModeAsync({
    playsInSilentMode: inSilentMode,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
  });

/** Plays one sound at a time. The app works without sound, so a failure is not an error for the person. */
export function createLoopingSound() {
  let current: { sound: Sound; player: AudioPlayer } | null = null;
  let mode: { inSilentMode: boolean; set: Promise<void> } | null = null;
  /** The latest request. Setting the audio mode takes time, and the request may change meanwhile. */
  let wanted: Sound | null = null;
  let fade: ReturnType<typeof setInterval> | undefined;

  const attempt = (action: () => void) => {
    try {
      action();
    } catch (error) {
      clearInterval(fade);
      console.warn('A background sound could not be played', error);
    }
  };

  const fadeTo = (volume: number, player: AudioPlayer, whenDone?: () => void) => {
    clearInterval(fade);
    const from = player.volume;
    const start = Date.now();
    fade = setInterval(
      () =>
        attempt(() => {
          const part = Math.min((Date.now() - start) / FADE_MS, 1);
          player.volume = from + (volume - from) * part;
          if (part < 1) return;
          clearInterval(fade);
          whenDone?.();
        }),
      STEP_MS,
    );
  };

  const release = () => {
    clearInterval(fade);
    const player = current?.player;
    current = null;
    if (!player) return;
    attempt(() => {
      // Removing a player doesn't stop it.
      player.pause();
      player.remove();
      player.release();
    });
  };

  const start = (sound: Sound) => {
    const player = current?.player ?? createAudioPlayer(sound.file);
    if (!current) {
      player.loop = true;
      player.volume = 0;
      current = { sound, player };
    }
    player.play();
    fadeTo(sound.volume, player);
  };

  const begin = async (sound: Sound) => {
    const { inSilentMode = false } = sound;
    if (mode?.inSilentMode !== inSilentMode) mode = { inSilentMode, set: setMode(inSilentMode) };
    try {
      await mode.set;
    } catch (error) {
      // Without the mode, the sound could play on a silent phone.
      mode = null;
      console.warn('Background sounds are not available', error);
      return;
    }
    if (wanted === sound) attempt(() => start(sound));
  };

  return {
    async play(sound: Sound) {
      wanted = sound;
      if (!current || current.sound === sound) return begin(sound);
      const { player } = current;
      attempt(() =>
        fadeTo(0, player, () => {
          release();
          void begin(sound);
        }),
      );
    },
    fadeOut() {
      wanted = null;
      const player = current?.player;
      if (player) attempt(() => fadeTo(0, player, () => player.pause()));
    },
    stop() {
      wanted = null;
      clearInterval(fade);
      const player = current?.player;
      if (!player) return;
      attempt(() => {
        player.pause();
        player.volume = 0;
      });
    },
    release() {
      wanted = null;
      release();
    },
  };
}
