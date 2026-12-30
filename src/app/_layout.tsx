import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { SceneProvider, useColours } from '@/components/sky/scene-provider';
import { AppAmbience } from '@/features/ambience/app-ambience';
import { SoundsProvider } from '@/features/ambience/sounds-provider';
import { PreferencesProvider } from '@/features/currency/preferences';
import { FocusNotifier } from '@/features/focus/focus-notifier';
import { FocusProvider } from '@/features/focus/focus-provider';
import { PlacesProvider } from '@/features/weather/places-provider';
import { LanguageProvider } from '@/i18n/language-provider';
import { useOrientation } from '@/hooks/use-orientation';
import { fontFiles } from '@/theme/font-files';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts(fontFiles);
  const ready = fontsLoaded || fontsError !== null;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  // Old data is refreshed when the person comes back to the app.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) =>
      focusManager.setFocused(state === 'active'),
    );
    return () => subscription.remove();
  }, []);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <SceneProvider>
        <LanguageProvider>
          <PreferencesProvider>
            <PlacesProvider>
              <SoundsProvider>
                <FocusProvider>
                  <AppAmbience />
                  <Screens />
                  {/* After the screens, because it may open one of them at once. */}
                  <FocusNotifier />
                </FocusProvider>
              </SoundsProvider>
            </PlacesProvider>
          </PreferencesProvider>
        </LanguageProvider>
      </SceneProvider>
    </QueryClientProvider>
  );
}

function Screens() {
  const colours = useColours();
  const orientation = useOrientation();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colours.panel },
        orientation,
      }}
    />
  );
}
