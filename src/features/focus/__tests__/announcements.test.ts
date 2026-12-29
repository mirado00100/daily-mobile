import { announcements } from '../announcements';
import { newTimer, pause, settle, start } from '../timer';

const NOW = 1_800_000_000_000;
const MINUTE = 60_000;

test('announces the end of the session, then of its break', () => {
  const [session, rest, ...others] = announcements(start(newTimer('classic', 25), NOW));
  expect(session).toMatchObject({ at: NOW + 25 * MINUTE, then: { phase: 'short', session: 1 } });
  expect(rest).toMatchObject({ at: NOW + 30 * MINUTE, then: { phase: 'focus', session: 2 } });
  expect(others).toEqual([]);
});

test('announces only the end of a break that started', () => {
  const resting = settle(start(newTimer('classic', 25), NOW), NOW + 26 * MINUTE);
  expect(announcements(resting)).toEqual([
    expect.objectContaining({
      at: NOW + 30 * MINUTE,
      then: expect.objectContaining({ session: 2 }),
    }),
  ]);
});

test('announces the end of the simple timer', () => {
  expect(announcements(start(newTimer('simple', 10), NOW))).toEqual([
    expect.objectContaining({
      at: NOW + 10 * MINUTE,
      then: expect.objectContaining({ clock: { status: 'finished' } }),
    }),
  ]);
});

test('announces nothing while the timer waits', () => {
  const timer = newTimer('classic', 25);
  expect(announcements(timer)).toEqual([]);
  expect(announcements(pause(start(timer, NOW), NOW + MINUTE))).toEqual([]);
});
