import { Pressable, StyleSheet, Text } from 'react-native';

import { text, touchTarget } from '@/theme';

type Props = { label: string; colour: string; disabled?: boolean; onPress: () => void };

export function TextButton({ label, colour, disabled = false, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled]}
    >
      <Text style={[text.strong, styles.label, { color: colour }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: touchTarget, justifyContent: 'center' },
  disabled: { opacity: 0.6 },
  label: { textDecorationLine: 'underline' },
});
