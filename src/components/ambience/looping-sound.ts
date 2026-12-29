import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import type { Scene } from '@/theme';
import { FADE_MS, sounds } from '@/theme/sounds';

const STEP_MS = 50;

/** Respects silent mode, and leaves the person's own music alone. */
const setMode = () =>
  setAudioModeAsync({
    playsInSilentMode: false,
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
  });

/** Plays one sound at a time. The app works without sound, so a failure is not an error for the person. */
export function createLoopingSound() {
  let current: { scene: Scene; player: AudioPlayer } | null = null;
  let mode: Promise<void> | null = null;
  /** The latest request. Setting the audio mode takes time, and the request may change meanwhile. */
  let wanted: Scene | null = null;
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

  const start = (scene: Scene) => {
    const { file, volume } = sounds[scene];
    const player = current?.player ?? createAudioPlayer(file);
    if (!current) {
      player.loop = true;
      player.volume = 0;
      current = { scene, player };
    }
    player.play();
    fadeTo(volume, player);
  };

  return {
    async play(scene: Scene) {
      wanted = scene;
      try {
        await (mode ??= setMode());
      } catch (error) {
        // Without the mode, the sound could play on a silent phone.
        mode = null;
        console.warn('Background sounds are not available', error);
        return;
      }
      if (wanted !== scene) return;
      attempt(() => {
        if (!current || current.scene === scene) return start(scene);
        fadeTo(0, current.player, () => {
          release();
          start(scene);
        });
      });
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
