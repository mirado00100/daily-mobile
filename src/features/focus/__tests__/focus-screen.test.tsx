import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';

import { Backdrop } from '@/components/backdrop/backdrop';
import { storage } from '@/storage/storage';
import { focusSounds } from '@/theme/sounds';

import { FocusProvider, useFocus, useFocusSound } from '../focus-provider';
import { FocusScreen } from '../focus-screen';

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));
// Its endless animation would be computed frame by frame over whole sessions.
jest.mock('@/components/backdrop/backdrop', () => ({ Backdrop: jest.fn(() => null) }));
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

test('the time stays in place when the tab bar disappears', async () => {
  await show();
  const layout = (height: number) =>
    fireEvent(screen.getByTestId('focus'), 'layout', { nativeEvent: { layout: { height } } });
  await layout(700);
  await press('Démarrer');
  await wait(30_000);
  await layout(780);
  expect(screen.getByTestId('focus-page')).toHaveStyle({ height: 700 });
});

test('leaves the dark view with the screen', async () => {
  const shown = await show();
  await press('Démarrer');
  await wait(30_000);
  expect(dark).toBe(true);
  await shown.rerender(view(false));
  expect(dark).toBe(false);
});
