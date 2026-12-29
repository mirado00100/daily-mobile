import { usePathname } from 'expo-router';

import { Ambience } from '@/components/ambience/ambience';
import { SceneProvider, useScene } from '@/components/sky/scene-provider';
import { useFocus, useFocusRunning, useFocusSound } from '@/features/focus/focus-provider';
import { useSelectedWeather } from '@/features/weather/use-selected-weather';
import { useStrings } from '@/i18n';
import { sounds } from '@/theme/sounds';

import { useSounds } from './sounds-provider';

/** The screens that show the sky of the weather. */
const SKY_SCREENS = ['/', '/weather'];

/** One sound for the whole app: the one of a focus session, or else the one of the sky. */
export function AppAmbience() {
  const { scene } = useSelectedWeather();
  return (
    <SceneProvider scene={scene}>
      <SceneAmbience />
    </SceneProvider>
  );
}

function SceneAmbience() {
  const { on } = useSounds();
  const onSky = SKY_SCREENS.includes(usePathname());
  const skySound = sounds[useScene()];
  const { catchUp } = useFocus();
  const { strings } = useStrings();
  const focusSound = useFocusSound();
  // A break is silent, even where the sky would be heard.
  const focusRunning = useFocusRunning();

  return focusSound ? (
    <Ambience sound={focusSound} on heard title={strings.tabs.focus} onPlaying={catchUp} />
  ) : (
    <Ambience sound={skySound} on={on} heard={onSky && !focusRunning} />
  );
}
