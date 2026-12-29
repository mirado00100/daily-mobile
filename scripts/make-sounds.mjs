#!/usr/bin/env node
// Makes the placeholder background sounds: `node scripts/make-sounds.mjs`.
// Each one is a mono WAV whose end runs into its start, so that it loops without a jump.
import { mkdirSync, writeFileSync } from 'node:fs';

const RATE = 22_050;
const SECONDS = 24;
const LENGTH = RATE * SECONDS;
const OVERLAP = 2 * RATE;
const FOLDER = new URL('../assets/sounds/', import.meta.url);

/** The same numbers on every run, so that the files only change with this script. */
function randomFrom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

const lowPass = (samples, hertz) => {
  const step = 1 - Math.exp((-2 * Math.PI * hertz) / RATE);
  let last = 0;
  return samples.map((sample) => (last += step * (sample - last)));
};
const highPass = (samples, hertz) => {
  const low = lowPass(samples, hertz);
  return samples.map((sample, index) => sample - low[index]);
};

/** Noise between two frequencies. What comes after the end is blended into the start. */
function noise(random, from, to) {
  const raw = new Float64Array(LENGTH + OVERLAP).map(() => random() * 2 - 1);
  const filtered = lowPass(lowPass(highPass(raw, from), to), to);
  const loop = filtered.slice(0, LENGTH);
  for (let index = 0; index < OVERLAP; index++) {
    const part = index / OVERLAP;
    loop[index] =
      filtered[index] * Math.sqrt(part) + filtered[LENGTH + index] * Math.sqrt(1 - part);
  }
  return scaled(loop, 1);
}

function scaled(samples, peak) {
  const highest = samples.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);
  return samples.map((sample) => (sample / highest) * peak);
}

/** Slow gusts. Whole numbers of waves in the loop, so that it ends as it starts. */
const gusts = (samples, depth) =>
  samples.map((sample, index) => {
    const turn = (2 * Math.PI * index) / LENGTH;
    const wave = (Math.sin(turn) + Math.sin(2 * turn + 1) + Math.sin(3 * turn + 2) / 2) / 2.5;
    return sample * (1 - depth / 2 + (depth / 2) * wave);
  });

/** Adds a short note. One that passes the end goes on at the start. */
function addNote(samples, { at, seconds, from, to = from, volume }) {
  const count = Math.round(seconds * RATE);
  const start = Math.round(at * RATE);
  let phase = 0;
  for (let index = 0; index < count; index++) {
    const part = index / count;
    phase += (2 * Math.PI * (from + (to - from) * part)) / RATE;
    samples[(start + index) % LENGTH] += Math.sin(phase) * Math.sin(Math.PI * part) ** 2 * volume;
  }
}

const mix = (...layers) =>
  layers[0].map((_, index) => layers.reduce((total, layer) => total + layer[index], 0));

function birds(random, times) {
  const samples = new Float64Array(LENGTH);
  for (const at of times) {
    const pitch = 1900 + random() * 600;
    const volume = 0.06 + random() * 0.06;
    const notes = 2 + Math.floor(random() * 2);
    for (let note = 0; note < notes; note++) {
      const from = pitch + random() * 200;
      const to = pitch + (random() - 0.5) * 400;
      const seconds = 0.35 + random() * 0.15;
      addNote(samples, { at: at + note * 0.55, seconds, from, to, volume });
    }
  }
  return samples;
}

function day() {
  const random = randomFrom(1);
  const calls = birds(random, [2, 8.5, 13.5, 19.5]);
  return mix(scaled(gusts(noise(random, 120, 700), 0.6), 0.45), calls);
}

/** Insects sing in groups of short notes. A whole number of groups must fit in the loop. */
function insects({ pitch, every, notes, gap, volume, start = 0 }) {
  const samples = new Float64Array(LENGTH);
  for (let group = 0; group < Math.round(SECONDS / every); group++) {
    for (let note = 0; note < notes; note++) {
      const at = start + group * every + note * gap;
      addNote(samples, { at, seconds: gap * 0.8, from: pitch, volume });
    }
  }
  return samples;
}

const dusk = () =>
  mix(
    scaled(gusts(noise(randomFrom(2), 100, 500), 0.5), 0.35),
    insects({ pitch: 3400, every: 8, notes: 24, gap: 0.11, volume: 0.04 }),
    insects({ pitch: 2900, every: 12, notes: 18, gap: 0.13, volume: 0.035, start: 4.5 }),
  );

const cloudy = () => {
  const random = randomFrom(3);
  return mix(
    scaled(gusts(noise(random, 60, 350), 0.8), 0.6),
    scaled(gusts(noise(random, 400, 900), 0.95), 0.18),
  );
};

function stormy() {
  const random = randomFrom(4);
  const drops = new Float64Array(LENGTH);
  for (let drop = 0; drop < 300; drop++) {
    const from = 900 + random() * 1400;
    const volume = 0.01 + random() ** 3 * 0.07;
    addNote(drops, { at: random() * SECONDS, seconds: 0.03, from, to: from * 0.6, volume });
  }
  return mix(
    scaled(gusts(noise(random, 400, 2200), 0.2), 0.5),
    scaled(gusts(noise(random, 60, 300), 0.4), 0.25),
    drops,
  );
}

const night = () =>
  mix(
    scaled(noise(randomFrom(5), 80, 400), 0.2),
    insects({ pitch: 3100, every: 3, notes: 3, gap: 0.17, volume: 0.07 }),
    insects({ pitch: 2700, every: 4, notes: 2, gap: 0.2, volume: 0.04, start: 1.6 }),
  );

/** Waves that rise faster than they leave. */
const swell = (samples, times) =>
  samples.map((sample, index) => {
    const part = ((index / LENGTH) * times) % 1;
    const height = part < 0.4 ? part / 0.4 : (1 - part) / 0.6;
    return sample * (0.15 + 0.85 * Math.sin((Math.PI / 2) * height) ** 2);
  });

const focusBlue = () => {
  const random = randomFrom(6);
  return mix(
    scaled(swell(noise(random, 200, 1500), 3), 0.45),
    scaled(gusts(noise(random, 50, 250), 0.4), 0.4),
  );
};

const focusGreen = () => {
  const random = randomFrom(7);
  return mix(
    scaled(gusts(noise(random, 500, 2200), 0.8), 0.3),
    scaled(gusts(noise(random, 80, 400), 0.5), 0.3),
    scaled(birds(random, [5, 17]), 0.1),
  );
};

const focusYellow = () => {
  const random = randomFrom(8);
  return mix(
    scaled(gusts(noise(random, 150, 800), 0.8), 0.5),
    scaled(gusts(noise(random, 1200, 3000), 0.95), 0.08),
  );
};

/** Dry little cracks over the low breath of a fire. */
function focusRed() {
  const random = randomFrom(9);
  const cracks = new Float64Array(LENGTH);
  for (let crack = 0; crack < 90; crack++) {
    const start = Math.floor(random() * LENGTH);
    const count = Math.round((0.004 + random() * 0.012) * RATE);
    const volume = 0.04 + random() ** 3 * 0.35;
    for (let index = 0; index < count; index++) {
      const fall = (1 - index / count) ** 3;
      cracks[(start + index) % LENGTH] += (random() * 2 - 1) * fall * volume;
    }
  }
  return mix(scaled(gusts(noise(random, 50, 350), 0.5), 0.5), lowPass(cracks, 3000));
}

const focusBlack = () => noise(randomFrom(10), 40, 220);
const focusWhite = () => gusts(noise(randomFrom(11), 300, 1000), 0.3);

function wav(samples) {
  const data = Buffer.alloc(44 + LENGTH * 2);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + LENGTH * 2, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20); // Not compressed.
  data.writeUInt16LE(1, 22); // One channel.
  data.writeUInt32LE(RATE, 24);
  data.writeUInt32LE(RATE * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(LENGTH * 2, 40);
  samples.forEach((sample, index) =>
    data.writeInt16LE(Math.round(sample * 32_767), 44 + index * 2),
  );
  return data;
}

mkdirSync(FOLDER, { recursive: true });
for (const [name, make] of Object.entries({
  day,
  dusk,
  cloudy,
  stormy,
  night,
  'focus-blue': focusBlue,
  'focus-green': focusGreen,
  'focus-yellow': focusYellow,
  'focus-red': focusRed,
  'focus-black': focusBlack,
  'focus-white': focusWhite,
})) {
  writeFileSync(new URL(`${name}.wav`, FOLDER), wav(scaled(make(), 0.8)));
}
