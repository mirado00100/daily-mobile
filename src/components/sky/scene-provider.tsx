import { createContext, use, type ReactNode } from 'react';

import { useNow } from '@/hooks/use-now';
import { scenes, type Colours, type Scene } from '@/theme';

import { sceneAt } from './scene';

const SceneContext = createContext<Scene>('day');

/** Sets the colours of everything inside. Without a scene, they follow the phone's clock. */
export function SceneProvider({ scene, children }: { scene?: Scene | null; children: ReactNode }) {
  const now = useNow();
  return <SceneContext value={scene ?? sceneAt(new Date(now).getHours())}>{children}</SceneContext>;
}

export const useScene = (): Scene => use(SceneContext);

export const useColours = (): Colours => scenes[useScene()];
