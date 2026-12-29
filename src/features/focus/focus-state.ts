/** The timer together with the tasks and the time they took, without any screen. */
import { addTime, type Entry } from './focus-log';
import { counted, focusSpent, MINUTES, newTimer, settle, type Timer } from './timer';

export type FocusState = {
  timer: Timer;
  /** The current task, by its name. */
  task: string | null;
  /** The latest first. */
  tasks: string[];
  log: Entry[];
};

export const NAME_LENGTH = 60;

export const startState: FocusState = {
  timer: newTimer('classic', MINUTES.first),
  task: null,
  tasks: [],
  log: [],
};

const asItIs = (timer: Timer) => timer;

/** Every change to the timer goes through here, so that the time spent is counted, and only once. */
export function changeTimer<State extends FocusState>(
  state: State,
  change: (timer: Timer, now: number) => Timer,
  now: number,
): State {
  const spent = focusSpent(state.timer, now);
  if (!spent) return { ...state, timer: change(settle(state.timer, now), now) };
  return {
    ...state,
    log: addTime(state.log, state.task, spent),
    timer: change(settle(counted(state.timer, spent, now), now), now),
  };
}

/** Counts a session that ended, and leaves one that goes on as it is. */
export const catchUp = <State extends FocusState>(state: State, now: number): State =>
  settle(state.timer, now) === state.timer ? state : changeTimer(state, asItIs, now);

/** The time so far stays with the task before. */
export const chooseTask = <State extends FocusState>(
  state: State,
  task: string | null,
  now: number,
): State => ({ ...changeTimer(state, asItIs, now), task });

export function addTask<State extends FocusState>(state: State, name: string, now: number): State {
  const tidy = name.trim().replace(/\s+/g, ' ').slice(0, NAME_LENGTH);
  if (!tidy) return state;
  // A removed task is only in the log.
  const names = [...state.tasks, ...state.log.map(({ task }) => task ?? '')];
  const task = names.find((known) => known.toLowerCase() === tidy.toLowerCase()) ?? tidy;
  const next = chooseTask(state, task, now);
  return next.tasks.includes(task) ? next : { ...next, tasks: [task, ...next.tasks] };
}

export function removeTask<State extends FocusState>(
  state: State,
  name: string,
  now: number,
): State {
  const next = state.task === name ? chooseTask(state, null, now) : state;
  return { ...next, tasks: next.tasks.filter((task) => task !== name) };
}
