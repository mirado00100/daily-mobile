/**
 * The app's visual identity. Every colour, font and size is defined in this folder and nowhere else,
 * so that replacing the identity never touches a screen. Names say the purpose, not the look.
 */
import type { TextStyle } from 'react-native';

const brand = {
  accent: '#F7B52C',
  onAccent: '#0A2036',
};

const land = {
  ...brand,
  tabs: '#0C2F2C',
  panelRain: '#8FD0FF',
  panel: '#123F3B',
  onPanel: '#FFFFFF',
  panelSoft: '#B9D4CC',
  panelLine: '#2F5C56',
  panelStatusBar: 'light',
} as const;

/** Colours change with the sky. `sky*`, `cloud`, `star`, `rainfall` and `ridge*` only draw the background. */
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
    chip: '#FFFFFF',
    rainfall: 'transparent',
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
    chip: '#FFFFFF',
    rainfall: 'transparent',
    statusBar: 'dark',
  },
  cloudy: {
    ...land,
    skyTop: '#D2DBE2',
    skyLow: '#EDF2F5',
    onSky: '#0A2036',
    onSkyInverse: '#FFFFFF',
    cloud: '#A9BBC7',
    star: 'transparent',
    ridgeFar: '#B4C6CC',
    ridge: '#7C9DA0',
    chip: '#FFFFFF',
    rainfall: 'transparent',
    statusBar: 'dark',
  },
  stormy: {
    ...land,
    skyTop: '#2C3E4F',
    skyLow: '#43596C',
    onSky: '#FFFFFF',
    onSkyInverse: '#22313F',
    cloud: '#6F879A',
    star: 'transparent',
    ridgeFar: '#4A6470',
    ridge: '#2C5451',
    chip: '#5A7083',
    rainfall: '#D6E6F2',
    statusBar: 'light',
  },
  night: {
    ...brand,
    tabs: '#070D24',
    panelRain: '#8FD0FF',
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
    chip: '#33457F',
    rainfall: 'transparent',
    statusBar: 'light',
  },
} as const;

export type Scene = keyof typeof scenes;
export type Colours = (typeof scenes)[Scene];

/** How visible the clouds and hills are, from 0 to 1. */
export const sceneStrength = 0.38;

/** How visible the area under a curve is, from 0 to 1. */
export const chartStrength = 0.16;

/** The font files are listed in `font-files.ts`, under these same names. */
const fonts = {
  regular: 'Regular',
  semiBold: 'SemiBold',
  bold: 'Bold',
};

export const text = {
  counter: { fontFamily: fonts.bold, fontSize: 76, letterSpacing: -2 },
  amount: { fontFamily: fonts.bold, fontSize: 54, letterSpacing: -1.6 },
  result: { fontFamily: fonts.bold, fontSize: 34, letterSpacing: -0.7 },
  headline: { fontFamily: fonts.bold, fontSize: 36, lineHeight: 40, letterSpacing: -0.9 },
  title: { fontFamily: fonts.bold, fontSize: 20 },
  value: { fontFamily: fonts.semiBold, fontSize: 20 },
  strong: { fontFamily: fonts.semiBold, fontSize: 16 },
  medium: { fontFamily: fonts.regular, fontSize: 14 },
  body: { fontFamily: fonts.regular, fontSize: 16 },
  small: { fontFamily: fonts.regular, fontSize: 13 },
} satisfies Record<string, TextStyle>;

export const space = { xs: 4, s: 8, m: 14, l: 20, xl: 32 };

/** The smallest height and width of anything that can be pressed. */
export const touchTarget = 48;
