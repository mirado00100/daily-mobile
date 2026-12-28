import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useColours } from '@/components/sky/scene-provider';
import { HILLS_HEIGHT, Sky } from '@/components/sky/sky';
import { useStrings } from '@/i18n';
import { formatDay } from '@/i18n/format-day';
import { space, text, touchTarget } from '@/theme';

import { formatAmount, parseAmount } from './amount';
import { convert } from './convert';
import { unitOf, type Currency } from './currencies';
import { listFor } from './favourites';
import { usePreferences } from './preferences';
import { useRates } from './use-rates';

const NO_RESULT = '–';

type Props = { onEdit: () => void; moving?: boolean };

export function ConverterScreen({ onEdit, moving = true }: Props) {
  const colours = useColours();
  const insets = useSafeAreaInsets();
  const { language, strings } = useStrings();
  const { from, to, favourites, change } = usePreferences();
  const { data: rates, isError, refetch } = useRates();
  const [typed, setTyped] = useState('100');

  const words = strings.currency;
  const amount = parseAmount(typed);
  const valueIn = (currency: Currency) => {
    const value =
      amount !== null && rates ? convert(amount, from, currency, rates.euroRates) : null;
    return value === null ? null : formatAmount(value, language);
  };
  const result = valueIn(to);

  const onSky = { color: colours.onSky };
  const onPanel = { color: colours.onPanel };
  const soft = { color: colours.panelSoft };
  const line = { borderTopColor: colours.panelLine };

  return (
    <View style={[styles.screen, { backgroundColor: colours.panel }]}>
      <View style={[styles.top, { paddingTop: insets.top + space.l }]}>
        <Sky colours={colours} moving={moving} />
        <Text style={[text.strong, onSky]}>{words.names[from]}</Text>
        <View style={[styles.amountRow, { borderBottomColor: colours.onSky }]}>
          <TextInput
            style={[text.amount, styles.amount, onSky]}
            accessibilityLabel={words.names[from]}
            value={typed}
            onChangeText={setTyped}
            inputMode="decimal"
            selectTextOnFocus
            maxLength={16}
            selectionColor={colours.onSky}
          />
          <Text style={[text.title, onSky]}>{unitOf(from)}</Text>
        </View>
        <View style={styles.resultRow}>
          <View style={styles.grow}>
            <Text style={[text.strong, onSky]}>{words.names[to]}</Text>
            <Text
              testID="result"
              style={[text.result, styles.figures, onSky]}
              numberOfLines={1}
              adjustsFontSizeToFit
              accessibilityLiveRegion="polite"
            >
              {result === null ? NO_RESULT : `${result} ${unitOf(to)}`}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={words.swap}
            onPress={() => change({ from: to, to: from })}
            style={({ pressed }) => [
              styles.swap,
              { backgroundColor: colours.onSky },
              pressed && styles.pressed,
            ]}
          >
            <Svg width={24} height={24} viewBox="0 0 24 24">
              <Path
                d="M8 4v16l-4-4M16 20V4l4 4"
                fill="none"
                stroke={colours.onSkyInverse}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.panel, { paddingBottom: insets.bottom + space.l }]}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        overScrollMode="never"
      >
        <View style={styles.between}>
          <Text accessibilityRole="header" style={[text.title, onPanel]}>
            {words.myCurrencies}
          </Text>
          <TextButton label={words.edit} colour={colours.onPanel} onPress={onEdit} />
        </View>

        {!rates && (
          <View style={[styles.notice, line]}>
            <Text style={[text.body, onPanel]}>{isError ? words.loadFailed : words.loading}</Text>
            {isError && (
              <TextButton label={words.retry} colour={colours.onPanel} onPress={() => refetch()} />
            )}
          </View>
        )}

        {listFor(favourites, from, to).map((currency) => (
          <Pressable
            key={currency}
            accessibilityRole="button"
            onPress={() => change({ to: currency })}
            style={({ pressed }) => [styles.between, styles.row, line, pressed && styles.pressed]}
          >
            <View style={styles.grow}>
              <Text style={[text.strong, onPanel]}>{words.names[currency]}</Text>
              <Text style={[text.small, soft]}>{currency}</Text>
            </View>
            <Text style={[text.value, styles.figures, onPanel]}>
              {valueIn(currency) ?? NO_RESULT}
            </Text>
          </Pressable>
        ))}
        {favourites.length === 0 && (
          <Text style={[text.body, styles.notice, line, soft]}>{words.noFavourites}</Text>
        )}

        {rates && (
          <Text style={[text.small, styles.notice, line, soft]}>
            {words.ratesOf(formatDay(rates.date, language))} {words.source}{' '}
            <Text
              accessibilityRole="link"
              style={styles.link}
              onPress={() => Linking.openURL(rates.source.url)}
            >
              {rates.source.name}
            </Text>
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

function TextButton(props: { label: string; colour: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={props.onPress} style={styles.textButton}>
      <Text style={[text.strong, styles.link, { color: props.colour }]}>{props.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: { paddingHorizontal: space.l, paddingBottom: HILLS_HEIGHT + space.xl },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: space.s, borderBottomWidth: 2 },
  amount: { flex: 1, minWidth: 0, padding: 0 },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingTop: space.m },
  grow: { flex: 1 },
  figures: { fontVariant: ['tabular-nums'] },
  swap: {
    width: touchTarget + space.s,
    height: touchTarget + space.s,
    borderRadius: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  panel: { paddingHorizontal: space.l },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.m,
  },
  row: { minHeight: touchTarget + space.s, borderTopWidth: StyleSheet.hairlineWidth },
  notice: { paddingVertical: space.m, borderTopWidth: StyleSheet.hairlineWidth },
  textButton: { minHeight: touchTarget, justifyContent: 'center' },
  link: { textDecorationLine: 'underline' },
});
