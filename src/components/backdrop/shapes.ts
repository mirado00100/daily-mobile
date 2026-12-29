/** The drawings of the focus themes, as paths in a 400 by 100 box that they fill down to the bottom. */
import type { FocusTheme } from '@/theme/focus-themes';

export type Layer = {
  path: string;
  /** Part of the screen's height. */
  height: number;
  colour: 'far' | 'middle' | 'near';
  /** How long it takes to drift from one side to the other. It stays still without it. */
  driftMs?: number;
};

export type Drawing = {
  /** The sun, in parts of the screen's width and height. */
  sun?: { x: number; y: number; radius: number };
  layers: Layer[];
};

const WIDTH = 400;
const closed = (line: string) => `${line}V100H0z`;

/** The same shape side by side. Each one goes `step` further, and ends at the height where it began. */
const repeated = (from: number, count: number, shape: (step: number, index: number) => string) =>
  closed(
    `M0 ${from}${Array.from({ length: count }, (_, index) => shape(WIDTH / count, index)).join('')}`,
  );

const waves = (count: number, height: number) =>
  repeated(20, count, (step) => {
    const half = step / 2;
    return `q${half / 2} ${-height} ${half} 0t${half} 0`;
  });

const TREES = [62, 84, 54, 74, 90, 60, 80, 52, 70];
const forest = (count: number, scale: number) =>
  repeated(90, count, (step, index) => {
    const height = (TREES[index % TREES.length] ?? 0) * scale;
    const half = step / 2;
    return `l${half} ${-height}l${half} ${height}`;
  });

const GRASS = [16, 24, 12, 20, 28, 14, 22];
const grass = (count: number) =>
  repeated(34, count, (step, index) => {
    const height = GRASS[index % GRASS.length] ?? 0;
    return `q${step * 0.3} ${-height * 0.6} ${step * 0.8} ${-height}q${-step * 0.1} ${height * 0.6} ${step * 0.2} ${height}`;
  });

const FLAMES = [58, 84, 46, 72, 90, 52, 78];
const flames = (count: number, scale: number) =>
  repeated(92, count, (step, index) => {
    const height = (FLAMES[index % FLAMES.length] ?? 0) * scale;
    return (
      `c${step * 0.1} ${-height * 0.45} ${step * 0.55} ${-height * 0.5} ${step * 0.5} ${-height}` +
      `c${step * 0.35} ${height * 0.35} ${step * 0.45} ${height * 0.6} ${step * 0.5} ${height}`
    );
  });

const HILLS = closed('M0 40C70 10 130 14 200 34S330 52 400 26');
const LOW_HILLS = closed('M0 26C90 46 150 44 230 24S350 14 400 30');
const PEAKS = closed('M0 62L46 28L78 48L132 8L182 52L226 26L268 50L322 14L362 44L400 30');

export const drawings: Record<FocusTheme, Drawing> = {
  blue: {
    sun: { x: 0.78, y: 0.28, radius: 34 },
    layers: [
      { path: waves(2, 14), height: 0.42, colour: 'far', driftMs: 19_000 },
      { path: waves(3, 18), height: 0.33, colour: 'middle', driftMs: 14_000 },
      { path: waves(2, 22), height: 0.22, colour: 'near', driftMs: 11_000 },
    ],
  },
  green: {
    sun: { x: 0.22, y: 0.28, radius: 26 },
    layers: [
      { path: PEAKS, height: 0.52, colour: 'far' },
      { path: forest(17, 0.8), height: 0.32, colour: 'middle', driftMs: 45_000 },
      { path: forest(10, 0.9), height: 0.24, colour: 'near', driftMs: 30_000 },
    ],
  },
  yellow: {
    sun: { x: 0.76, y: 0.28, radius: 40 },
    layers: [
      { path: HILLS, height: 0.42, colour: 'far' },
      { path: LOW_HILLS, height: 0.32, colour: 'middle' },
      { path: grass(34), height: 0.2, colour: 'near', driftMs: 9_000 },
    ],
  },
  red: {
    sun: { x: 0.5, y: 0.7, radius: 90 },
    layers: [
      { path: flames(5, 1), height: 0.44, colour: 'far', driftMs: 7_000 },
      { path: flames(7, 0.9), height: 0.32, colour: 'middle', driftMs: 5_000 },
      { path: flames(9, 0.8), height: 0.2, colour: 'near', driftMs: 4_000 },
    ],
  },
  black: { layers: [] },
  white: {
    layers: [
      { path: HILLS, height: 0.46, colour: 'far', driftMs: 45_000 },
      { path: LOW_HILLS, height: 0.3, colour: 'middle', driftMs: 35_000 },
    ],
  },
};
