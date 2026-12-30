import { focusThemes, focusThemeNames } from '../focus-themes';

const channel = (value: number) =>
  value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
const light = (hex: string) => {
  const [red, green, blue] = [1, 3, 5].map((at) =>
    channel(parseInt(hex.slice(at, at + 2), 16) / 255),
  ) as [number, number, number];
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
const contrast = (one: string, other: string) => {
  const [low, high] = [light(one), light(other)].sort((a, b) => a - b) as [number, number];
  return (high + 0.05) / (low + 0.05);
};

test.each(focusThemeNames)('every text can be read on %s', (name) => {
  const { top, low, far, middle, near, chip, onScene, onSceneInverse } = focusThemes[name];
  for (const behind of [top, low, far, middle, near, chip]) {
    expect({ behind, enough: contrast(onScene, behind) >= 4.5 }).toEqual({ behind, enough: true });
  }
  expect(contrast(onScene, onSceneInverse)).toBeGreaterThanOrEqual(4.5);
});

/** What is seen of a colour through a veil, written `#rrggbbaa`. */
const through = (veil: string, behind: string) => {
  const part = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
  const strength = part(veil, 7) / 255;
  const mixed = [1, 3, 5].map((at) =>
    Math.round(part(veil, at) * strength + part(behind, at) * (1 - strength)),
  );
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
};

test.each(focusThemeNames)('the tabs can be read over the image of %s', (name) => {
  const { top, low, far, middle, near, tabs, onScene } = focusThemes[name];
  for (const behind of [top, low, far, middle, near]) {
    const seen = through(tabs, behind);
    expect({ behind, enough: contrast(onScene, seen) >= 4.5 }).toEqual({ behind, enough: true });
  }
});
