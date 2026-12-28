import { Pressable, StyleSheet, Text } from 'react-native';

import { useColours } from '@/components/sky/scene-provider';
import { space, text, touchTarget } from '@/theme';

type Props = { label: string; disabled?: boolean; onPress: () => void };

/** The main action of a screen. */
export function AccentButton({ label, disabled = false, onPress }: Props) {
  const colours = useColours();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colours.accent },
        (pressed || disabled) && styles.faded,
      ]}
    >
      <Text style={[text.strong, styles.label, { color: colours.onAccent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchTarget,
    borderRadius: touchTarget / 2,
    paddingHorizontal: space.l,
    paddingVertical: space.m,
    justifyContent: 'center',
  },
  label: { textAlign: 'center' },
  faded: { opacity: 0.6 },
});
