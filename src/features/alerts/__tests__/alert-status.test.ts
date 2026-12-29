import { alertStatus, countAlerts } from '../alert-status';
import { noAlerts, notCovered, rainfall } from './sample';

const at = (time: string) => Date.parse(`${time}+03:00`);
const NOON = at('2026-12-29T13:05:00');
const active = { ...noAlerts, alerts: [rainfall] };

test('no alert is only said after a recent check', () => {
  expect(alertStatus(noAlerts, NOON, false)).toEqual({ kind: 'none' });
  expect(alertStatus(noAlerts, at('2026-12-29T14:01:00'), false)).toEqual({ kind: 'unknown' });
  expect(alertStatus(noAlerts, at('2026-12-29T14:01:00'), true)).toEqual({ kind: 'checking' });
});

test('a phone whose clock is behind does not make an old check look recent', () => {
  expect(alertStatus(noAlerts, at('2026-12-29T10:00:00'), false)).toEqual({ kind: 'unknown' });
});

test('without an answer, nothing is known', () => {
  expect(alertStatus(undefined, NOON, true)).toEqual({ kind: 'checking' });
  expect(alertStatus(undefined, NOON, false)).toEqual({ kind: 'unknown' });
});

test('a place that is not covered is not a place without alerts', () => {
  expect(alertStatus(notCovered, NOON, false)).toEqual({ kind: 'elsewhere' });
});

test('an alert is shown until it ends, even when the last check is old', () => {
  expect(alertStatus(active, NOON, false)).toEqual({
    kind: 'active',
    alerts: [rainfall],
    outdated: false,
  });
  expect(alertStatus(active, at('2026-12-30T05:00:00'), true)).toMatchObject({
    kind: 'active',
    outdated: true,
  });
  expect(alertStatus(active, at('2026-12-30T06:00:00'), false)).toEqual({ kind: 'unknown' });
});

test('an alert without an end lasts a day after it starts', () => {
  const endless = { ...noAlerts, alerts: [{ ...rainfall, expires: null }] };
  expect(alertStatus(endless, at('2026-12-30T14:59:00'), false).kind).toBe('active');
  expect(alertStatus(endless, at('2026-12-30T15:00:00'), false).kind).toBe('unknown');
});

test('the most severe alert comes first', () => {
  const minor = { ...rainfall, id: 'minor', severity: 'minor' as const };
  const extreme = { ...rainfall, id: 'extreme', severity: 'extreme' as const };
  const status = alertStatus({ ...noAlerts, alerts: [minor, rainfall, extreme] }, NOON, false);
  expect(status.kind === 'active' && status.alerts.map(({ id }) => id)).toEqual([
    'extreme',
    'rain',
    'minor',
  ]);
});

test('an alert in two languages counts once', () => {
  const alert = (id: string, language: string) => ({ ...rainfall, id, language });
  expect(countAlerts([alert('rain', 'fr'), alert('rain', 'en')])).toBe(1);
  expect(countAlerts([alert('rain', 'fr'), alert('rain', 'en'), alert('wind', 'en')])).toBe(2);
  // One message can hold several alerts, not all of them translated.
  expect(countAlerts([alert('rain', 'fr'), alert('rain', 'en'), alert('rain', 'en')])).toBe(2);
});
