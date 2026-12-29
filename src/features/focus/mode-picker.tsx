import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n';
import { space, text, touchTarget } from '@/theme';
import { focusThemes } from '@/theme/focus-themes';

import { useFocus } from './focus-provider';
import { cycles, MINUTES, modes } from './timer';

/** Chooses how the time is split. Only shown while nothing has started. */
export function ModePicker() {
  const { timer, theme, choose } = useFocus();
  const { strings } = useStrings();
  const colours = focusThemes[theme];
  const words = strings.focus;
  const { mode: current, minutes } = timer;

  return (
    <View style={styles.all}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        style={styles.strip}
        contentContainerStyle={styles.list}
      >
        {modes.map((mode) => {
          const checked = mode === current;
          return (
            <Pressable
              key={mode}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              accessibilityLabel={words.modes[mode]}
              onPress={() => choose(mode, minutes)}
              style={[styles.chip, { backgroundColor: checked ? colours.onScene : colours.chip }]}
            >
              <Text
                style={[text.strong, { color: checked ? colours.onSceneInverse : colours.onScene }]}
              >
                {words.modes[mode]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {current === 'simple' ? (
        <View style={styles.steps}>
          <Step
            sign="−"
            label={words.less(MINUTES.step)}
            disabled={minutes <= MINUTES.least}
            onPress={() => choose('simple', minutes - MINUTES.step)}
          />
          <Text
            style={[
              text.strong,
              styles.detail,
              { backgroundColor: colours.chip, color: colours.onScene },
            ]}
          >
            {words.minutes(minutes)}
          </Text>
          <Step
            sign="+"
            label={words.more(MINUTES.step)}
            disabled={minutes >= MINUTES.most}
            onPress={() => choose('simple', minutes + MINUTES.step)}
          />
        </View>
      ) : (
        <Text
          style={[
            text.medium,
            styles.detail,
            { backgroundColor: colours.chip, color: colours.onScene },
          ]}
        >
          {words.cycle(cycles[current])}
        </Text>
      )}
    </View>
  );
}

type StepProps = { sign: string; label: string; disabled: boolean; onPress: () => void };

function Step({ sign, label, disabled, onPress }: StepProps) {
  const colours = focusThemes[useFocus().theme];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.step, { backgroundColor: colours.chip }, disabled && styles.disabled]}
    >
      <Text style={[text.title, { color: colours.onScene }]}>{sign}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  all: { gap: space.m },
  strip: { flexGrow: 0, marginHorizontal: -space.l },
  list: { gap: space.s, paddingHorizontal: space.l },
  chip: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: space.m,
    borderRadius: touchTarget / 2,
  },
  /** On its own colour, because the sun of a theme may be behind it. */
  detail: {
    alignSelf: 'center',
    textAlign: 'center',
    paddingHorizontal: space.m,
    paddingVertical: space.xs,
    borderRadius: space.m,
    overflow: 'hidden',
  },
  steps: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.l },
  step: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: touchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.6 },
});
