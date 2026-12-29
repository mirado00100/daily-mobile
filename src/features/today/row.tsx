import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useColours } from '@/components/sky/scene-provider';
import { space, text, touchTarget } from '@/theme';

type Props = { label: string; onPress: () => void; children: ReactNode };

/** A line of the panel that opens another screen. */
export function Row({ label, onPress, children }: Props) {
  const colours = useColours();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { borderTopColor: colours.panelLine },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.grow}>
        <Text style={[text.body, { color: colours.onPanel }]}>{label}</Text>
      </View>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  grow: { flex: 1 },
  pressed: { opacity: 0.6 },
});
