import { curve } from '../curve';

const size = { step: 50, top: 20, bottom: 80 };

test('the warmest hour is at the top and the coldest at the bottom', () => {
  expect(curve([20, 30, 25], size).heights).toEqual([80, 20, 50]);
});

test('an unknown temperature leaves no point, and the line goes on', () => {
  const { heights, line } = curve([20, null, 30], size);
  expect(heights).toEqual([80, null, 20]);
  expect(line).toBe('M25 80C75 80 75 20 125 20');
});

test('equal temperatures give a flat line in the middle', () => {
  expect(curve([21, 21], size).heights).toEqual([50, 50]);
});

test('there is no line without two temperatures', () => {
  expect(curve([null, 21], size).line).toBeNull();
  expect(curve([], size)).toEqual({ heights: [], line: null });
});
