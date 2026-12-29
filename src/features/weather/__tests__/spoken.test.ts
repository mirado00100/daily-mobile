import { en } from '@/i18n/en';
import { fr } from '@/i18n/fr';

import { spokenDay, spokenHour } from '../spoken';
import { weather } from './sample';

const [day] = weather.daily;
if (!day) throw new Error('The sample has no day');
const hour = { condition: 'showers', temperature: 25.6, precipitationChance: 56 } as const;

test('a day is one sentence, with its name in full', () => {
  expect(spokenDay(day, day.date, fr, 'fr')).toBe(
    'Aujourd’hui, éclaircies, risque de pluie 18\u00a0%, de 17 à 28 degrés',
  );
  expect(spokenDay(day, day.date, en, 'en')).toBe(
    'Today, partly cloudy, chance of rain 18%, from 17 to 28 degrees',
  );
  expect(spokenDay(day, '2026-12-28', fr, 'fr')).toMatch(/^Mardi, /);
});

test('an hour is one sentence', () => {
  expect(spokenHour('14 h', hour, fr, 'fr')).toBe(
    '14 h, averses, 26 degrés, risque de pluie 56\u00a0%',
  );
  expect(spokenHour('14:00', hour, en, 'en')).toBe(
    '14:00, showers, 26 degrees, chance of rain 56%',
  );
});

test('what is unknown is left out', () => {
  const nothing = { condition: 'unknown', precipitationChance: null } as const;
  expect(spokenHour('14 h', { ...nothing, temperature: null }, fr, 'fr')).toBe('14 h');
  const unknownDay = { ...day, ...nothing };
  const spoken = (minTemperature: number | null, maxTemperature: number | null) =>
    spokenDay({ ...unknownDay, minTemperature, maxTemperature }, day.date, fr, 'fr');
  expect(spoken(null, null)).toBe('Aujourd’hui');
  expect(spoken(17, null)).toBe('Aujourd’hui, minimum 17 degrés');
  expect(spoken(null, 28)).toBe('Aujourd’hui, maximum 28 degrés');
});

test.each([
  [1, '1 degré', '1 degree'],
  [-1, '-1 degré', '-1 degree'],
  [-0.4, '0 degré', '0 degrees'],
  [2, '2 degrés', '2 degrees'],
])('%p degrees follows the plural of each language', (temperature, french, english) => {
  const only = { condition: 'unknown', precipitationChance: null, temperature } as const;
  expect(spokenHour('14 h', only, fr, 'fr')).toBe(`14 h, ${french}`);
  expect(spokenHour('14:00', only, en, 'en')).toBe(`14:00, ${english}`);
});
