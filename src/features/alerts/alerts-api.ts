import { isObject, request } from '@/api/request';
import { roundedPosition, type Position } from '@/features/weather/places';

/** The most severe first. */
export const SEVERITIES = ['extreme', 'severe', 'moderate', 'minor', 'unknown'] as const;
export type Severity = (typeof SEVERITIES)[number];

/** An official alert, in its issuer's own words. */
export type Alert = {
  id: string;
  /** The language it is written in, which can differ from the app's. */
  language: string;
  event: string;
  severity: Severity;
  description: string | null;
  instruction: string | null;
  area: string | null;
  issuer: string | null;
  url: string | null;
  sent: string;
  onset: string | null;
  expires: string | null;
};

export type Alerts = {
  /** False when no source announces alerts for the place. That doesn't mean there is no danger. */
  covered: boolean;
  alerts: Alert[];
  source: { name: string; url: string } | null;
  retrievedAt: string | null;
};

const isTime = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value));
const isTimeOrNull = (value: unknown): value is string | null => value === null || isTime(value);
const textOrNull = (value: unknown) => (typeof value === 'string' && value.trim() ? value : null);
const webPageOrNull = (value: unknown) =>
  typeof value === 'string' && /^https?:\/\//i.test(value) ? value : null;

function readAlert(value: unknown): Alert | null {
  if (!isObject(value)) return null;
  const { id, language, event, severity, sent, onset, expires } = value;
  if (typeof id !== 'string' || typeof language !== 'string' || !textOrNull(event)) return null;
  if (!isTime(sent) || !isTimeOrNull(onset) || !isTimeOrNull(expires)) return null;
  return {
    id,
    language,
    event: String(event),
    severity: SEVERITIES.find((known) => known === severity) ?? 'unknown',
    description: textOrNull(value.description),
    instruction: textOrNull(value.instruction),
    area: textOrNull(value.area),
    issuer: textOrNull(value.issuer),
    url: webPageOrNull(value.url),
    sent,
    onset,
    expires,
  };
}

/** One alert that can't be read makes the whole answer unusable: leaving it out would hide a danger. */
export function readAlerts(value: unknown): Alerts | null {
  if (!isObject(value)) return null;
  if (value.covered === false) {
    return { covered: false, alerts: [], source: null, retrievedAt: null };
  }
  if (value.covered !== true || !Array.isArray(value.alerts) || !isTime(value.retrievedAt)) {
    return null;
  }

  const alerts = value.alerts.map(readAlert).filter((alert) => alert !== null);
  if (alerts.length < value.alerts.length) return null;

  const { source } = value;
  const url = isObject(source) ? webPageOrNull(source.url) : null;
  return {
    covered: true,
    alerts,
    source:
      isObject(source) && typeof source.name === 'string' && url
        ? { name: source.name, url }
        : null,
    retrievedAt: value.retrievedAt,
  };
}

/** Alerts come in every language, so the app's own language isn't sent. */
export function fetchAlerts(position: Position): Promise<Alerts> {
  const { latitude, longitude } = roundedPosition(position);
  return request(`/weather/alerts?latitude=${latitude}&longitude=${longitude}`, readAlerts);
}
