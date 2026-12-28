import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Link } from '@/components/link';
import { SceneProvider, useColours } from '@/components/sky/scene-provider';
import { HILLS_HEIGHT, Sky } from '@/components/sky/sky';
import { TextButton } from '@/components/text-button';
import { useNow } from '@/hooks/use-now';
import { useStrings } from '@/i18n';
import { space, text } from '@/theme';

import { timeText } from './clock';
import { Days } from './days';
import { conditionNow, localTime, skyScene } from './forecast';
import { Hours } from './hours';
import { PlaceChips } from './place-chips';
import { PlaceResults } from './place-results';
import { PlaceSearch } from './place-search';
import { usePlaces } from './places-provider';
import { useWeather } from './use-weather';
import type { Weather } from './weather-api';

const ONE_HOUR = 60 * 60 * 1000;

type Props = { focused?: boolean };

/** The sky follows the weather of the selected place. */
export function WeatherScreen({ focused = true }: Props) {
  const { selected } = usePlaces();
  const { data: weather, isFetching, refetch } = useWeather(selected);
  const now = useNow();
  const usable = weather && conditionNow(weather, now) ? weather : null;

  return (
    <SceneProvider scene={usable && skyScene(usable, now)}>
      <Content
        weather={usable}
        now={now}
        loading={isFetching}
        onRetry={refetch}
        focused={focused}
      />
    </SceneProvider>
  );
}

type ContentProps = {
  weather: Weather | null;
  now: number;
  loading: boolean;
  onRetry: () => void;
  focused: boolean;
};

function Content({ weather, now, loading, onRetry, focused }: ContentProps) {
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
        ) : weather ? (
          <Days weather={weather} now={now} />
        ) : (
          <View>
            <Text style={[text.body, onPanel]}>{loading ? words.loading : words.loadFailed}</Text>
            {!loading && (
              <TextButton label={words.retry} colour={colours.onPanel} onPress={onRetry} />
            )}
          </View>
        )}
        <Credits weather={weather} now={now} />
      </ScrollView>
    </View>
  );
}

function Credits({ weather, now }: { weather: Weather | null; now: number }) {
  const colours = useColours();
  const { language, strings } = useStrings();
  const words = strings.weather;
  const isOld = weather !== null && now - Date.parse(weather.retrievedAt) > ONE_HOUR;

  return (
    <Text style={[text.small, styles.credits, { color: colours.panelSoft }]}>
      {isOld && `${words.updatedAt(timeText(localTime(weather, weather.retrievedAt), language))} `}
      {words.weatherCredit} <Link label="Open-Meteo" url="https://open-meteo.com/" />.{' '}
      {words.placesCredit} <Link label="GeoNames" url="https://www.geonames.org/" />.{' '}
      <Link label="CC BY 4.0" url="https://creativecommons.org/licenses/by/4.0/" />, {words.changed}
      .
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { paddingBottom: HILLS_HEIGHT, gap: space.m },
  side: { marginHorizontal: space.l },
  panel: { paddingHorizontal: space.l, paddingTop: space.m, paddingBottom: space.l },
  credits: { paddingTop: space.m },
});
