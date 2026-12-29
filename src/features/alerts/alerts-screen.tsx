import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccentButton } from '@/components/accent-button';
import { Icon } from '@/components/icon';
import { Link } from '@/components/link';
import { SceneProvider, useColours } from '@/components/sky/scene-provider';
import { SkyPage } from '@/components/sky/sky-page';
import { TextButton } from '@/components/text-button';
import { placeName } from '@/features/weather/place-name';
import { useSelectedWeather } from '@/features/weather/use-selected-weather';
import { useStrings } from '@/i18n';
import { space, text, touchTarget, type Scene } from '@/theme';

import type { AlertStatus } from './alert-status';
import { AlertBody, AlertSummary } from './alert-text';
import { useDateTimeText } from './use-date-time-text';
import { useAlerts } from './use-alerts';

type Props = { onBack: () => void; onChoosePlace: () => void };

/** The sky follows the alerts here: stormy for an alert, cloudy when nothing is known. */
const sceneFor = (kind: AlertStatus['kind'], weatherScene: Scene | null): Scene | null => {
  if (kind === 'active') return 'stormy';
  return kind === 'unknown' ? 'cloudy' : weatherScene;
};

export function AlertsScreen({ onBack, onChoosePlace }: Props) {
  const { strings } = useStrings();
  const { place, timeZone, scene, now } = useSelectedWeather();
  const { status, source, checkedAt, checking, check } = useAlerts(place, now);
  const { timeOf, dateTimeOf } = useDateTimeText(timeZone);

  const words = strings.alerts;
  const name = placeName(place, strings);
  const layout = { onBack, scene: sceneFor(status.kind, scene) };

  if (status.kind === 'active') {
    const [first, ...others] = status.alerts;
    return (
      <Layout
        {...layout}
        top={first && <AlertSummary alert={first} dateTimeOf={dateTimeOf} main />}
      >
        {first && <AlertBody alert={first} main />}
        {/* Not the id: the versions of one alert share it. */}
        {others.map((alert, index) => (
          <View key={index} style={styles.section}>
            <AlertSummary alert={alert} dateTimeOf={dateTimeOf} />
            <AlertBody alert={alert} />
          </View>
        ))}
        <Soft>
          {words.late} {checkedAt && words.lastCheck(dateTimeOf(checkedAt))}
        </Soft>
        {status.outdated && <CheckAgain busy={checking} onPress={check} />}
      </Layout>
    );
  }

  if (status.kind === 'none') {
    return (
      <Layout
        {...layout}
        top={
          <Message
            title={place.here ? words.noneHere : words.none(name)}
            detail={source && checkedAt && words.checkedBy(timeOf(checkedAt), source.name)}
          />
        }
      >
        <Body>{words.late}</Body>
        <AccentButton label={words.checkAgain} disabled={checking} onPress={check} />
      </Layout>
    );
  }

  if (status.kind === 'elsewhere') {
    return (
      <Layout
        {...layout}
        top={
          <Message
            title={place.here ? words.elsewhereHere : words.elsewhere(name)}
            detail={words.onlyMadagascar}
          />
        }
      >
        <Body>{words.notSafe}</Body>
        <AccentButton label={words.choosePlace} onPress={onChoosePlace} />
      </Layout>
    );
  }

  if (status.kind === 'checking') {
    return (
      <Layout {...layout} top={<Message title={words.checking} />}>
        <Body>{words.late}</Body>
      </Layout>
    );
  }

  return (
    <Layout {...layout} top={<Message title={words.unknown} detail={words.maybe} />}>
      <Body>{source ? words.askSource(source.name) : words.askOfficials}</Body>
      {source && (
        <Body>
          <Link label={source.name} url={source.url} />
        </Body>
      )}
      <AccentButton label={words.retry} disabled={checking} onPress={check} />
    </Layout>
  );
}

type LayoutProps = {
  scene: Scene | null;
  top: ReactNode;
  onBack: () => void;
  children: ReactNode;
};

const Layout = ({ scene, ...rest }: LayoutProps) => (
  <SceneProvider scene={scene}>
    <Page {...rest} />
  </SceneProvider>
);

function Page({ top, onBack, children }: Omit<LayoutProps, 'scene'>) {
  const colours = useColours();
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();

  return (
    <SkyPage
      tallSky
      bottomInset={insets.bottom}
      top={
        <>
          <Pressable accessibilityRole="button" onPress={onBack} style={styles.back}>
            <Icon name="back" colour={colours.onSky} />
            <Text style={[text.strong, { color: colours.onSky }]}>{strings.alerts.back}</Text>
          </Pressable>
          {top}
        </>
      }
    >
      <View style={styles.panel}>{children}</View>
    </SkyPage>
  );
}

function Message({ title, detail }: { title: string; detail?: string | null }) {
  const colours = useColours();
  return (
    <>
      <Text
        accessibilityRole="header"
        accessibilityLiveRegion="polite"
        style={[text.headline, { color: colours.onSky }]}
      >
        {title}
      </Text>
      {detail && <Text style={[text.body, { color: colours.onSky }]}>{detail}</Text>}
    </>
  );
}

function Body({ children }: { children: ReactNode }) {
  const colours = useColours();
  return <Text style={[text.body, { color: colours.onPanel }]}>{children}</Text>;
}

function Soft({ children }: { children: ReactNode }) {
  const colours = useColours();
  return <Text style={[text.medium, { color: colours.panelSoft }]}>{children}</Text>;
}

function CheckAgain({ busy, onPress }: { busy: boolean; onPress: () => void }) {
  const colours = useColours();
  const { strings } = useStrings();
  const { checking, checkAgain } = strings.alerts;
  return (
    <TextButton
      label={busy ? checking : checkAgain}
      colour={colours.onPanel}
      disabled={busy}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  back: {
    alignSelf: 'flex-start',
    minHeight: touchTarget,
    marginLeft: -space.s,
    paddingRight: space.m,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  panel: { gap: space.m, paddingTop: space.m },
  section: { gap: space.m, paddingTop: space.m },
});
