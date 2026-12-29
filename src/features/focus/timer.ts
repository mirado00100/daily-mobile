/** The focus timer, without any screen. A running timer is known by the moment it ends. */
import type { Spent } from './focus-log';

const SECOND = 1_000;
const MINUTE = 60 * SECOND;

export type Cycle = {
  /** In minutes. */
  focus: number;
  short: number;
  long: number;
  /** How many sessions come before the long break. */
  sessions: number;
};

export const cycles = {
  classic: { focus: 25, short: 5, long: 15, sessions: 4 },
  long: { focus: 50, short: 5, long: 15, sessions: 3 },
  short: { focus: 15, short: 3, long: 10, sessions: 4 },
  deep: { focus: 90, short: 20, long: 20, sessions: 1 },
} satisfies Record<string, Cycle>;

export type Mode = keyof typeof cycles | 'simple';
export const modes: Mode[] = ['classic', 'long', 'short', 'deep', 'simple'];

/** What the person can choose for the simple timer, in minutes. */
export const MINUTES = { least: 5, most: 180, step: 5, first: 25 };

const PHASES = ['focus', 'short', 'long'] as const;
type Phase = (typeof PHASES)[number];

type Clock =
  | { status: 'ready' }
  /** The time spent was last counted at `since`, when `toCount` was left. */
  | { status: 'running'; endsAt: number; since: number; toCount: number }
  | { status: 'paused'; left: number }
  /** Only the simple timer finishes: the others go on to a break, then to the next session. */
  | { status: 'finished' };

export type Timer = {
  mode: Mode;
  /** The length of the simple timer, kept when another mode is chosen. */
  minutes: number;
  phase: Phase;
  session: number;
  clock: Clock;
};

export const newTimer = (mode: Mode, minutes: number): Timer => ({
  mode,
  minutes,
  phase: 'focus',
  session: 1,
  clock: { status: 'ready' },
});

const lengthOf = ({ mode, minutes, phase }: Timer) =>
  (mode === 'simple' ? minutes : cycles[mode][phase]) * MINUTE;

export const sessionsOf = (mode: Mode) => (mode === 'simple' ? 1 : cycles[mode].sessions);

/** True before the first session and after the simple timer: the mode can then be changed. */
export const isUnstarted = ({ phase, session, clock }: Timer) =>
  clock.status === 'finished' || (clock.status === 'ready' && phase === 'focus' && session === 1);

export function timeLeft(timer: Timer, now: number): number {
  const { clock } = timer;
  switch (clock.status) {
    case 'ready':
      return lengthOf(timer);
    case 'running':
      return Math.min(Math.max(clock.endsAt - now, 0), lengthOf(timer));
    case 'paused':
      return clock.left;
    case 'finished':
      return 0;
  }
}

/** Catches up with what ended before now. Gives the same timer back when nothing did. */
export function settle(timer: Timer, now: number): Timer {
  const { mode, phase, session, clock } = timer;
  if (clock.status !== 'running' || now < clock.endsAt) return timer;
  if (mode === 'simple') return { ...timer, clock: { status: 'finished' } };
  if (phase === 'focus') {
    const rest: Timer = { ...timer, phase: session === sessionsOf(mode) ? 'long' : 'short' };
    const endsAt = clock.endsAt + lengthOf(rest);
    return settle(
      { ...rest, clock: { status: 'running', endsAt, since: clock.endsAt, toCount: 0 } },
      now,
    );
  }
  return {
    ...timer,
    phase: 'focus',
    session: phase === 'long' ? 1 : session + 1,
    clock: { status: 'ready' },
  };
}

/** The time of a running session that is not counted yet. Breaks don't count. */
export function focusSpent(timer: Timer, now: number): Spent | null {
  const { phase, clock } = timer;
  if (clock.status !== 'running' || phase !== 'focus') return null;
  const ms = Math.max(clock.toCount - timeLeft(timer, now), 0);
  return { from: clock.since, ms, completed: now >= clock.endsAt };
}

/** The same running timer, once its time was counted. A clock that goes back changes nothing. */
export function counted(timer: Timer, spent: Spent, now: number): Timer {
  const { clock } = timer;
  return clock.status === 'running'
    ? { ...timer, clock: { ...clock, since: now, toCount: clock.toCount - spent.ms } }
    : timer;
}

/** Starts or resumes. */
export function start(timer: Timer, now: number): Timer {
  if (timer.clock.status === 'running') return timer;
  const left = timer.clock.status === 'paused' ? timer.clock.left : lengthOf(timer);
  return { ...timer, clock: { status: 'running', endsAt: now + left, since: now, toCount: left } };
}

export function pause(timer: Timer, now: number): Timer {
  const settled = settle(timer, now);
  return settled.clock.status === 'running'
    ? { ...settled, clock: { status: 'paused', left: timeLeft(settled, now) } }
    : settled;
}

/** `hh:mm:ss`. A second is shown until it is over, so that zero means the end. */
export function formatLeft(left: number): string {
  const seconds = Math.ceil(left / SECOND);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
}

const isNumber = (value: unknown): value is number => Number.isFinite(value);

function readClock(value: unknown): Clock | null {
  const { status, endsAt, since, toCount, left } = value as Partial<
    Record<'status' | 'endsAt' | 'since' | 'toCount' | 'left', unknown>
  >;
  if (status === 'ready' || status === 'finished') return { status };
  // The first version didn't count the time: that session is then left out.
  if (status === 'running' && isNumber(endsAt))
    return isNumber(since) && isNumber(toCount)
      ? { status, endsAt, since, toCount }
      : { status, endsAt, since: endsAt, toCount: 0 };
  if (status === 'paused' && isNumber(left)) return { status, left };
  return null;
}

/** Checks a saved timer, because an older version may have written it. */
export function readTimer(value: unknown): Timer | null {
  const { mode, minutes, phase, session, clock } = (value ?? {}) as Partial<Timer>;
  const goodClock = readClock(clock ?? {});
  return mode !== undefined &&
    modes.includes(mode) &&
    phase !== undefined &&
    PHASES.includes(phase) &&
    isNumber(minutes) &&
    minutes >= MINUTES.least &&
    minutes <= MINUTES.most &&
    isNumber(session) &&
    session >= 1 &&
    session <= sessionsOf(mode) &&
    goodClock
    ? { mode, minutes, phase, session, clock: goodClock }
    : null;
}
