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
