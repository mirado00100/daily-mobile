import { focusThemes, focusThemeNames } from '@/theme/focus-themes';

import { tabColours } from '../tab-colours';

test.each(focusThemeNames)('every name and icon of the tabs can be read on %s', (theme) => {
  const { tabs, onScene, onSceneInverse } = focusThemes[theme];
  const colours = tabColours(theme);
  expect(colours.backgroundColor).toBe(tabs);
  expect(colours.labelStyle.color).toBe(onScene);
  expect(colours.selectedLabelStyle.color).toBe(onScene);
  expect(colours.iconColor).toBe(onScene);
  expect([colours.indicatorColor, colours.selectedIconColor]).toEqual([onScene, onSceneInverse]);
});
