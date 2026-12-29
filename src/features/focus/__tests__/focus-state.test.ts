import {
  addTask,
  catchUp,
  changeTimer,
  chooseTask,
  removeTask,
  startState,
  type FocusState,
} from '../focus-state';
import { newTimer, pause, start } from '../timer';

const NOW = new Date(2026, 11, 29, 12).getTime();
const MINUTE = 60_000;
const stay = <T>(timer: T) => timer;
const times = (state: FocusState) =>
  state.log.map(({ task, ms, sessions }) => [task, ms / MINUTE, sessions]);
const started = (task: string | null) =>
  changeTimer(task ? addTask(startState, task, NOW) : startState, start, NOW);

test('counts a completed session, and not its break', () => {
  const state = changeTimer(started('Report'), stay, NOW + 28 * MINUTE);
  expect(state.timer.phase).toBe('short');
  expect(times(state)).toEqual([['Report', 25, 1]]);
  expect(times(changeTimer(state, pause, NOW + 29 * MINUTE))).toEqual([['Report', 25, 1]]);
});

test('counts a session that was paused, then stopped', () => {
  let state = changeTimer(started(null), pause, NOW + 10 * MINUTE);
  expect(times(state)).toEqual([[null, 10, 0]]);
  state = changeTimer(state, start, NOW + 60 * MINUTE);
  state = changeTimer(state, () => newTimer('classic', 25), NOW + 65 * MINUTE);
  expect(times(state)).toEqual([[null, 15, 0]]);
});

test('counts the same time once, however often it is checked', () => {
  let state = started(null);
  for (const minute of [5, 5, 10, 10, 25, 26])
    state = changeTimer(state, stay, NOW + minute * MINUTE);
  expect(times(state)).toEqual([[null, 25, 1]]);
});

test('gives each task its part of the session, which goes on', () => {
  let state = addTask(started('Report'), 'Mail', NOW + 10 * MINUTE);
  expect(state.timer.clock).toMatchObject({ status: 'running', endsAt: NOW + 25 * MINUTE });
  state = changeTimer(state, stay, NOW + 25 * MINUTE);
  expect(times(state)).toEqual([
    ['Report', 10, 0],
    ['Mail', 15, 1],
  ]);
});

test('counts nothing when the clock goes back, and never more than the session', () => {
  expect(times(changeTimer(started(null), pause, NOW - 60 * MINUTE))).toEqual([]);
  expect(times(changeTimer(started(null), stay, NOW + 9_000 * MINUTE))).toEqual([[null, 25, 1]]);
});

test('never counts more than the session when the clock goes back during it', () => {
  let state = addTask(started('A'), 'B', NOW - 50 * MINUTE);
  for (const minute of [-30, -10, 10, 25])
    state = chooseTask(state, state.task === 'A' ? 'B' : 'A', NOW + minute * MINUTE);
  expect(state.log.reduce((sum, { ms }) => sum + ms, 0)).toBe(25 * MINUTE);
});

test('a session that passes midnight counts for the day it started, even when checked later', () => {
  const late = new Date(2026, 11, 29, 23, 50).getTime();
  let state = changeTimer(startState, start, late);
  state = catchUp(state, late + 15 * MINUTE);
  state = catchUp(state, late + 25 * MINUTE);
  expect(state.log).toEqual([{ day: '2026-12-29', task: null, ms: 25 * MINUTE, sessions: 1 }]);
});

test('a removed task added again finds its time, whatever its capitals', () => {
  let state = removeTask(started('Report'), 'Report', NOW + 5 * MINUTE);
  state = addTask(state, 'REPORT', NOW + 5 * MINUTE);
  expect(state).toMatchObject({ task: 'Report', tasks: ['Report'] });
});

test('adds a tidy name once, the latest first, and chooses it', () => {
  let state = addTask(startState, '  Write   the report ', NOW);
  state = addTask(state, 'Mail', NOW);
  expect(state).toMatchObject({ task: 'Mail', tasks: ['Mail', 'Write the report'] });
  state = addTask(state, 'write the REPORT', NOW);
  expect(state).toMatchObject({ task: 'Write the report', tasks: ['Mail', 'Write the report'] });
  expect(addTask(state, '   ', NOW)).toBe(state);
});

test('a removed task leaves its time, and is no longer the current one', () => {
  const state = removeTask(started('Report'), 'Report', NOW + 5 * MINUTE);
  expect(state).toMatchObject({ task: null, tasks: [] });
  expect(times(state)).toEqual([['Report', 5, 0]]);
  const other = removeTask(addTask(addTask(startState, 'A', NOW), 'B', NOW), 'A', NOW);
  expect(other).toMatchObject({ task: 'B', tasks: ['B'] });
});

test('can go without a task', () => {
  expect(chooseTask(addTask(startState, 'A', NOW), null, NOW)).toMatchObject({
    task: null,
    tasks: ['A'],
  });
});
