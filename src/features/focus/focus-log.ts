/** The time spent focusing, added up by day and task. */
export type Entry = {
  /** YYYY-MM-DD, on the phone's clock. */
  day: string;
  task: string | null;
  ms: number;
  /** Only the completed ones. */
  sessions: number;
};

export type Spent = { from: number; ms: number; completed: boolean };

type Total = { ms: number; sessions: number };

function dayOf(date: Date): string {
  const two = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function addTime(log: Entry[], task: string | null, spent: Spent): Entry[] {
  const { from, ms, completed } = spent;
  if (ms <= 0 && !completed) return log;
  const day = dayOf(new Date(from));
  const known = log.find((entry) => entry.day === day && entry.task === task);
  const entry: Entry = {
    day,
    task,
    ms: (known?.ms ?? 0) + ms,
    sessions: (known?.sessions ?? 0) + (completed ? 1 : 0),
  };
  return known ? log.map((other) => (other === known ? entry : other)) : [...log, entry];
}

/** The totals to show. Weeks start on Monday. */
export function summary(log: Entry[], now: number) {
  const date = new Date(now);
  const today = dayOf(date);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  const monday = dayOf(date);

  const total = (entries: Entry[]): Total =>
    entries.reduce(
      (sum, { ms, sessions }) => ({ ms: sum.ms + ms, sessions: sum.sessions + sessions }),
      { ms: 0, sessions: 0 },
    );
  const byTask = new Map<string | null, number>();
  for (const { task, ms } of log) byTask.set(task, (byTask.get(task) ?? 0) + ms);

  return {
    today: total(log.filter(({ day }) => day === today)),
    week: total(log.filter(({ day }) => day >= monday && day <= today)),
    byTask,
  };
}

function isEntry(value: unknown): value is Entry {
  const { day, task, ms, sessions } = (value ?? {}) as Partial<Entry>;
  return (
    typeof day === 'string' &&
    (task === null || typeof task === 'string') &&
    Number.isFinite(ms) &&
    Number.isFinite(sessions)
  );
}

/** Checks a saved log, because an older version may have written it. */
export const readLog = (value: unknown): Entry[] | null =>
  Array.isArray(value) ? value.filter(isEntry) : null;
