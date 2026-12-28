import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { useColours } from '@/components/sky/scene-provider';
import { space, text, touchTarget } from '@/theme';

type Props = {
  label: string;
  detail?: string;
  icon?: IconName;
  /** Draws the row in the accent colour, for what must not be missed. */
  important?: boolean;
  onPress: () => void;
  children?: ReactNode;
};

/** A line of the panel that opens another screen. */
export function Row({ label, detail, icon, important = false, onPress, children }: Props) {
  const colours = useColours();
  const colour = important ? colours.onAccent : colours.onPanel;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        important
          ? [styles.important, { backgroundColor: colours.accent }]
          : [styles.line, { borderTopColor: colours.panelLine }],
        pressed && styles.pressed,
      ]}
    >
      {icon && <Icon name={icon} colour={colour} />}
      <View style={styles.grow}>
        <Text style={[important ? text.strong : text.body, { color: colour }]}>{label}</Text>
        {detail && <Text style={[text.medium, { color: colour }]}>{detail}</Text>}
      </View>
      {children ?? <Icon name="next" colour={colour} size={18} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
  },
  line: { borderTopWidth: StyleSheet.hairlineWidth },
  important: { borderRadius: space.m, padding: space.m, marginVertical: space.s },
  grow: { flex: 1 },
  pressed: { opacity: 0.6 },
});
