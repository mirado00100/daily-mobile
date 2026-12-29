import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { AppState, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/backdrop/backdrop';
import { Icon } from '@/components/icon';
import { tabBarInset } from '@/components/tab-bar';
import { useScreenReader } from '@/hooks/use-screen-reader';
import { useStrings } from '@/i18n';
import { isLocked, showOverLockScreen, unlock } from '@/native/lock-screen';
import { space, text, touchTarget } from '@/theme';
import { darkView, focusThemes } from '@/theme/focus-themes';

import { useFocus } from './focus-provider';
import { ModePicker } from './mode-picker';
import { ThemePicker } from './theme-picker';
import { TimeLeft } from './time-left';
import { isUnstarted, sessionsOf } from './timer';

const DARK_AFTER_MS = 30_000;

type Props = { openTasks: () => void; focused?: boolean };

export function FocusScreen({ openTasks, focused = true }: Props) {
  const { timer, theme, dark, setDark } = useFocus();
  const { strings } = useStrings();
  const insets = useSafeAreaInsets();
  const screenReader = useScreenReader();
  // Going dark hides the bars of the phone and of the tabs. The page keeps the size it had with them.
  const [height, setHeight] = useState<number>();
  const [top, setTop] = useState(insets.top);
  if (!dark && top !== insets.top) setTop(insets.top);
  const [touches, setTouches] = useState(0);

  const words = strings.focus;
  const colours = focusThemes[theme];
  const running = timer.clock.status === 'running';

  useEffect(() => {
    if (!running || !focused || dark || screenReader) return;
    const timeout = setTimeout(() => setDark(true), DARK_AFTER_MS);
    return () => clearTimeout(timeout);
  }, [running, focused, dark, screenReader, touches, setDark]);

  const overLockScreen = running && focused;
  useEffect(() => {
    if (!overLockScreen) return;
    showOverLockScreen(true);
    return () => showOverLockScreen(false);
  }, [overLockScreen]);

  // Over the lock screen, the app must be dark from the first image, and for as long as it is there.
  useEffect(() => {
    if (!focused) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background' && running) setDark(true);
      if (state === 'active') setDark(running && isLocked());
    });
    return () => subscription.remove();
  }, [focused, running, setDark]);

  const showControls = useCallback(async () => {
    if (!isLocked() || (await unlock())) setDark(false);
  }, [setDark]);

  useEffect(() => {
    if (!dark) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      void showControls();
      return true;
    });
    return () => subscription.remove();
  }, [dark, showControls]);

  // The dark view hides the tab bar, which the other screens need.
  useEffect(() => {
    if (focused) return () => setDark(false);
  }, [focused, setDark]);

  return (
    <View
      testID="focus"
      style={styles.screen}
      onTouchStart={() => setTouches((last) => last + 1)}
      onLayout={({ nativeEvent }) => {
        if (!dark) setHeight(nativeEvent.layout.height);
      }}
    >
      {focused && <StatusBar style={dark ? 'light' : colours.statusBar} hidden={dark} />}
      {focused && running && <ScreenOn />}
      <View testID="focus-page" style={height === undefined ? styles.whole : { height }}>
        <Backdrop theme={theme} moving={focused} dark={dark} />
        <ScrollView
          bounces={false}
          overScrollMode="never"
          contentContainerStyle={[
            styles.page,
            {
              paddingTop: top + space.s,
              paddingBottom: tabBarInset(insets.bottom) + space.l,
            },
          ]}
        >
          <Controls hidden={dark} style={styles.top}>
            <SoundSwitch />
            {isUnstarted(timer) && <ModePicker />}
          </Controls>
          <View style={styles.middle}>
            <Controls hidden={dark && timer.phase === 'focus'}>
              <PhaseName colour={dark ? darkView.text : colours.onScene} />
            </Controls>
            <TimeLeft
              timer={timer}
              colour={dark ? darkView.text : colours.onScene}
              ticking={focused}
            />
            <Controls hidden={dark} style={styles.underTime}>
              <TaskName onPress={openTasks} />
              <Actions />
            </Controls>
          </View>
          <Controls hidden={dark}>
            <ThemePicker />
          </Controls>
        </ScrollView>
      </View>
      {dark && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={words.showControls}
          onPress={() => void showControls()}
          style={styles.cover}
        />
      )}
    </View>
  );
}

/** Keeps the phone from locking by itself, for as long as it is drawn. */
function ScreenOn() {
  useKeepAwake();
  return null;
}

type ControlsProps = { hidden: boolean; style?: object; children: React.ReactNode };

/** Hidden controls keep their place, so that the time doesn't move. */
function Controls({ hidden, style, children }: ControlsProps) {
  return (
    <View
      style={[style, hidden && styles.hidden]}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
    >
      {children}
    </View>
  );
}

function PhaseName({ colour }: { colour: string }) {
  const { timer } = useFocus();
  const words = useStrings().strings.focus;
  const { mode, phase, session, clock } = timer;

  let name = words.phases[phase];
  if (clock.status === 'finished') name = words.finished;
  else if (phase === 'focus' && sessionsOf(mode) > 1)
    name = words.session(session, sessionsOf(mode));

  return (
    <Text
      accessibilityRole="header"
      accessibilityLiveRegion="polite"
      style={[text.title, styles.phase, { color: colour }]}
    >
      {name}
    </Text>
  );
}

/** Smaller than the time, and never in its way: a long name is cut. */
function TaskName({ onPress }: { onPress: () => void }) {
  const { task, theme } = useFocus();
  const words = useStrings().strings.focus.tasks;
  const colours = focusThemes[theme];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={task === null ? words.choose : words.change(task)}
      onPress={onPress}
      style={styles.task}
    >
      <Text numberOfLines={1} style={[text.strong, styles.taskName, { color: colours.onScene }]}>
        {task ?? words.choose}
      </Text>
      <Icon name="down" colour={colours.onScene} size={18} />
    </Pressable>
  );
}

function Actions() {
  const { timer, theme, start, pause, stop } = useFocus();
  const words = useStrings().strings.focus;
  const colours = focusThemes[theme];
  const { status } = timer.clock;

  const main =
    status === 'running'
      ? { label: words.pause, onPress: pause }
      : { label: status === 'paused' ? words.resume : words.start, onPress: start };

  return (
    <View style={styles.actions}>
      <Pressable
        accessibilityRole="button"
        onPress={main.onPress}
        style={[styles.action, { backgroundColor: colours.onScene }]}
      >
        <Text style={[text.strong, { color: colours.onSceneInverse }]}>{main.label}</Text>
      </Pressable>
      {!isUnstarted(timer) && (
        <Pressable
          accessibilityRole="button"
          onPress={stop}
          style={[styles.action, { backgroundColor: colours.chip }]}
        >
          <Text style={[text.strong, { color: colours.onScene }]}>{words.stop}</Text>
        </Pressable>
      )}
    </View>
  );
}

function SoundSwitch() {
  const { theme, sound, changeSound } = useFocus();
  const words = useStrings().strings.focus;
  const colours = focusThemes[theme];
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: sound }}
      accessibilityLabel={words.sound}
      onPress={() => changeSound(!sound)}
      style={[styles.sound, { backgroundColor: colours.chip }]}
    >
      <Icon name={sound ? 'sound' : 'muted'} colour={colours.onScene} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: darkView.shade },
  whole: { flex: 1 },
  page: { flexGrow: 1, paddingHorizontal: space.l, gap: space.l },
  top: { gap: space.m },
  middle: { flexGrow: 1, justifyContent: 'center', gap: space.m },
  hidden: { opacity: 0 },
  phase: { textAlign: 'center' },
  underTime: { gap: space.m },
  task: {
    alignSelf: 'center',
    maxWidth: '100%',
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  taskName: { flexShrink: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.m },
  action: {
    minHeight: touchTarget,
    minWidth: touchTarget * 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.l,
    borderRadius: touchTarget / 2,
  },
  sound: {
    alignSelf: 'flex-end',
    width: touchTarget,
    height: touchTarget,
    borderRadius: touchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cover: { position: 'absolute', inset: 0 },
});
