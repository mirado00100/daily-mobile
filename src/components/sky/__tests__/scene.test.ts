import { sceneAt } from '../scene';

test.each([
  [0, 'night'],
  [4, 'night'],
  [5, 'dusk'],
  [6, 'day'],
  [17, 'day'],
  [18, 'dusk'],
  [19, 'night'],
])('at %i h the sky is %s', (hour, scene) => {
  expect(sceneAt(hour)).toBe(scene);
});
