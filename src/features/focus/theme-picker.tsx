import { Pressable, StyleSheet, View } from 'react-native';

import { useStrings } from '@/i18n';
import { space, touchTarget } from '@/theme';
import { focusThemeNames, focusThemes } from '@/theme/focus-themes';

import { useFocus } from './focus-provider';

/** One dot for each theme. The image and the sound change together. */
export function ThemePicker() {
  const { theme: current, changeTheme } = useFocus();
  const { strings } = useStrings();
  const colours = focusThemes[current];

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={strings.focus.theme}
      style={[styles.dots, { backgroundColor: colours.chip }]}
    >
      {focusThemeNames.map((theme) => {
        const checked = theme === current;
        return (
          <Pressable
            key={theme}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            accessibilityLabel={strings.focus.themes[theme]}
            onPress={() => changeTheme(theme)}
            style={styles.target}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: focusThemes[theme].dot, borderColor: colours.onScene },
                checked && styles.checked,
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const DOT = 26;

const styles = StyleSheet.create({
  dots: {
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: space.xs,
    borderRadius: touchTarget / 2,
  },
  target: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 1 },
  checked: { borderWidth: 3, transform: [{ scale: 1.25 }] },
});
