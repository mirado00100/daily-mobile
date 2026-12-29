import { act, render } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

import { storage } from '@/storage/storage';

import { FocusNotifier } from '../focus-notifier';
import { FocusProvider, useFocus } from '../focus-provider';

const mockNavigate = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: mockNavigate }) }));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 6 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(async () => ''),
  cancelScheduledNotificationAsync: jest.fn(async () => {}),
  getLastNotificationResponse: jest.fn(() => null),
  clearLastNotificationResponse: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));
jest.mock('@/storage/storage');

const MINUTE = 60_000;
const NOW = new Date(2026, 11, 30, 9).getTime();
let focus: ReturnType<typeof useFocus>;
function Watch() {
  const next = useFocus();
  useEffect(() => {
    focus = next;
  });
  return null;
}
const show = () =>
  render(
    <FocusProvider>
      <FocusNotifier />
      <Watch />
    </FocusProvider>,
  );
const scheduled = () =>
  jest
    .mocked(Notifications.scheduleNotificationAsync)
    .mock.calls.map(([{ content, trigger }]) => [
      ((trigger as { date: number }).date - NOW) / MINUTE,
      content.title,
      content.body,
    ]);
const allow = (granted: boolean, canAskAgain = true) =>
  jest
    .mocked(Notifications.getPermissionsAsync)
    .mockResolvedValue({ granted, canAskAgain } as never);

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
  jest.clearAllMocks();
  (storage as unknown as { clear(): void }).clear();
  allow(true);
});
afterEach(() => jest.useRealTimers());

test('schedules the end of the session and of its break', async () => {
  await show();
  expect(Notifications.getPermissionsAsync).not.toHaveBeenCalled();
  await act(async () => focus.start());
  expect(scheduled()).toEqual([
    [25, 'Petite pause', '5 min pour souffler.'],
    [30, 'La pause est finie', 'Session 2 sur 4, quand vous voulez.'],
  ]);
  expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
});

test('cancels them when the timer is paused', async () => {
  await show();
  await act(async () => focus.start());
  await act(async () => focus.pause());
  expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(2);
});

test('never cancels the one that is due when a session ends', async () => {
  await show();
  await act(async () => focus.start());
  const [first] = jest.mocked(Notifications.scheduleNotificationAsync).mock.calls;
  await act(async () => jest.advanceTimersByTime(25 * MINUTE));
  expect(focus.timer.phase).toBe('short');
  expect(Notifications.cancelScheduledNotificationAsync).not.toHaveBeenCalledWith(
    first?.[0].identifier,
  );
});

test('asks for the permission at the first start, and respects a refusal', async () => {
  allow(false);
  jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValue({ granted: false } as never);
  await show();
  await act(async () => focus.start());
  expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(scheduled()).toEqual([]);
  // The break starts, then another session: Android would still accept the question.
  await act(async () => jest.advanceTimersByTime(30 * MINUTE));
  await act(async () => focus.start());
  expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
});

test('schedules nothing when the timer was stopped during the question', async () => {
  allow(false);
  let answer = (_: never) => {};
  jest
    .mocked(Notifications.requestPermissionsAsync)
    .mockReturnValue(new Promise((resolve) => (answer = resolve)));
  await show();
  await act(async () => focus.start());
  await act(async () => focus.stop());
  await act(async () => answer({ granted: true } as never));
  expect(scheduled()).toEqual([]);
});

test('the timer goes on when notifications fail', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation();
  jest.mocked(Notifications.getPermissionsAsync).mockRejectedValue(new Error('no'));
  await show();
  await act(async () => focus.start());
  expect(focus.timer.clock.status).toBe('running');
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});

test('leaves them when the app is closed', async () => {
  const shown = await show();
  await act(async () => focus.start());
  await shown.unmount();
  expect(Notifications.cancelScheduledNotificationAsync).not.toHaveBeenCalled();
});

test('a press that opened the app leads to Focus, once', async () => {
  jest.mocked(Notifications.getLastNotificationResponse).mockReturnValueOnce({} as never);
  await show();
  expect(mockNavigate).toHaveBeenCalledWith('/focus');
  expect(Notifications.clearLastNotificationResponse).toHaveBeenCalled();
});

test('a press on a notification opens Focus', async () => {
  await show();
  const [listener] = jest.mocked(Notifications.addNotificationResponseReceivedListener).mock
    .lastCall as [(response: never) => void];
  await act(async () => listener({} as never));
  expect(mockNavigate).toHaveBeenCalledWith('/focus');
});
