import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { isLocked } from '@/native/lock-screen';
import { loadSaved, save } from '@/storage/saved';
import { focusThemeNames, type FocusTheme } from '@/theme/focus-themes';
import { focusSounds, type Sound } from '@/theme/sounds';

import { readLog } from './focus-log';
import {
  addTask,
  catchUp,
  changeTimer,
  chooseTask,
  removeTask,
  startState,
  type FocusState,
} from './focus-state';
import { newTimer, pause, readTimer, start, type Mode, type Timer } from './timer';

const KEY = 'focus.v1';

type Saved = FocusState & { theme: FocusTheme; sound: boolean };

const DEFAULTS: Saved = { ...startState, theme: 'blue', sound: true };

const isText = (value: unknown): value is string => typeof value === 'string';

function read(value: unknown): Saved {
  const { timer, theme, sound, task, tasks, log } = value as Partial<Saved>;
  return {
    timer: readTimer(timer) ?? DEFAULTS.timer,
    theme: theme && focusThemeNames.includes(theme) ? theme : DEFAULTS.theme,
    sound: typeof sound === 'boolean' ? sound : DEFAULTS.sound,
    task: isText(task) ? task : null,
    tasks: Array.isArray(tasks) ? tasks.filter(isText) : [],
    log: readLog(log) ?? [],
  };
}

const load = () => catchUp(loadSaved(KEY, read) ?? DEFAULTS, Date.now());

type Focus = Saved & {
  /** Only the time is shown, on a darkened image. */
  dark: boolean;
  setDark: (dark: boolean) => void;
  /** Ends what is over. For when timers may have stopped. */
  catchUp: () => void;
  choose: (mode: Mode, minutes: number) => void;
  start: () => void;
  pause: () => void;
  stop: () => void;
  changeTheme: (theme: FocusTheme) => void;
  changeSound: (on: boolean) => void;
  chooseTask: (task: string | null) => void;
  addTask: (name: string) => void;
  removeTask: (name: string) => void;
};

const FocusContext = createContext<Focus | null>(null);

/** Shares the focus timer, its theme and its tasks with the whole app, and remembers them. */
export function FocusProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(load);
  const [state, setState] = useState(loaded);
  const [dark, setDark] = useState(false);
  const { timer } = state;
  const endsAt = timer.clock.status === 'running' ? timer.clock.endsAt : null;

  // All in one value, so that a timer is never saved without the time it counted.
  // Nothing is written before a change: a failed reading must not erase what is there.
  useEffect(() => {
    if (state !== loaded) save(KEY, state);
  }, [state, loaded]);

  const catchUpNow = useCallback(() => {
    const now = Date.now();
    if (endsAt === null || now < endsAt) return;
    setState((last) => catchUp(last, now));
    // What starts now must be seen, but not by anyone who picks up a locked phone.
    // The phone may also lock a little after its screen turned off.
    if (AppState.currentState !== 'background' && !isLocked()) setDark(false);
  }, [endsAt]);

  useEffect(() => {
    if (endsAt === null) return;
    let timeout: ReturnType<typeof setTimeout>;
    // Late in the background, and early when the phone's clock goes back.
    const check = () => {
      clearTimeout(timeout);
      const now = Date.now();
      if (now < endsAt) {
        timeout = setTimeout(check, endsAt - now);
        return;
      }
      catchUpNow();
    };
    check();
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') check();
    });
    return () => {
      clearTimeout(timeout);
      subscription.remove();
    };
  }, [endsAt, catchUpNow]);

  const change = (changes: Partial<Saved>) => setState((last) => ({ ...last, ...changes }));
  const update = (next: (last: Saved, now: number) => Saved) => {
    const now = Date.now();
    setState((last) => next(last, now));
  };
  const move = (next: (timer: Timer, now: number) => Timer) =>
    update((last, now) => changeTimer(last, next, now));

  const focus: Focus = {
    ...state,
    dark,
    setDark,
    catchUp: catchUpNow,
    choose: (mode, minutes) => move(() => newTimer(mode, minutes)),
    start: () => {
      setDark(false);
      move(start);
    },
    pause: () => move(pause),
    stop: () => move(({ mode, minutes }) => newTimer(mode, minutes)),
    changeTheme: (theme) => change({ theme }),
    changeSound: (sound) => change({ sound }),
    chooseTask: (task) => update((last, now) => chooseTask(last, task, now)),
    addTask: (name) => update((last, now) => addTask(last, name, now)),
    removeTask: (name) => update((last, now) => removeTask(last, name, now)),
  };

  return <FocusContext value={focus}>{children}</FocusContext>;
}

export function useFocus(): Focus {
  const focus = use(FocusContext);
  if (!focus) throw new Error('useFocus needs a FocusProvider');
  return focus;
}

/** The sound of the theme during a session, and nothing during breaks and pauses. */
export function useFocusSound(): Sound | null {
  const { timer, theme, sound } = useFocus();
  const focusing = timer.phase === 'focus' && timer.clock.status === 'running';
  return sound && focusing ? focusSounds[theme] : null;
}

export const useFocusRunning = (): boolean => useFocus().timer.clock.status === 'running';
