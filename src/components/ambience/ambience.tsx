import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { Sound } from '@/theme/sounds';

import { createLoopingSound } from './looping-sound';

type Props = {
  sound: Sound;
  /** The person's choice. Turning it off stops the sound at once. */
  on: boolean;
  /** False where the sound doesn't belong: it then fades out. */
  heard: boolean;
  /** What the phone shows on the lock screen, for a sound that the person started. */
  title?: string;
  /** Called regularly while such a sound plays. Timers stop in the background, and this doesn't. */
  onPlaying?: () => void;
};

/** The background sound of the app. It draws nothing, and knows nothing about the screens. */
export function Ambience({ sound, on, heard, title, onPlaying }: Props) {
  const [player] = useState(createLoopingSound);
  // A started sound doesn't depend on the app being open. Returning to the app must not play it
  // again either: the person may have paused it from the lock screen.
  const open = useAppOpen();
  const allowed = open || sound.started === true;

  useEffect(() => player.describe(title, onPlaying), [player, title, onPlaying]);

  useEffect(() => player.hide(!open), [player, open]);

  useEffect(() => {
    if (!on || !allowed) player.stop();
    else if (heard) void player.play(sound);
    else player.fadeOut();
  }, [player, sound, on, heard, allowed]);

  useEffect(() => () => player.release(), [player]);

  return null;
}

/** On iOS the app is also "inactive" under a notification or the control centre, where the sound goes on. */
function useAppOpen(): boolean {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) =>
      setOpen(state !== 'background'),
    );
    return () => subscription.remove();
  }, []);
  return open;
}
