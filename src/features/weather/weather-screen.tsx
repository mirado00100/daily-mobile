import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SceneProvider, useColours } from '@/components/sky/scene-provider';
import { HILLS_HEIGHT, Sky } from '@/components/sky/sky';
import { TextButton } from '@/components/text-button';
import { useStrings } from '@/i18n';
import { space, text } from '@/theme';

import { Credits } from './credits';
import { Days } from './days';
import { Hours } from './hours';
import { PlaceChips } from './place-chips';
import { PlaceResults } from './place-results';
import { PlaceSearch } from './place-search';
import { usePlaces } from './places-provider';
import { useSelectedWeather } from './use-selected-weather';
import type { Weather } from './weather-api';

type Props = { focused?: boolean };

/** The sky follows the weather of the selected place. */
export function WeatherScreen({ focused = true }: Props) {
  const { weather, forecast, scene, now, loading, retrying, retry } = useSelectedWeather();

  return (
    <SceneProvider scene={scene}>
      <Content
        weather={weather}
        forecast={forecast}
        now={now}
        loading={loading}
        retrying={retrying}
        onRetry={retry}
        focused={focused}
      />
    </SceneProvider>
  );
}

type ContentProps = {
  weather: Weather | null;
  forecast: Weather | null;
  now: number;
  loading: boolean;
  retrying: boolean;
  onRetry: () => void;
  focused: boolean;
};

function Content({ weather, forecast, now, loading, retrying, onRetry, focused }: ContentProps) {
  const colours = useColours();
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const { add } = usePlaces();
  const [search, setSearch] = useState('');

  const words = strings.weather;
  const searching = search.trim().length > 0;
  const onPanel = { color: colours.onPanel };

  return (
    <View style={[styles.screen, { backgroundColor: colours.panel }]}>
      {focused && <StatusBar style={colours.statusBar} />}
      <View style={[styles.top, { paddingTop: insets.top + space.m }]}>
        <Sky colours={colours} moving={focused} />
        <PlaceSearch value={search} onChange={setSearch} />
        {!searching && (
          <>
            <PlaceChips />
            {weather && (
              <>
                <Text
                  accessibilityRole="header"
                  style={[text.title, styles.side, { color: colours.onSky }]}
                >
                  {words.hourly}
                </Text>
                <Hours weather={weather} now={now} />
              </>
            )}
          </>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.panel}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        bounces={false}
        overScrollMode="never"
      >
        {searching ? (
          <PlaceResults
            search={search}
            onPick={(place) => {
              Keyboard.dismiss();
              add(place);
              setSearch('');
            }}
          />
        ) : (
          <>
            {!weather && (
              <View>
                <Text style={[text.body, onPanel]}>
                  {loading ? words.loading : words.loadFailed}
                </Text>
                {!loading && (
                  <TextButton
                    label={words.retry}
                    colour={colours.onPanel}
                    disabled={retrying}
                    onPress={onRetry}
                  />
                )}
              </View>
            )}
            {forecast && <Days weather={forecast} now={now} />}
          </>
        )}
        <Credits weather={forecast} now={now} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { paddingBottom: HILLS_HEIGHT, gap: space.m },
  side: { marginHorizontal: space.l },
  panel: { paddingHorizontal: space.l, paddingTop: space.m, paddingBottom: space.l },
});
