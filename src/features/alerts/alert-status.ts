import { SEVERITIES, type Alert, type Alerts } from './alerts-api';

const HOUR = 60 * 60 * 1000;
/** After this time a new alert may exist, so "no alert" can't be said any more. */
const TRUSTED_FOR = HOUR;
/** The API does the same for an alert without an end. */
const LIFE_WITHOUT_END = 24 * HOUR;

export type AlertStatus =
  /** `outdated` when the last check is old: another alert may exist. */
  | { kind: 'active'; alerts: Alert[]; outdated: boolean }
  | { kind: 'none' }
  /** There may be an alert. Never show this as "no alert". */
  | { kind: 'unknown' }
  | { kind: 'checking' }
  /** No source announces alerts for this place. */
  | { kind: 'elsewhere' };

function endOf({ sent, onset, expires }: Alert): number {
  if (expires) return Date.parse(expires);
  return Math.max(Date.parse(sent), onset ? Date.parse(onset) : 0) + LIFE_WITHOUT_END;
}

export function alertStatus(
  answer: Alerts | undefined,
  now: number,
  checking: boolean,
): AlertStatus {
  if (answer && !answer.covered) return { kind: 'elsewhere' };

  // A check in the future means that the phone's clock is wrong, so its age is unknown.
  const age = answer?.retrievedAt ? Math.abs(now - Date.parse(answer.retrievedAt)) : Infinity;
  const recent = age < TRUSTED_FOR;

  const alerts = (answer?.alerts ?? [])
    .filter((alert) => endOf(alert) > now)
    .sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity));
  if (alerts.length > 0) return { kind: 'active', alerts, outdated: !recent };

  if (recent) return { kind: 'none' };
  return { kind: checking ? 'checking' : 'unknown' };
}

/** An alert can come in several languages, under one id. Its translations are not other alerts. */
export function countAlerts(alerts: Alert[]): number {
  const counts = new Map<string, number>();
  for (const { id, language } of alerts) {
    const same = alerts.filter((other) => other.id === id && other.language === language).length;
    counts.set(id, Math.max(counts.get(id) ?? 0, same));
  }
  return [...counts.values()].reduce((total, count) => total + count, 0);
}
