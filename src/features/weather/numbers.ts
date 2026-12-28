const UNKNOWN = '–';

// Adding zero turns -0 into 0.
const whole = (value: number) => Math.round(value) + 0;

export const degreesText = (value: number | null): string =>
  value === null ? UNKNOWN : `${whole(value)}°`;

export const chanceText = (value: number | null): string =>
  value === null ? UNKNOWN : `${whole(value)} %`;
