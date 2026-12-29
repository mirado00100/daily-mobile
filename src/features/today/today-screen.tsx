import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Link } from '@/components/link';
import { SceneProvider, useColours } from '@/components/sky/scene-provider';
import { SkyPage } from '@/components/sky/sky-page';
import { TextButton } from '@/components/text-button';
import { useAlerts } from '@/features/alerts/use-alerts';
import { formatAmount } from '@/features/currency/amount';
import { unitOf } from '@/features/currency/currencies';
import { usePreferences } from '@/features/currency/preferences';
import { referenceRates } from '@/features/currency/reference-rates';
import { useRates } from '@/features/currency/use-rates';
import { hourText, timeText } from '@/features/weather/clock';
import { iconFor } from '@/features/weather/condition';
import { Credits } from '@/features/weather/credits';
import { conditionNow, isNight, localTime, upcomingHours } from '@/features/weather/forecast';
import { chanceText, degreesText } from '@/features/weather/numbers';
import { placeName } from '@/features/weather/place-name';
import { spokenHour } from '@/features/weather/spoken';
import { useSelectedWeather } from '@/features/weather/use-selected-weather';
import type { Weather } from '@/features/weather/weather-api';
import { useStrings } from '@/i18n';
import { formatDay, formatWeekday } from '@/i18n/format-day';
import { space, text, touchTarget } from '@/theme';

import { AlertRow } from './alert-row';
import { Row } from './row';
import { TemperatureChart, type ChartHour } from './temperature-chart';
import { capitalised, headlineText, nowText } from './today-words';

const HOURS_SHOWN = 24;
/** Android already ends the page above the tab bar. On iOS the tab bar is drawn over the page. */
const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 64 : 0;

type Props = {
  open: Record<'weather' | 'currency' | 'alerts' | 'settings', () => void>;
  focused?: boolean;
};

export function TodayScreen({ open, focused = true }: Props) {
  const selected = useSelectedWeather();
  return (
    <SceneProvider scene={selected.scene}>
      <Content {...selected} open={open} focused={focused} />
    </SceneProvider>
  );
}

type ContentProps = Required<Props> & ReturnType<typeof useSelectedWeather>;

function Content({ place, weather, now, loading, retrying, retry, open, focused }: ContentProps) {
  const colours = useColours();
  const insets = useSafeAreaInsets();
  const { language, strings } = useStrings();
  const { status } = useAlerts(place, now);

  const words = strings.today;
  const onSky = { color: colours.onSky };
  const name = placeName(place, strings);
  const at = weather && localTime(weather, now);
  const alertRow = <AlertRow status={status} onPress={open.alerts} />;

  return (
    <SkyPage
      focused={focused}
      bottomInset={TAB_BAR_HEIGHT && TAB_BAR_HEIGHT + insets.bottom}
      top={
        <>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={words.place(name)}
              onPress={open.weather}
              style={styles.place}
            >
              <Text numberOfLines={1} style={[text.title, styles.placeName, onSky]}>
                {name}
              </Text>
              <Icon name="down" colour={colours.onSky} size={20} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={words.settings}
              onPress={open.settings}
              style={styles.settings}
            >
              <Icon name="settings" colour={colours.onSky} />
            </Pressable>
          </View>
          {weather && at ? (
            <>
              <Text style={[text.body, onSky]}>
                {capitalised(formatWeekday(at.date, language))}, {timeText(at, language)}
              </Text>
              <Text
                accessibilityRole="header"
                maxFontSizeMultiplier={1.3}
                style={[text.headline, onSky]}
              >
                {headlineText(weather, now, strings, language) ??
                  strings.weather.conditions.unknown}
              </Text>
              <Text style={[text.body, onSky]}>{nowText(weather, now, strings)}</Text>
            </>
          ) : (
            <>
              <Text style={[text.title, onSky]}>
                {loading ? strings.weather.loading : strings.weather.loadFailed}
              </Text>
              {!loading && (
                <TextButton
                  label={strings.weather.retry}
                  colour={colours.onSky}
                  disabled={retrying}
                  onPress={retry}
                />
              )}
            </>
          )}
        </>
      }
    >
      {status.kind === 'active' && alertRow}
      {weather && <HourlyChart weather={weather} now={now} />}
      {status.kind !== 'active' && alertRow}
      <Money onPress={open.currency} />
      <Credits weather={weather} now={now} />
    </SkyPage>
  );
}

function HourlyChart({ weather, now }: { weather: Weather; now: number }) {
  const colours = useColours();
  const { language, strings } = useStrings();
  const words = strings.weather;

  const hours = upcomingHours(weather, now)
    .slice(0, HOURS_SHOWN)
    .map((hour, index): ChartHour => {
      const isNow = index === 0;
      const { temperature, condition } = (isNow && conditionNow(weather, now)) || hour;
      const time = hourText(localTime(weather, hour.time).hour, language);
      return {
        key: hour.time,
        label: isNow ? words.now : time,
        temperature,
        temperatureText: degreesText(temperature),
        icon: iconFor(condition, isNight(weather, isNow ? now : Date.parse(hour.time))),
        rainText: chanceText(hour.precipitationChance, language),
        spoken: spokenHour(
          isNow ? words.spoken.now : time,
          { ...hour, temperature, condition },
          strings,
          language,
        ),
      };
    });

  return (
    <View style={styles.chart}>
      <Text accessibilityRole="header" style={[text.strong, { color: colours.onPanel }]}>
        {strings.today.hourly}
      </Text>
      <TemperatureChart hours={hours} />
    </View>
  );
}

function Money({ onPress }: { onPress: () => void }) {
  const colours = useColours();
  const { language, strings } = useStrings();
  const preferences = usePreferences();
  const { data } = useRates();
  if (!data) return null;

  return (
    <>
      {referenceRates(preferences, data.euroRates).map((rate) => (
        <Row
          key={rate.of}
          label={strings.today.one(strings.currency.names[rate.of])}
          onPress={onPress}
        >
          <Text style={[text.value, styles.figures, { color: colours.onPanel }]}>
            {`${formatAmount(rate.value, language)} ${unitOf(rate.in)}`}
          </Text>
        </Row>
      ))}
      <Text
        style={[
          text.small,
          styles.source,
          { color: colours.panelSoft, borderTopColor: colours.panelLine },
        ]}
      >
        {strings.currency.ratesOf(formatDay(data.date, language))} {strings.currency.source}{' '}
        <Link label={data.source.name} url={data.source.url} />
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  place: {
    flexShrink: 1,
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  placeName: { flexShrink: 1 },
  settings: {
    width: touchTarget,
    height: touchTarget,
    marginRight: -space.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  source: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space.m },
  chart: { gap: space.xs, paddingBottom: space.m },
  figures: { fontVariant: ['tabular-nums'] },
});
