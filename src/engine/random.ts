// The seeded generator held in the state: the engine's only source of randomness.
// Drawing returns the next generator instead of mutating the current one, so a state never changes once made.

declare const opaque: unique symbol;

// Callers hold a generator only inside a state; they never build or read one.
export interface Generator {
  readonly [opaque]: true;
}

interface GeneratorData {
  // Mulberry32's 32-bit state, as in V11.
  readonly state: number;
  // Face values that the next dice rolled must show, consumed in order; set by test fixtures only.
  readonly forcedValues: readonly number[];
}

const wrap = (data: GeneratorData): Generator => data as unknown as Generator;
const unwrap = (generator: Generator): GeneratorData => generator as unknown as GeneratorData;

export function seededGenerator(seed: number): Generator {
  return wrap({ state: seed | 0, forcedValues: [] });
}

// Makes the next dice rolled show these values, in order, whenever the die has a face of that value.
export function withForcedValues(generator: Generator, values: readonly number[]): Generator {
  return wrap({ ...unwrap(generator), forcedValues: values });
}

function nextFraction(data: GeneratorData): { fraction: number; data: GeneratorData } {
  const state = (data.state + 0x6d2b79f5) | 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { fraction: ((t ^ (t >>> 14)) >>> 0) / 4294967296, data: { ...data, state } };
}

// Picks which of a die's faces lands up, each equally likely, and returns its index.
// A forced value is used up by the roll; a die without a face of that value rolls at random, as in V11.
export function rollFace(
  generator: Generator,
  faceValues: readonly number[],
): { face: number; generator: Generator } {
  const [forced, ...laterForced] = unwrap(generator).forcedValues;
  const data = { ...unwrap(generator), forcedValues: forced === undefined ? [] : laterForced };
  const forcedFace = forced === undefined ? -1 : faceValues.indexOf(forced);
  if (forcedFace >= 0) return { face: forcedFace, generator: wrap(data) };
  const next = nextFraction(data);
  return { face: Math.floor(next.fraction * faceValues.length), generator: wrap(next.data) };
}

// Draws a fraction in [0, 1) for the engine's own choices, such as which encounters a round offers.
export function drawFraction(generator: Generator): { fraction: number; generator: Generator } {
  const next = nextFraction(unwrap(generator));
  return { fraction: next.fraction, generator: wrap(next.data) };
}
