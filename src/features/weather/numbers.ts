const UNKNOWN = '–';

export const degreesText = (value: number | null): string =>
  value === null ? UNKNOWN : `${Math.round(value)}°`;

export const chanceText = (value: number | null): string =>
  value === null ? UNKNOWN : `${Math.round(value)} %`;
