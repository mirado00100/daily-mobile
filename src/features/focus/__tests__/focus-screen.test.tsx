import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';
import { AccessibilityInfo, AppState, BackHandler, type AppStateStatus } from 'react-native';

import { isLocked, showOverLockScreen, unlock } from '@/native/lock-screen';

import { Backdrop } from '@/components/backdrop/backdrop';
import { save } from '@/storage/saved';
import { storage } from '@/storage/storage';
import { focusSounds } from '@/theme/sounds';

import { FocusProvider, useFocus, useFocusSound } from '../focus-provider';
import { FocusScreen } from '../focus-screen';

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));
// Its endless animation would be computed frame by frame over whole sessions.
jest.mock('@/components/backdrop/backdrop', () => ({ Backdrop: jest.fn(() => null) }));
jest.mock('@/native/lock-screen', () => ({
  isLocked: jest.fn(() => false),
  showOverLockScreen: jest.fn(),
  unlock: jest.fn(async () => true),
}));
jest.mock('@/storage/storage');

const MINUTE = 60_000;
let sound: ReturnType<typeof useFocusSound>;
let dark: boolean;

function Watch() {
  const nextSound = useFocusSound();
  const nextDark = useFocus().dark;
  useEffect(() => {
    sound = nextSound;
    dark = nextDark;
  });
  return null;
}

const view = (focused = true) => (
  <FocusProvider>
    <FocusScreen focused={focused} openTasks={jest.fn()} />
    <Watch />
  </FocusProvider>
);
const show = () => render(view());
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const pick = (name: string) => fireEvent.press(screen.getByRole('radio', { name }));
const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));
/** Lets time pass, then touches the screen if it went dark. */
const waitThenTouch = async (ms: number) => {
  await wait(ms);
  if (dark) await press('Afficher les commandes');
};
const time = (written: string) => expect(screen.getByText(written)).toBeTruthy();

beforeEach(() => {
  jest.useFakeTimers();
  jest.mocked(useKeepAwake).mockClear();
  (storage as unknown as { clear(): void }).clear();
});
afterEach(() => jest.useRealTimers());

test('counts down a classic session, then a break, then waits', async () => {
  await show();
  time('00:25:00');
  expect(screen.getByText('Session 1 sur 4')).toBeTruthy();
  await press('Démarrer');
  await wait(1_000);
  time('00:24:59');
  await wait(25 * MINUTE);
  expect(screen.getByText('Petite pause')).toBeTruthy();
  await wait(5 * MINUTE);
  expect(screen.getByText('Session 2 sur 4')).toBeTruthy();
  time('00:25:00');
  expect(screen.getByRole('button', { name: 'Démarrer' })).toBeTruthy();
});

test('pauses, resumes and stops', async () => {
  await show();
  await press('Démarrer');
  await waitThenTouch(5 * MINUTE);
  await press('Pause');
  await wait(5 * MINUTE);
  time('00:20:00');
  await press('Reprendre');
  await waitThenTouch(MINUTE);
  time('00:19:00');
  await press('Arrêter');
  time('00:25:00');
});

test('each mode shows its time, and can’t be changed while the timer runs', async () => {
  await show();
  await pick('Profond');
  time('01:30:00');
  expect(screen.getByText('90 min, puis 20 min de pause')).toBeTruthy();
  await press('Démarrer');
  expect(screen.queryByRole('radio', { name: 'Classique' })).toBeNull();
});

test('the simple timer counts down from the chosen time, and says when it is over', async () => {
  await show();
  await pick('Simple');
  time('00:25:00');
  await press('5 minutes de plus');
  time('00:30:00');
  await press('5 minutes de moins');
  await press('5 minutes de moins');
  time('00:20:00');
  await press('Démarrer');
  await wait(20 * MINUTE);
  time('00:00:00');
  expect(screen.getByText('Terminé')).toBeTruthy();
});

test('goes on while the app is closed', async () => {
  const first = await show();
  await press('Démarrer');
  await first.unmount();
  jest.setSystemTime(Date.now() + 10 * MINUTE);
  await show();
  time('00:15:00');
});

test('a theme changes the image and the sound together, and is remembered', async () => {
  const first = await show();
  await press('Démarrer');
  expect(sound).toBe(focusSounds.blue);
  await pick('Rouge');
  expect(sound).toBe(focusSounds.red);
  expect(jest.mocked(Backdrop).mock.lastCall?.[0].theme).toBe('red');
  await first.unmount();
  await show();
  expect(screen.getByRole('radio', { name: 'Rouge' })).toBeChecked();
  expect(sound).toBe(focusSounds.red);
});

test('the sound plays only during a focus session', async () => {
  await show();
  expect(sound).toBeNull();
  await press('Démarrer');
  expect(sound).not.toBeNull();
  await press('Pause');
  expect(sound).toBeNull();
  await press('Reprendre');
  await wait(25 * MINUTE);
  expect(screen.getByText('Petite pause')).toBeTruthy();
  expect(sound).toBeNull();
});

test('the sound can be turned off, and stays off', async () => {
  const first = await show();
  await press('Démarrer');
  await fireEvent.press(screen.getByRole('switch', { name: 'Son' }));
  expect(sound).toBeNull();
  await first.unmount();
  await show();
  expect(screen.getByRole('switch', { name: 'Son' })).not.toBeChecked();
});

test('keeps the screen on only while the timer runs', async () => {
  await show();
  expect(useKeepAwake).not.toHaveBeenCalled();
  await press('Démarrer');
  expect(useKeepAwake).toHaveBeenCalled();
  await press('Pause');
  jest.mocked(useKeepAwake).mockClear();
  await wait(MINUTE);
  expect(useKeepAwake).not.toHaveBeenCalled();
});

test('darkens after 30 seconds without a touch, and a touch only brings the rest back', async () => {
  await show();
  await press('Démarrer');
  await wait(29_000);
  await fireEvent(screen.getByTestId('focus'), 'touchStart');
  await wait(29_000);
  expect(dark).toBe(false);
  await wait(1_000);
  expect(dark).toBe(true);
  time('00:24:01');
  expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull();
  await press('Afficher les commandes');
  expect(dark).toBe(false);
  expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
});

test('is bright again when a break starts, so that it can be seen', async () => {
  await show();
  await press('Démarrer');
  await wait(24 * MINUTE);
  expect(dark).toBe(true);
  await wait(MINUTE);
  expect(dark).toBe(false);
  expect(screen.getByText('Petite pause')).toBeTruthy();
  await wait(30_000);
  expect(dark).toBe(true);
});

test('doesn’t darken before the timer starts', async () => {
  await show();
  await wait(5 * MINUTE);
  expect(dark).toBe(false);
});

test('is bright again when a new session waits, and once it starts', async () => {
  await show();
  await press('Démarrer');
  await wait(31 * MINUTE);
  expect(dark).toBe(false);
  await press('Démarrer');
  expect(dark).toBe(false);
});

test('never darkens while a screen reader is on, which doesn’t touch the screen', async () => {
  jest.mocked(AccessibilityInfo.isScreenReaderEnabled).mockResolvedValueOnce(true);
  await show();
  await press('Démarrer');
  await wait(5 * MINUTE);
  expect(dark).toBe(false);
});

const tap = () => fireEvent.press(screen.getByTestId('focus-page'));

test('a double tap darkens at once, only while the timer runs', async () => {
  await show();
  await tap();
  await tap();
  expect(dark).toBe(false);
  await press('Démarrer');
  await tap();
  await wait(1_000);
  await tap();
  expect(dark).toBe(false);
  await wait(100);
  await tap();
  expect(dark).toBe(true);
});

test('the task stays below the time in the dark view, without its button', async () => {
  save('focus.v1', { task: 'Lire', tasks: ['Lire'] });
  await show();
  await press('Démarrer');
  await wait(30_000);
  expect(dark).toBe(true);
  expect(screen.getByText('Lire')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Lire, changer de tâche' })).toBeNull();
});

test('the dark view says nothing about a task when none is chosen', async () => {
  await show();
  await press('Démarrer');
  await wait(30_000);
  expect(screen.queryByText('Choisir une tâche')).toBeNull();
});

describe('over the lock screen', () => {
  let changeAppState: (state: AppStateStatus) => void;
  const lock = async (locked: boolean) => {
    jest.mocked(isLocked).mockReturnValue(locked);
    await act(async () => changeAppState('background'));
    await act(async () => changeAppState('active'));
  };
  beforeEach(() => {
    const listeners = new Set<(state: AppStateStatus) => void>();
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
      listeners.add(listener as never);
      return { remove: () => listeners.delete(listener as never) } as never;
    });
    changeAppState = (state) => listeners.forEach((listener) => listener(state));
    jest.mocked(isLocked).mockReturnValue(false);
    jest.mocked(unlock).mockClear().mockResolvedValue(true);
    jest.mocked(showOverLockScreen).mockClear();
  });
  afterEach(() => {
    // Restoring it would also remove what React Native's own mock gives.
    jest
      .mocked(AppState.addEventListener)
      .mockImplementation(() => ({ remove: jest.fn() }) as never);
  });

  test('is allowed only while the timer runs on this screen', async () => {
    const shown = await show();
    expect(showOverLockScreen).not.toHaveBeenCalledWith(true);
    await press('Démarrer');
    expect(showOverLockScreen).toHaveBeenLastCalledWith(true);
    await shown.rerender(view(false));
    expect(showOverLockScreen).toHaveBeenLastCalledWith(false);
    await shown.rerender(view());
    await press('Pause');
    expect(showOverLockScreen).toHaveBeenLastCalledWith(false);
  });

  test('shows the dark view, and only after another app the controls', async () => {
    await show();
    await press('Démarrer');
    await lock(false);
    expect(dark).toBe(false);
    await lock(true);
    expect(dark).toBe(true);
  });

  test('a touch asks to unlock before it shows the controls', async () => {
    await show();
    await press('Démarrer');
    await lock(true);
    jest.mocked(unlock).mockResolvedValueOnce(false);
    await press('Afficher les commandes');
    expect(unlock).toHaveBeenCalledTimes(1);
    expect(dark).toBe(true);
    await press('Afficher les commandes');
    expect(dark).toBe(false);
  });

  test('never shows the task, which anyone could read', async () => {
    save('focus.v1', { task: 'Lire', tasks: ['Lire'] });
    await show();
    await press('Démarrer');
    await wait(30_000);
    expect(screen.getByText('Lire')).toBeTruthy();
    // Gone before the phone draws the app over its lock screen.
    await act(async () => changeAppState('background'));
    expect(screen.queryByText('Lire')).toBeNull();
    await lock(true);
    expect(dark).toBe(true);
    expect(screen.queryByText('Lire')).toBeNull();
    await press('Afficher les commandes');
    expect(screen.getByText('Lire')).toBeTruthy();
  });

  test('nothing else appears there when the break ends', async () => {
    await show();
    await press('Démarrer');
    await lock(true);
    await wait(31 * MINUTE);
    expect(dark).toBe(true);
    expect(screen.queryByRole('button', { name: 'Démarrer' })).toBeNull();
    expect(showOverLockScreen).toHaveBeenLastCalledWith(false);
    await lock(false);
    expect(dark).toBe(false);
    expect(screen.getByRole('button', { name: 'Démarrer' })).toBeTruthy();
  });

  test('a session that ends just before the phone locks shows nothing else either', async () => {
    await show();
    await press('Démarrer');
    await act(async () => changeAppState('background'));
    await wait(26 * MINUTE);
    jest.mocked(isLocked).mockReturnValue(true);
    await act(async () => changeAppState('active'));
    expect(dark).toBe(true);
  });

  test('a break that starts there stays dark, with its name', async () => {
    await show();
    await press('Démarrer');
    await lock(true);
    await wait(26 * MINUTE);
    expect(dark).toBe(true);
    expect(screen.getByText('Petite pause')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull();
  });
});

test('the back button leaves the dark view, not the screen', async () => {
  const add = jest.spyOn(BackHandler, 'addEventListener');
  await show();
  await press('Démarrer');
  await wait(30_000);
  const back = add.mock.lastCall?.[1];
  let handled: unknown;
  await act(async () => {
    handled = back?.({} as never);
  });
  expect(handled).toBe(true);
  expect(dark).toBe(false);
});

test('leaves the dark view with the screen', async () => {
  const shown = await show();
  await press('Démarrer');
  await wait(30_000);
  expect(dark).toBe(true);
  await shown.rerender(view(false));
  expect(dark).toBe(false);
});
