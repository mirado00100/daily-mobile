import { Linking, StyleSheet, Text, View } from 'react-native';

import { AccentButton } from '@/components/accent-button';
import { useColours } from '@/components/sky/scene-provider';
import { TextButton } from '@/components/text-button';
import { useStrings } from '@/i18n';
import { space, text } from '@/theme';

import type { Alert } from './alerts-api';

type SummaryProps = { alert: Alert; dateTimeOf: (time: string) => string; main?: boolean };

/** What, where, when and from whom. The main alert is written on the sky, the others on the panel. */
export function AlertSummary({ alert, dateTimeOf, main = false }: SummaryProps) {
  const colours = useColours();
  const { strings } = useStrings();
  const words = strings.alerts;

  const { onset, expires, issuer } = alert;
  const start = onset && dateTimeOf(onset);
  const end = expires && dateTimeOf(expires);
  const period =
    start && end ? words.between(start, end) : start ? words.since(start) : end && words.until(end);
  const severity = words.severity[alert.severity];
  const colour = { color: main ? colours.onSky : colours.onPanel };

  return (
    <View style={styles.summary}>
      <Text
        accessibilityRole="header"
        accessibilityLanguage={alert.language}
        style={[main ? text.headline : text.title, colour]}
      >
        {alert.event}
      </Text>
      {alert.area && <Text style={[text.body, colour]}>{alert.area}</Text>}
      {period && <Text style={[text.body, colour]}>{period}</Text>}
      <Text style={[text.strong, colour]}>
        {issuer ? words.issuedBy(severity, issuer) : severity}
      </Text>
    </View>
  );
}

/** The issuer's own text, never translated or shortened. */
export function AlertBody({ alert, main = false }: { alert: Alert; main?: boolean }) {
  const colours = useColours();
  const { language, strings } = useStrings();
  const words = strings.alerts;
  // A language can come with a country, such as fr-FR.
  const written = alert.language.split('-')[0]?.toLowerCase() ?? '';
  const { url } = alert;
  const open = () => url && void Linking.openURL(url);
  const onPanel = { color: colours.onPanel };

  return (
    <View style={styles.body}>
      {alert.instruction && (
        <>
          <Text accessibilityRole="header" style={[text.title, onPanel]}>
            {words.whatToDo}
          </Text>
          <Text accessibilityLanguage={alert.language} style={[text.body, onPanel]}>
            {alert.instruction}
          </Text>
        </>
      )}
      {alert.description && (
        <Text accessibilityLanguage={alert.language} style={[text.body, onPanel]}>
          {alert.description}
        </Text>
      )}
      <Text style={[text.medium, { color: colours.panelSoft }]}>
        {written === language
          ? words.official
          : words.otherLanguage(words.languages[written] ?? alert.language)}
      </Text>
      {url &&
        (main ? (
          <AccentButton label={words.open} onPress={open} />
        ) : (
          <TextButton label={words.open} colour={colours.onPanel} onPress={open} />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { gap: space.s },
  body: { gap: space.s },
});
