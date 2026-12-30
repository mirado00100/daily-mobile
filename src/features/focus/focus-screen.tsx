import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AboveTabBar } from '@/components/above-tab-bar';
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
import { isSideways, TimeLeft } from './time-left';
import { isUnstarted, sessionsOf } from './timer';

const DARK_AFTER_MS = 30_000;
const DOUBLE_TAP_MS = 300;

type Props = { openTasks: () => void; focused?: boolean };

export function FocusScreen({ openTasks, focused = true }: Props) {
  const { timer, theme, dark, setDark } = useFocus();
  const { strings } = useStrings();
  const insets = useSafeAreaInsets();
  const screenReader = useScreenReader();
  const sideways = isSideways(useWindowDimensions());
  const [touches, setTouches] = useState(0);
  const [taskShown, setTaskShown] = useState(false);
  const lastTap = useRef(0);

  const words = strings.focus;
  const colours = focusThemes[theme];
  const running = timer.clock.status === 'running';

  const darken = useCallback(() => {
    setTaskShown(!isLocked());
    setDark(true);
  }, [setDark]);

  useEffect(() => {
    if (!running || !focused || dark || screenReader) return;
    const timeout = setTimeout(darken, DARK_AFTER_MS);
    return () => clearTimeout(timeout);
  }, [running, focused, dark, screenReader, touches, darken]);

  const tap = () => {
    const now = Date.now();
    const second = now - lastTap.current < DOUBLE_TAP_MS;
    lastTap.current = second ? 0 : now;
    if (second && running) darken();
  };

  const overLockScreen = running && focused;
  useEffect(() => {
    if (!overLockScreen) return;
    showOverLockScreen(true);
    return () => showOverLockScreen(false);
  }, [overLockScreen]);

  // Over the lock screen, the app must be dark from the first image, and for as long as it is there.
  // The task is hidden before that, because anyone could read it.
  useEffect(() => {
    if (!focused) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background' && running) {
        setTaskShown(false);
        setDark(true);
      }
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

  const side = Math.max(insets.left, insets.right) + space.l;

  return (
    <View testID="focus" style={styles.screen} onTouchStart={() => setTouches((last) => last + 1)}>
      {focused && <StatusBar style={dark ? 'light' : colours.statusBar} hidden={dark} />}
      {focused && running && <ScreenOn />}
      <Backdrop theme={theme} moving={focused} dark={dark} />
      {dark ? (
        <DarkPage side={side} ticking={focused} taskShown={taskShown} />
      ) : (
        <AboveTabBar>
          <ScrollView
            bounces={false}
            overScrollMode="never"
            contentContainerStyle={styles.scrolled}
          >
            {/* Only for a double tap beside the controls. Screen readers skip it. */}
            <Pressable
              testID="focus-page"
              accessible={false}
              focusable={false}
              android_disableSound
              onPress={tap}
              style={[
                styles.page,
                {
                  paddingTop: insets.top + space.s,
                  paddingBottom: tabBarInset(insets.bottom) + (sideways ? space.s : space.l),
                  paddingHorizontal: side,
                  gap: sideways ? space.s : space.l,
                },
              ]}
            >
              {sideways ? (
                <View style={styles.bar}>
                  <View style={styles.modes}>{isUnstarted(timer) && <ModePicker />}</View>
                  <ThemePicker />
                  <SoundSwitch />
                </View>
              ) : (
                <View style={styles.top}>
                  <SoundSwitch />
                  {isUnstarted(timer) && <ModePicker />}
                </View>
              )}
              <View style={[styles.middle, sideways && styles.tight]}>
                <PhaseName colour={colours.onScene} />
                <TimeLeft timer={timer} colour={colours.onScene} ticking={focused} />
                <View style={[styles.underTime, sideways && styles.sideBySide]}>
                  <TaskName onPress={openTasks} />
                  <Actions />
                </View>
              </View>
              {!sideways && <ThemePicker />}
            </Pressable>
          </ScrollView>
        </AboveTabBar>
      )}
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

type DarkPageProps = { side: number; ticking: boolean; taskShown: boolean };

/** The time is in the middle of the whole screen, whatever is written above and below it. */
function DarkPage({ side, ticking, taskShown }: DarkPageProps) {
  const { timer, task } = useFocus();
  return (
    <View style={[styles.darkPage, { paddingHorizontal: side }]}>
      <View style={styles.above}>
        {timer.phase !== 'focus' && <PhaseName colour={darkView.text} />}
      </View>
      <TimeLeft timer={timer} colour={darkView.text} ticking={ticking} alone />
      <View style={styles.below}>
        {taskShown && task !== null && (
          <Text numberOfLines={1} style={[text.strong, { color: darkView.text }]}>
            {task}
          </Text>
        )}
      </View>
    </View>
  );
}

/** Keeps the phone from locking by itself, for as long as it is drawn. */
function ScreenOn() {
  useKeepAwake();
  return null;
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
  scrolled: { flexGrow: 1 },
  page: { flexGrow: 1 },
  top: { gap: space.m },
  bar: { flexDirection: 'row', alignItems: 'flex-start', gap: space.l },
  modes: { flex: 1 },
  middle: { flexGrow: 1, justifyContent: 'center', gap: space.m },
  tight: { gap: space.xs },
  phase: { textAlign: 'center' },
  underTime: { gap: space.m },
  sideBySide: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  task: {
    alignSelf: 'center',
    maxWidth: '100%',
    flexShrink: 1,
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
  darkPage: { position: 'absolute', inset: 0 },
  above: { flex: 1, justifyContent: 'flex-end', paddingBottom: space.s },
  below: { flex: 1, alignItems: 'center', paddingTop: space.s },
  cover: { position: 'absolute', inset: 0 },
});
