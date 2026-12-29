import { usePathname } from 'expo-router';

import { Ambience } from '@/components/ambience/ambience';
import { SceneProvider, useScene } from '@/components/sky/scene-provider';
import { useSelectedWeather } from '@/features/weather/use-selected-weather';

import { useSounds } from './sounds-provider';

/** The screens that show the sky of the weather. */
const HEARD_ON = ['/', '/weather'];

/** One sound for the whole app, so that it goes on from one screen to the next. */
export function WeatherAmbience() {
  const { scene } = useSelectedWeather();
  return (
    <SceneProvider scene={scene}>
      <SceneAmbience />
    </SceneProvider>
  );
}

function SceneAmbience() {
  const { on } = useSounds();
  return <Ambience scene={useScene()} on={on} heard={HEARD_ON.includes(usePathname())} />;
}
