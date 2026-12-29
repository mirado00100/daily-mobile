import { addTime, readLog, summary, type Entry } from '../focus-log';

const HOUR = 3_600_000;
/** Tuesday 29 December 2026 at noon, on the phone's clock. */
const TUESDAY = new Date(2026, 11, 29, 12).getTime();
const DAY = 24 * HOUR;
const spent = (from: number, ms: number, completed = false) => ({ from, ms, completed });

test('adds up the time of a day and task in one entry', () => {
  let log: Entry[] = [];
  log = addTime(log, 'Report', spent(TUESDAY, HOUR, true));
  log = addTime(log, 'Report', spent(TUESDAY + HOUR, HOUR));
  log = addTime(log, null, spent(TUESDAY, HOUR));
  expect(log).toEqual([
    { day: '2026-12-29', task: 'Report', ms: 2 * HOUR, sessions: 1 },
    { day: '2026-12-29', task: null, ms: HOUR, sessions: 0 },
  ]);
});

test('counts nothing for no time', () => {
  expect(addTime([], null, spent(TUESDAY, 0))).toEqual([]);
});

test('sums today, the week from Monday, and each task', () => {
  let log: Entry[] = [];
  log = addTime(log, 'Report', spent(TUESDAY, HOUR, true));
  log = addTime(log, null, spent(TUESDAY - DAY, 2 * HOUR, true));
  log = addTime(log, 'Report', spent(TUESDAY - 2 * DAY, 4 * HOUR, true)); // Sunday.
  const { today, week, byTask } = summary(log, TUESDAY);
  expect(today).toEqual({ ms: HOUR, sessions: 1 });
  expect(week).toEqual({ ms: 3 * HOUR, sessions: 2 });
  expect(byTask.get('Report')).toBe(5 * HOUR);
  expect(byTask.get(null)).toBe(2 * HOUR);
});

test('Sunday still belongs to the week that started on Monday', () => {
  const log = addTime([], null, spent(TUESDAY - DAY, HOUR));
  expect(summary(log, TUESDAY + 5 * DAY).week.ms).toBe(HOUR);
  expect(summary(log, TUESDAY + 6 * DAY).week.ms).toBe(0);
});

test('reads back what it saved, without broken entries', () => {
  const good = { day: '2026-12-29', task: null, ms: 5, sessions: 0 };
  expect(readLog([good, null, { ...good, ms: 'x' }, { ...good, day: 3 }])).toEqual([good]);
  expect(readLog({})).toBeNull();
});
