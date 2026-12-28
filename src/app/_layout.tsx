import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { SceneProvider, useColours } from '@/components/sky/scene-provider';
import { PreferencesProvider } from '@/features/currency/preferences';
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
        <PreferencesProvider>
          <Screens />
        </PreferencesProvider>
      </SceneProvider>
    </QueryClientProvider>
  );
}

function Screens() {
  const colours = useColours();
  return (
    <>
      <StatusBar style={colours.statusBar} />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colours.panel } }}
      />
    </>
  );
}
