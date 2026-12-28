import { StatusBar } from 'expo-status-bar';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useColours } from '@/components/sky/scene-provider';
import { useStrings } from '@/i18n';
import { space, text, touchTarget } from '@/theme';

import { CURRENCIES } from './currencies';
import { toggle } from './favourites';
import { usePreferences } from './preferences';

export function FavouritesScreen({ onDone }: { onDone: () => void }) {
  const colours = useColours();
  const insets = useSafeAreaInsets();
  const { strings } = useStrings();
  const { favourites, change } = usePreferences();

  const words = strings.currency;
  const onPanel = { color: colours.onPanel };

  return (
    <View style={[styles.screen, { backgroundColor: colours.panel, paddingTop: insets.top }]}>
      <StatusBar style={colours.panelStatusBar} />
      <View style={styles.row}>
        <Text accessibilityRole="header" style={[text.title, onPanel]}>
          {words.myCurrencies}
        </Text>
        <Pressable accessibilityRole="button" onPress={onDone} style={styles.done}>
          <Text style={[text.strong, styles.link, onPanel]}>{words.done}</Text>
        </Pressable>
      </View>
      <FlatList
        data={CURRENCIES}
        extraData={favourites}
        keyExtractor={(currency) => currency}
        contentContainerStyle={{ paddingBottom: insets.bottom }}
        renderItem={({ item: currency }) => {
          const checked = favourites.includes(currency);
          return (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              accessibilityLabel={words.names[currency]}
              onPress={() => change({ favourites: toggle(favourites, currency) })}
              style={[styles.row, styles.line, { borderTopColor: colours.panelLine }]}
            >
              <View style={styles.grow}>
                <Text style={[text.strong, onPanel]}>{words.names[currency]}</Text>
                <Text style={[text.small, { color: colours.panelSoft }]}>{currency}</Text>
              </View>
              {checked && (
                <Svg width={24} height={24} viewBox="0 0 24 24">
                  <Path
                    d="m5 12.5 4.5 4.5L19 7.5"
                    fill="none"
                    stroke={colours.onPanel}
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              )}
            </Pressable>
          );
        }}
      />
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
  },
  line: { borderTopWidth: StyleSheet.hairlineWidth },
  grow: { flex: 1 },
  done: { minHeight: touchTarget, justifyContent: 'center' },
  link: { textDecorationLine: 'underline' },
});
