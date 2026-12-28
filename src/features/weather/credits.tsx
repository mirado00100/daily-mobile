import { StyleSheet, Text } from 'react-native';

import { Link } from '@/components/link';
import { useColours } from '@/components/sky/scene-provider';
import { useStrings } from '@/i18n';
import { space, text } from '@/theme';

import { timeText } from './clock';
import { localTime } from './forecast';
import type { Weather } from './weather-api';

const ONE_HOUR = 60 * 60 * 1000;

/** The licences ask for these links next to the weather and the places. */
export function Credits({ weather, now }: { weather: Weather | null; now: number }) {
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

const styles = StyleSheet.create({ credits: { paddingTop: space.m } });
