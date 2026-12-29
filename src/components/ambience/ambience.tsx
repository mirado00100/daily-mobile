import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { Scene } from '@/theme';

import { createLoopingSound } from './looping-sound';

type Props = {
  scene: Scene;
  /** The person's choice. Turning it off stops the sound at once. */
  on: boolean;
  /** False where the sound doesn't belong: it then fades out. */
  heard: boolean;
};

/** The background sound of a sky. It draws nothing, and knows nothing about the screens. */
export function Ambience({ scene, on, heard }: Props) {
  const [sound] = useState(createLoopingSound);
  const open = useAppOpen();

  useEffect(() => {
    if (!on || !open) sound.stop();
    else if (heard) void sound.play(scene);
    else sound.fadeOut();
  }, [sound, scene, on, heard, open]);

  useEffect(() => () => sound.release(), [sound]);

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
