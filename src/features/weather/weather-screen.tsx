import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SettingsButton } from '@/components/settings-button';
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

type Props = { openSettings: () => void; focused?: boolean };

/** The sky follows the weather of the selected place. */
export function WeatherScreen({ openSettings, focused = true }: Props) {
  const selected = useSelectedWeather();
  return (
    <SceneProvider scene={selected.scene}>
      <Content {...selected} openSettings={openSettings} focused={focused} />
    </SceneProvider>
  );
}

type ContentProps = Required<Props> & ReturnType<typeof useSelectedWeather>;

function Content({
  weather,
  forecast,
  now,
  loading,
  retrying,
  retry,
  openSettings,
  focused,
}: ContentProps) {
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
        <View style={styles.header}>
          <PlaceSearch value={search} onChange={setSearch} />
          <SettingsButton onPress={openSettings} />
        </View>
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
                    label={strings.retry}
                    colour={colours.onPanel}
                    disabled={retrying}
                    onPress={retry}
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
  header: { flexDirection: 'row', marginHorizontal: space.l },
  side: { marginHorizontal: space.l },
  panel: { paddingHorizontal: space.l, paddingTop: space.m, paddingBottom: space.l },
});
