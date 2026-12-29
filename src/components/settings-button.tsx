import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/icon';
import { useColours } from '@/components/sky/scene-provider';
import { useStrings } from '@/i18n';
import { space, touchTarget } from '@/theme';

/** Drawn on the sky, at the end of a screen's first row. */
export function SettingsButton({ onPress }: { onPress: () => void }) {
  const colours = useColours();
  const { strings } = useStrings();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={strings.settings.title}
      onPress={onPress}
      style={styles.button}
    >
      <Icon name="settings" colour={colours.onSky} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: touchTarget,
    height: touchTarget,
    marginRight: -space.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
