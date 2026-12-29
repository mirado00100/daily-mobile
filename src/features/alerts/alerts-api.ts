import {
  isObject,
  isTime,
  isWebPage,
  readAll,
  readSource,
  request,
  type Source,
} from '@/api/request';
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
  source: Source | null;
  retrievedAt: string | null;
};

const isTimeOrNull = (value: unknown): value is string | null => value === null || isTime(value);
const textOrNull = (value: unknown) => (typeof value === 'string' && value.trim() ? value : null);
const webPageOrNull = (value: unknown) => (isWebPage(value) ? value : null);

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
  const alerts = readAll(value.alerts, readAlert);
  if (value.covered !== true || !alerts || !isTime(value.retrievedAt)) return null;
  return {
    covered: true,
    alerts,
    source: readSource(value.source),
    retrievedAt: value.retrievedAt,
  };
}

/** Alerts come in every language, so the app's own language isn't sent. */
export function fetchAlerts(position: Position): Promise<Alerts> {
  const { latitude, longitude } = roundedPosition(position);
  return request(`/weather/alerts?latitude=${latitude}&longitude=${longitude}`, readAlerts);
}
