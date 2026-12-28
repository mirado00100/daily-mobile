/**
 * The app's visual identity. Every colour, font and size is defined in this folder and nowhere else,
 * so that replacing the identity never touches a screen. Names say the purpose, not the look.
 */
import type { TextStyle } from 'react-native';

const land = {
  panel: '#123F3B',
  onPanel: '#FFFFFF',
  panelSoft: '#B9D4CC',
  panelLine: '#2F5C56',
  panelStatusBar: 'light',
} as const;

/** Colours change with the sky. `sky*`, `cloud`, `star` and `ridge*` only draw the background. */
export const scenes = {
  day: {
    ...land,
    skyTop: '#BBDFF7',
    skyLow: '#E7F5FC',
    onSky: '#0A2036',
    onSkyInverse: '#FFFFFF',
    cloud: '#FFFFFF',
    star: 'transparent',
    ridgeFar: '#8DC0C4',
    ridge: '#3F8279',
    statusBar: 'dark',
  },
  dusk: {
    ...land,
    skyTop: '#F9CEBA',
    skyLow: '#FFEED6',
    onSky: '#2A1230',
    onSkyInverse: '#FFFFFF',
    cloud: '#F8B492',
    star: 'transparent',
    ridgeFar: '#D08A80',
    ridge: '#7A5A6B',
    statusBar: 'dark',
  },
  night: {
    panel: '#0C1533',
    onPanel: '#F3F6FF',
    panelSoft: '#AEBBDD',
    panelLine: '#2A3763',
    panelStatusBar: 'light',
    skyTop: '#0F193B',
    skyLow: '#1F2C5B',
    onSky: '#F3F6FF',
    onSkyInverse: '#0C1533',
    cloud: '#33457F',
    star: '#FFFFFF',
    ridgeFar: '#2A3A72',
    ridge: '#1B2857',
    statusBar: 'light',
  },
} as const;

export type Scene = keyof typeof scenes;
export type Colours = (typeof scenes)[Scene];

/** How visible the clouds and hills are, from 0 to 1. */
export const sceneStrength = 0.38;

/** The font files are listed in `font-files.ts`, under these same names. */
const fonts = {
  regular: 'Regular',
  semiBold: 'SemiBold',
  bold: 'Bold',
};

export const text = {
  amount: { fontFamily: fonts.bold, fontSize: 54, letterSpacing: -1.6 },
  result: { fontFamily: fonts.bold, fontSize: 34, letterSpacing: -0.7 },
  title: { fontFamily: fonts.bold, fontSize: 20 },
  value: { fontFamily: fonts.semiBold, fontSize: 20 },
  strong: { fontFamily: fonts.semiBold, fontSize: 16 },
  body: { fontFamily: fonts.regular, fontSize: 16 },
  small: { fontFamily: fonts.regular, fontSize: 13 },
} satisfies Record<string, TextStyle>;

export const space = { xs: 4, s: 8, m: 14, l: 20, xl: 32 };

/** The smallest height and width of anything that can be pressed. */
export const touchTarget = 48;
