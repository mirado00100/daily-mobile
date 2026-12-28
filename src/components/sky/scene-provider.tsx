import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { scenes, type Colours, type Scene } from '@/theme';

import { sceneAt } from './scene';

const sceneNow = () => sceneAt(new Date().getHours());

const SceneContext = createContext<Scene>('day');

/** Follows the phone's clock. The sky is checked again each time the app comes back. */
export function SceneProvider({ children }: { children: ReactNode }) {
  const [scene, setScene] = useState(sceneNow);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setScene(sceneNow());
    });
    return () => subscription.remove();
  }, []);

  return <SceneContext value={scene}>{children}</SceneContext>;
}

export const useColours = (): Colours => scenes[use(SceneContext)];
