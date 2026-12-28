import { Pressable, StyleSheet, Text } from 'react-native';

import { text, touchTarget } from '@/theme';

type Props = { label: string; colour: string; onPress: () => void };

export function TextButton({ label, colour, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
      <Text style={[text.strong, styles.label, { color: colour }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: touchTarget, justifyContent: 'center' },
  label: { textDecorationLine: 'underline' },
});
