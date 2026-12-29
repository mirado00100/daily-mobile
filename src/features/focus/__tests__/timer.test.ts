import {
  formatLeft,
  newTimer,
  pause,
  readTimer,
  settle,
  start,
  timeLeft,
  type Timer,
} from '../timer';

const NOW = 1_800_000_000_000;
const MINUTE = 60_000;
const classic = newTimer('classic', 25);

/** Starts the timer, then lets it run past the end of the phase by the given time. */
const endOf = (timer: Timer, now: number, minutes: number) =>
  settle(start(timer, now), now + minutes * MINUTE);

test.each([
  [25 * MINUTE, '00:25:00'],
  [90 * MINUTE, '01:30:00'],
  [59_001, '00:01:00'],
  [59_000, '00:00:59'],
  [1, '00:00:01'],
  [0, '00:00:00'],
])('writes %s ms as %s', (left, written) => expect(formatLeft(left)).toBe(written));

test('counts down from the length of the session', () => {
  expect(timeLeft(classic, NOW)).toBe(25 * MINUTE);
  const running = start(classic, NOW);
  expect(timeLeft(running, NOW + 10 * MINUTE)).toBe(15 * MINUTE);
  expect(timeLeft(running, NOW + 60 * MINUTE)).toBe(0);
});

test('never shows more than the length of the session, even when the clock goes back', () => {
  expect(timeLeft(start(classic, NOW), NOW - 60 * MINUTE)).toBe(25 * MINUTE);
});

test('keeps the time left during a pause', () => {
  const paused = pause(start(classic, NOW), NOW + 10 * MINUTE);
  expect(timeLeft(paused, NOW + 500 * MINUTE)).toBe(15 * MINUTE);
  const again = start(paused, NOW + 500 * MINUTE);
  expect(timeLeft(again, NOW + 501 * MINUTE)).toBe(14 * MINUTE);
});

test('starts the break by itself, from the moment the session ended', () => {
  const resting = endOf(classic, NOW, 27);
  expect(resting).toMatchObject({ phase: 'short', session: 1, clock: { status: 'running' } });
  expect(timeLeft(resting, NOW + 27 * MINUTE)).toBe(3 * MINUTE);
});

test('waits for the person before the next session', () => {
  expect(endOf(classic, NOW, 31)).toMatchObject({
    phase: 'focus',
    session: 2,
    clock: { status: 'ready' },
  });
});

test.each([
  ['classic', 4, 40, 15],
  ['long', 3, 65, 15],
  ['short', 4, 25, 10],
  ['deep', 1, 110, 20],
] as const)(
  '%s has a long break after %s sessions, then starts again',
  (mode, sessions, all, rest) => {
    let timer = newTimer(mode, 25);
    for (let session = 1; session < sessions; session++) {
      timer = endOf(timer, NOW, 500);
      expect(timer).toMatchObject({ phase: 'focus', session: session + 1 });
    }
    const resting = endOf(timer, NOW, all - rest);
    expect(resting.phase).toBe('long');
    expect(timeLeft(resting, NOW + (all - rest) * MINUTE)).toBe(rest * MINUTE);
    expect(settle(resting, NOW + all * MINUTE)).toEqual(newTimer(mode, 25));
  },
);

test('the simple timer ends without a break, and can start again', () => {
  const finished = endOf(newTimer('simple', 40), NOW, 41);
  expect(finished.clock).toEqual({ status: 'finished' });
  expect(timeLeft(finished, NOW)).toBe(0);
  expect(timeLeft(start(finished, NOW), NOW)).toBe(40 * MINUTE);
});

test('a session that ended is not paused', () => {
  expect(pause(start(classic, NOW), NOW + 31 * MINUTE)).toMatchObject({
    session: 2,
    clock: { status: 'ready' },
  });
});

test('reads back what it saved, and nothing else', () => {
  for (const timer of [classic, start(classic, NOW), pause(start(classic, NOW), NOW + MINUTE)]) {
    expect(readTimer(JSON.parse(JSON.stringify(timer)))).toEqual(timer);
  }
  for (const wrong of [
    null,
    {},
    { ...classic, mode: 'other' },
    { ...classic, phase: 'nap' },
    { ...classic, session: 9 },
    { ...classic, minutes: 0 },
    { ...classic, clock: { status: 'running' } },
    { ...classic, clock: { status: 'paused', left: 'x' } },
  ]) {
    expect(readTimer(wrong)).toBeNull();
  }
});
