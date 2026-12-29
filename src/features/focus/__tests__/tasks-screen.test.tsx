import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { storage } from '@/storage/storage';

import { FocusProvider } from '../focus-provider';
import { FocusScreen } from '../focus-screen';
import { TasksScreen } from '../tasks-screen';

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));
jest.mock('@/components/backdrop/backdrop', () => ({ Backdrop: () => null }));
jest.mock('@/storage/storage');

const MINUTE = 60_000;
const onDone = jest.fn();
const openTasks = jest.fn();
const show = () =>
  render(
    <FocusProvider>
      <FocusScreen openTasks={openTasks} />
      <TasksScreen onDone={onDone} />
    </FocusProvider>,
  );
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const add = async (name: string) => {
  const field = screen.getByLabelText('Nouvelle tâche');
  await fireEvent.changeText(field, name);
  await fireEvent(field, 'submitEditing');
};
const task = (name: string) => screen.getByRole('radio', { name });

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 29, 12) });
  onDone.mockClear();
  openTasks.mockClear();
  (storage as unknown as { clear(): void }).clear();
});
afterEach(() => jest.useRealTimers());

test('the task is written on the focus screen, where it can be changed', async () => {
  await show();
  await press('Choisir une tâche');
  expect(openTasks).toHaveBeenCalledTimes(1);
  await add('Rapport');
  expect(onDone).toHaveBeenCalledTimes(1);
  await press('Rapport, changer de tâche');
  expect(openTasks).toHaveBeenCalledTimes(2);
});

test('chooses, removes and remembers tasks', async () => {
  const first = await show();
  await add('Rapport');
  await add('Courrier');
  await fireEvent.press(task('Rapport, 0 min'));
  await first.unmount();
  await show();
  expect(task('Rapport, 0 min')).toBeChecked();
  await press('Retirer Rapport');
  expect(screen.queryByRole('radio', { name: 'Rapport, 0 min' })).toBeNull();
  expect(task('Sans tâche, 0 min')).toBeChecked();
  expect(task('Courrier, 0 min')).not.toBeChecked();
});

test('shows the time of today, of the week and of each task, removed ones too', async () => {
  await show();
  await add('Rapport');
  await press('Démarrer');
  await act(async () => jest.advanceTimersByTime(25 * MINUTE));
  expect(screen.getByLabelText('Aujourd’hui : 25 min, 1 session')).toBeTruthy();
  expect(screen.getByLabelText('Cette semaine : 25 min, 1 session')).toBeTruthy();
  expect(task('Rapport, 25 min')).toBeTruthy();
  await press('Retirer Rapport');
  expect(screen.getByLabelText('Tâches retirées : 25 min')).toBeTruthy();
  expect(screen.getByLabelText('Aujourd’hui : 25 min, 1 session')).toBeTruthy();
});

test('shows the time of the session in progress, before it is completed', async () => {
  await show();
  await add('Rapport');
  await press('Démarrer');
  await act(async () => jest.advanceTimersByTime(20 * MINUTE));
  expect(task('Rapport, 20 min')).toBeTruthy();
  expect(screen.getByLabelText('Aujourd’hui : 20 min, 0 session')).toBeTruthy();
});

test('saves the timer and its time together, and writes nothing before a change', async () => {
  const set = jest.spyOn(storage, 'set');
  await show();
  expect(set).not.toHaveBeenCalled();
  await press('Démarrer');
  set.mockClear();
  await act(async () => jest.advanceTimersByTime(25 * MINUTE));
  expect(set).toHaveBeenCalledTimes(1);
  set.mockRestore();
});

test('counts a session that ended while the app was closed', async () => {
  const first = await show();
  await press('Démarrer');
  await first.unmount();
  jest.setSystemTime(Date.now() + 90 * MINUTE);
  await show();
  expect(screen.getByLabelText('Aujourd’hui : 25 min, 1 session')).toBeTruthy();
});
