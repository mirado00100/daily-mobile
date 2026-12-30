/**
 * The colours of each focus theme. `top` and `low` are the sky, `far`, `middle` and `near` the drawing
 * in front of it, and `light` its sun. Text is written on all of them except `light`. `tabs` is the veil
 * between the image and the tabs: it sets them apart a little, and lets the image through.
 */
export const focusThemes = {
  blue: {
    dot: '#2F7FC1',
    top: '#2F6FA8',
    low: '#215E95',
    far: '#1A5488',
    middle: '#113F6C',
    near: '#0A2A4D',
    light: '#BFE3FF',
    chip: '#0A2A4D',
    tabs: '#00000040',
    onScene: '#FFFFFF',
    onSceneInverse: '#0A2A4D',
    statusBar: 'light',
  },
  green: {
    dot: '#3E8E63',
    top: '#2E5E52',
    low: '#41705F',
    far: '#2F5F4F',
    middle: '#1F4A3C',
    near: '#12332A',
    light: '#DDEFD9',
    chip: '#12332A',
    tabs: '#00000040',
    onScene: '#FFFFFF',
    onSceneInverse: '#12332A',
    statusBar: 'light',
  },
  yellow: {
    dot: '#F7C437',
    top: '#FFE9A8',
    low: '#FFDA75',
    far: '#F5C84B',
    middle: '#EDB83A',
    near: '#E0A52B',
    light: '#FFFFFF',
    chip: '#FFF6DC',
    tabs: '#FFFFFF66',
    onScene: '#3A2600',
    onSceneInverse: '#FFFFFF',
    statusBar: 'dark',
  },
  red: {
    dot: '#D8432F',
    top: '#5A1420',
    low: '#B0392A',
    far: '#A8321F',
    middle: '#8C2318',
    near: '#5E1512',
    light: '#FFC27A',
    chip: '#4A0F12',
    tabs: '#00000040',
    onScene: '#FFFFFF',
    onSceneInverse: '#5A1420',
    statusBar: 'light',
  },
  black: {
    dot: '#000000',
    top: '#000000',
    low: '#060606',
    far: '#090909',
    middle: '#0C0C0C',
    near: '#101010',
    light: '#000000',
    chip: '#1E1E1E',
    tabs: '#FFFFFF14',
    onScene: '#E8E8E8',
    onSceneInverse: '#000000',
    statusBar: 'light',
  },
  white: {
    dot: '#FFFFFF',
    top: '#FFFFFF',
    low: '#F1F4F6',
    far: '#F4F6F7',
    middle: '#EBEFF1',
    near: '#E1E6E9',
    light: '#FFFFFF',
    chip: '#E1E6E9',
    tabs: '#FFFFFF66',
    onScene: '#2A3138',
    onSceneInverse: '#FFFFFF',
    statusBar: 'dark',
  },
} as const;

export type FocusTheme = keyof typeof focusThemes;
export type FocusColours = (typeof focusThemes)[FocusTheme];
export const focusThemeNames = Object.keys(focusThemes) as FocusTheme[];

/** Drawn over a theme when nobody touches the screen, with only the time and the task on it. */
export const darkView = { shade: '#000000', strength: 0.8, text: '#FFFFFF' };
