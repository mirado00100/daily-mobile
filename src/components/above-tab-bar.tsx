import type { ReactNode } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';

/**
 * For a page drawn behind the tab bar: keeps what is inside above the bar on Android.
 * On iOS, use `tabBarInset`.
 */
export function AboveTabBar({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView edges={{ bottom: Platform.OS === 'android' }} style={styles.whole}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ whole: { flex: 1 } });
