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
};

/** The background sound of the app. It draws nothing, and knows nothing about the screens. */
export function Ambience({ sound, on, heard }: Props) {
  const [player] = useState(createLoopingSound);
  const open = useAppOpen();

  useEffect(() => {
    if (!on || !open) player.stop();
    else if (heard) void player.play(sound);
    else player.fadeOut();
  }, [player, sound, on, heard, open]);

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
