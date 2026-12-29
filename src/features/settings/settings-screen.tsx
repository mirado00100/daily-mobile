import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { useColours } from '@/components/sky/scene-provider';
import { TextButton } from '@/components/text-button';
import { useSounds } from '@/features/ambience/sounds-provider';
import { useStrings, type Language } from '@/i18n';
import { useChangeLanguage } from '@/i18n/language-provider';
import { space, text, touchTarget } from '@/theme';

/** Each language is written in itself, for people who can't read the current one. */
const LANGUAGES: { language: Language; name: string }[] = [
  { language: 'fr', name: 'Français' },
  { language: 'en', name: 'English' },
];

export function SettingsScreen({ onDone }: { onDone: () => void }) {
  const colours = useColours();
  const insets = useSafeAreaInsets();
  const { language: current, strings } = useStrings();
  const changeLanguage = useChangeLanguage();
  const sounds = useSounds();

  const words = strings.settings;
  const onPanel = { color: colours.onPanel };

  return (
    <View style={[styles.screen, { backgroundColor: colours.panel, paddingTop: insets.top }]}>
      <StatusBar style={colours.panelStatusBar} />
      <View style={styles.row}>
        <Text accessibilityRole="header" style={[text.title, onPanel]}>
          {words.title}
        </Text>
        <TextButton label={strings.done} colour={colours.onPanel} onPress={onDone} />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom }}>
        <Text style={[text.medium, styles.label, { color: colours.panelSoft }]}>
          {words.language}
        </Text>
        <View accessibilityRole="radiogroup">
          {LANGUAGES.map(({ language, name }) => {
            const checked = language === current;
            return (
              <Pressable
                key={language}
                accessibilityRole="radio"
                accessibilityState={{ checked }}
                accessibilityLabel={name}
                onPress={() => changeLanguage(language)}
                style={[styles.row, styles.line, { borderTopColor: colours.panelLine }]}
              >
                <Text style={[text.strong, onPanel]}>{name}</Text>
                {checked && <Icon name="check" colour={colours.onPanel} />}
              </Pressable>
            );
          })}
        </View>
        <View style={[styles.row, styles.line, { borderTopColor: colours.panelLine }]}>
          <Text style={[text.strong, styles.shrink, onPanel]}>{words.sounds}</Text>
          <Switch
            accessibilityLabel={words.sounds}
            value={sounds.on}
            onValueChange={sounds.change}
            trackColor={{ false: colours.panelLine, true: colours.accent }}
            thumbColor={colours.onPanel}
          />
        </View>
        <Text style={[text.medium, styles.label, { color: colours.panelSoft }]}>
          {words.soundsNote} {words.focusNote}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  row: {
    minHeight: touchTarget + space.s,
    marginHorizontal: space.l,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  shrink: { flexShrink: 1 },
  label: { marginHorizontal: space.l, paddingVertical: space.s },
  line: { borderTopWidth: StyleSheet.hairlineWidth },
});
