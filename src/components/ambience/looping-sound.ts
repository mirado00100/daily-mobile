import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { FADE_MS, type Sound } from '@/theme/sounds';

const STEP_MS = 50;

/** Unless the person started the sound, respects silent mode and leaves their own music alone. */
const setMode = (started: boolean) =>
  setAudioModeAsync({
    playsInSilentMode: started,
    // The control on the lock screen needs the sound to be the only one.
    interruptionMode: started ? 'doNotMix' : 'mixWithOthers',
    shouldPlayInBackground: started,
  });

/** Plays one sound at a time. The app works without sound, so a failure is not an error for the person. */
export function createLoopingSound() {
  let current: { sound: Sound; player: AudioPlayer } | null = null;
  let mode: { started: boolean; set: Promise<void> } | null = null;
  /** The latest request. Setting the audio mode takes time, and the request may change meanwhile. */
  let wanted: Sound | null = null;
  let fade: ReturnType<typeof setInterval> | undefined;
  let finishFade: (() => void) | undefined;
  /** Timers stop while the app is in the background, so nothing can fade there. */
  let hidden = false;
  let title: string | undefined;
  let onPlaying: (() => void) | undefined;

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
    const finish = () => {
      clearInterval(fade);
      finishFade = undefined;
      player.volume = volume;
      whenDone?.();
    };
    if (hidden) return finish();
    const from = player.volume;
    const start = Date.now();
    finishFade = () => attempt(finish);
    fade = setInterval(
      () =>
        attempt(() => {
          const part = Math.min((Date.now() - start) / FADE_MS, 1);
          if (part === 1) finish();
          else player.volume = from + (volume - from) * part;
        }),
      STEP_MS,
    );
  };

  const release = () => {
    clearInterval(fade);
    finishFade = undefined;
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
      if (sound.started) {
        player.setActiveForLockScreen(true, { title });
        player.addListener('playbackStatusUpdate', () => onPlaying?.());
      }
    }
    player.play();
    fadeTo(sound.volume, player);
  };

  const begin = async (sound: Sound) => {
    const { started = false } = sound;
    if (mode?.started !== started) mode = { started, set: setMode(started) };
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
    /** `playing` is called regularly while a started sound plays, even in the background. */
    describe(name: string | undefined, playing: (() => void) | undefined) {
      title = name;
      onPlaying = playing;
    },
    hide(next: boolean) {
      hidden = next;
      if (hidden) finishFade?.();
    },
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
      if (!current) return;
      const { player, sound } = current;
      // Pausing would leave its control on the lock screen.
      attempt(() => fadeTo(0, player, () => (sound.started ? release() : player.pause())));
    },
    stop() {
      wanted = null;
      clearInterval(fade);
      finishFade = undefined;
      if (current?.sound.started) return release();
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
