import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import { useColours } from '@/components/sky/scene-provider';
import { useStrings } from '@/i18n';
import { space, text, touchTarget } from '@/theme';

import { locate } from './locate';
import { placeKey } from './places';
import { usePlaces } from './places-provider';

type Props = { value: string; onChange: (text: string) => void };

/** Shown until another place is selected or text is typed. */
type Problem = { message: string; whileOn: string };

export function PlaceSearch({ value, onChange }: Props) {
  const colours = useColours();
  const { strings } = useStrings();
  const { add, selected } = usePlaces();
  const [searching, setSearching] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const words = strings.weather;

  const addMyPosition = async () => {
    const report = (message: string) => setProblem({ message, whileOn: placeKey(selected) });
    setProblem(null);
    setSearching(true);
    try {
      const found = await locate();
      if (found === 'refused') {
        report(words.positionRefused);
      } else {
        add({ name: '', here: true, ...found });
        onChange('');
      }
    } catch {
      report(words.positionFailed);
    }
    setSearching(false);
  };

  return (
    <View style={styles.side}>
      <View style={[styles.field, { backgroundColor: colours.chip }]}>
        <Icon name="search" colour={colours.onSky} size={22} />
        <TextInput
          style={[text.body, styles.input, { color: colours.onSky }]}
          accessibilityLabel={words.search}
          placeholder={words.search}
          placeholderTextColor={colours.onSky}
          value={value}
          onChangeText={(typed) => {
            setProblem(null);
            onChange(typed);
          }}
          autoCorrect={false}
          maxLength={100}
          returnKeyType="search"
          selectionColor={colours.onSky}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={words.useMyPosition}
          disabled={searching}
          onPress={() => void addMyPosition()}
          style={styles.button}
        >
          {searching ? (
            <ActivityIndicator color={colours.onSky} />
          ) : (
            <Icon name="position" colour={colours.onSky} />
          )}
        </Pressable>
      </View>
      {problem?.whileOn === placeKey(selected) && (
        <Text
          accessibilityLiveRegion="polite"
          style={[text.medium, styles.message, { color: colours.onSky }]}
        >
          {problem.message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  side: { marginHorizontal: space.l },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    paddingLeft: space.m,
    borderRadius: touchTarget / 2,
  },
  input: { flex: 1, minWidth: 0, minHeight: touchTarget, padding: 0 },
  button: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { paddingTop: space.s },
});
