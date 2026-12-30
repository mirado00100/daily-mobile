import { text } from '@/theme';
import { focusThemes, type FocusTheme } from '@/theme/focus-themes';

/** The tabs while Focus is on screen. The other screens keep the colours of the sky. */
export function tabColours(theme: FocusTheme) {
  const { tabs, onScene, onSceneInverse } = focusThemes[theme];
  const label = { color: onScene, fontFamily: text.strong.fontFamily };
  return {
    backgroundColor: tabs,
    indicatorColor: onScene,
    iconColor: onScene,
    selectedIconColor: onSceneInverse,
    labelStyle: label,
    selectedLabelStyle: label,
  };
}
