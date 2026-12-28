import type { Alert, Alerts } from '../alerts-api';

export const rainfall: Alert = {
  id: 'rain',
  language: 'en',
  event: 'Heavy Rainfall',
  severity: 'severe',
  description: 'Up to 100 mm of rain in 24 hours.',
  instruction: 'Avoid flooded roads and river banks.',
  area: 'Analamanga',
  issuer: 'Météo Madagascar',
  url: 'https://example.org/alert',
  sent: '2026-12-29T09:00:00+03:00',
  onset: '2026-12-29T15:00:00+03:00',
  expires: '2026-12-30T06:00:00+03:00',
};

export const noAlerts: Alerts = {
  covered: true,
  alerts: [],
  source: { name: 'Météo Madagascar', url: 'http://www.meteomadagascar.mg/' },
  retrievedAt: '2026-12-29T13:00:00+03:00',
};

export const notCovered: Alerts = {
  covered: false,
  alerts: [],
  source: null,
  retrievedAt: null,
};
