import { counterSize, isSideways } from '../time-left';

test('the time fits the width of an upright phone', () => {
  const size = counterSize({ width: 360, height: 800, side: 0, alone: false });
  expect(size * 4.5).toBeLessThanOrEqual(320);
});

test('on a phone held sideways, the time grows when it is alone on the screen', () => {
  const sideways = { width: 891, height: 384, side: 30 };
  const alone = counterSize({ ...sideways, alone: true });
  expect(alone).toBeGreaterThan(1.5 * counterSize({ ...sideways, alone: false }));
  expect(alone * 4.5).toBeLessThanOrEqual(791);
});

test('half of an upright phone is not a phone held sideways', () => {
  expect(isSideways({ width: 891, height: 384 })).toBe(true);
  expect(isSideways({ width: 384, height: 891 })).toBe(false);
  // The controls don't fit on one row there.
  expect(isSideways({ width: 411, height: 350 })).toBe(false);
});
