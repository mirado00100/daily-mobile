import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@/theme';

import { useColours } from './scene-provider';
import { HILLS_HEIGHT, Sky } from './sky';

type Props = {
  /** Written on the sky. */
  top: ReactNode;
  /** Written on the panel below the hills. */
  children: ReactNode;
  focused?: boolean;
  /** The sky takes the room that the panel leaves. */
  tallSky?: boolean;
  /** Room for what the phone draws over the bottom of the page. */
  bottomInset: number;
};

/** A page that scrolls as a whole, sky included, so that large text never hides the rest. */
export function SkyPage({ top, children, focused = true, tallSky = false, bottomInset }: Props) {
  const colours = useColours();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { backgroundColor: colours.panel }]}>
      {focused && <StatusBar style={colours.statusBar} />}
      <ScrollView
        contentContainerStyle={styles.page}
        contentInsetAdjustmentBehavior="never"
        bounces={false}
        overScrollMode="never"
      >
        <View style={[styles.top, tallSky && styles.tall, { paddingTop: insets.top + space.s }]}>
          <Sky colours={colours} moving={focused} />
          {top}
        </View>
        <View style={[styles.panel, { paddingBottom: bottomInset + space.l }]}>{children}</View>
      </ScrollView>
      {/* Keeps the phone's clock readable once the panel scrolls under it. */}
      <View style={[styles.statusBar, { height: insets.top, backgroundColor: colours.skyTop }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  page: { flexGrow: 1 },
  top: { paddingHorizontal: space.l, paddingBottom: HILLS_HEIGHT + space.xl, gap: space.s },
  tall: { flexGrow: 1 },
  panel: { paddingHorizontal: space.l },
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0 },
});
