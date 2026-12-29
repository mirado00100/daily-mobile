import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { loadSaved, save } from '@/storage/saved';
import { focusThemeNames, type FocusTheme } from '@/theme/focus-themes';
import { focusSounds, type Sound } from '@/theme/sounds';

import { MINUTES, newTimer, pause, readTimer, settle, start, type Mode, type Timer } from './timer';

const KEY = 'focus.v1';

type Saved = { timer: Timer; theme: FocusTheme; sound: boolean };

const DEFAULTS: Saved = { timer: newTimer('classic', MINUTES.first), theme: 'blue', sound: true };

function read(value: unknown): Saved | null {
  const { timer, theme, sound } = value as Partial<Saved>;
  return {
    timer: readTimer(timer) ?? DEFAULTS.timer,
    theme: theme && focusThemeNames.includes(theme) ? theme : DEFAULTS.theme,
    sound: typeof sound === 'boolean' ? sound : DEFAULTS.sound,
  };
}

function load(): Saved {
  const saved = loadSaved(KEY, read) ?? DEFAULTS;
  return { ...saved, timer: settle(saved.timer, Date.now()) };
}

type Focus = Saved & {
  /** Only the time is shown, on a darkened image. */
  dark: boolean;
  setDark: (dark: boolean) => void;
  choose: (mode: Mode, minutes: number) => void;
  start: () => void;
  pause: () => void;
  stop: () => void;
  changeTheme: (theme: FocusTheme) => void;
  changeSound: (on: boolean) => void;
};

const FocusContext = createContext<Focus | null>(null);

/** Shares the focus timer and its theme with the whole app, and remembers them. */
export function FocusProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(load);
  const [dark, setDark] = useState(false);
  const { timer } = state;
  const running = timer.clock.status === 'running';
  const endsAt = timer.clock.status === 'running' ? timer.clock.endsAt : null;

  useEffect(() => save(KEY, state), [state]);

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
      setState((last) => ({ ...last, timer: settle(last.timer, now) }));
      // What starts now must be seen.
      setDark(false);
    };
    check();
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') check();
    });
    return () => {
      clearTimeout(timeout);
      subscription.remove();
    };
  }, [endsAt]);

  const change = (changes: Partial<Saved>) => setState((last) => ({ ...last, ...changes }));

  const focus: Focus = {
    ...state,
    dark: dark && running,
    setDark,
    choose: (mode, minutes) => change({ timer: newTimer(mode, minutes) }),
    start: () => {
      setDark(false);
      change({ timer: start(timer, Date.now()) });
    },
    pause: () => change({ timer: pause(timer, Date.now()) }),
    stop: () => change({ timer: newTimer(timer.mode, timer.minutes) }),
    changeTheme: (theme) => change({ theme }),
    changeSound: (sound) => change({ sound }),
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
