// Drawing the crowd's requests for an encounter, one per turn.

import { MIN_STRAIGHT } from './acts';
import { drawFraction, type Generator } from './random';
import {
  makeRequest,
  type Depth,
  type Need,
  type Request,
  type RequestBonus,
  type RequestPart,
  type RequestType,
  type ScandalIdentifier,
} from './request';
import type { Curio, RunState } from './state';
import type { EncounterKind, Tuning } from './tuning';

const REQUEST_TYPES: readonly RequestType[] = ['wish', 'heckle', 'snub', 'scandal'];
const SCANDALS: readonly ScandalIdentifier[] = ['grumble', 'whispers', 'withdrawn', 'fright', 'critics'];
// How many attempts a need gets, and how many at each depth, before the draw settles for an easier one.
const ATTEMPTS = 40;
const ATTEMPTS_PER_DEPTH = 20;
const SMALLEST_NAMED_VALUE = 2;
const LARGEST_NAMED_VALUE = 6;

// What the pool can make when the requests are drawn: how many dice, and the highest value on its faces.
interface Reach {
  readonly dice: number;
  readonly top: number;
}

const kind = (count: number, options: { value?: number; exactly?: boolean } = {}): RequestPart => ({
  kind: 'kind',
  count,
  ...(options.value === undefined ? {} : { value: options.value }),
  ...(options.exactly === true ? { exactly: true } : {}),
});
const straightOf = (options: { length?: number; from?: number } = {}): RequestPart => ({
  kind: 'straight',
  ...(options.length === undefined ? {} : { length: options.length }),
  ...(options.from === undefined ? {} : { from: options.from }),
});
const highOf = (value?: number): RequestPart => ({ kind: 'high', ...(value === undefined ? {} : { value }) });
const parts = (...each: RequestPart[]): Need => ({ kind: 'parts', parts: each });

// The dice a need takes at least, which the pool must hold.
function diceNeeded(need: Need): number {
  switch (need.kind) {
    // A Pair and a High die make two acts; two Pairs and a High die make three.
    case 'acts':
      return need.count === 2 ? 3 : 5;
    case 'dice':
      return need.count;
    case 'parts':
      return need.parts.reduce(
        (sum, part) => sum + (part.kind === 'kind' ? part.count : part.kind === 'straight' ? (part.length ?? MIN_STRAIGHT) : 1),
        0,
      );
  }
}

// Whether the pool can make the need: enough dice, and no value above its highest face.
function feasible(need: Need, { dice, top }: Reach): boolean {
  if (diceNeeded(need) > dice) return false;
  if (need.kind !== 'parts') return true;
  return need.parts.every((part) =>
    part.kind === 'straight'
      ? (part.from ?? 1) + (part.length ?? MIN_STRAIGHT) - 1 <= top
      : (part.value ?? 1) <= top,
  );
}

function reachOf(pool: readonly Curio[]): Reach {
  const top = pool.flatMap((die) => die.faces.filter((face) => face.active).map((face) => face.value));
  return { dice: pool.length, top: Math.max(0, ...top) };
}

// Draws use the run's generator; the cursor here is local to one drawing, and the state never changes under it.
class Draws {
  constructor(public generator: Generator) {}

  fraction(): number {
    const drawn = drawFraction(this.generator);
    this.generator = drawn.generator;
    return drawn.fraction;
  }

  // An integer from low to high, both included.
  between(low: number, high: number): number {
    return low + Math.floor(this.fraction() * (high - low + 1));
  }

  pick<T>(choices: readonly T[]): T {
    const chosen = choices[Math.floor(this.fraction() * choices.length)];
    if (chosen === undefined) throw new Error('Nothing to pick from.');
    return chosen;
  }

  shuffle<T>(items: readonly T[]): T[] {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const other = Math.floor(this.fraction() * (index + 1));
      [shuffled[index], shuffled[other]] = [shuffled[other] as T, shuffled[index] as T];
    }
    return shuffled;
  }
}

type Maker = (draws: Draws) => Need;

// General asks open parts, Qualified exact sizes and counts, Exact named values.
const named = (draws: Draws): number => draws.between(SMALLEST_NAMED_VALUE, LARGEST_NAMED_VALUE);
const SINGLE: Readonly<Record<Depth, readonly Maker[]>> = {
  1: [() => parts(kind(2)), () => parts(kind(2)), () => parts(kind(3)), () => parts(straightOf()), () => parts(highOf())],
  2: [
    () => parts(kind(2, { exactly: true })),
    () => parts(kind(3, { exactly: true })),
    () => parts(kind(4)),
    () => parts(straightOf({ length: 5 })),
    () => parts(kind(2), kind(2)),
    () => ({ kind: 'acts', count: 2 }),
    () => ({ kind: 'dice', count: 4 }),
  ],
  3: [
    (draws) => parts(kind(2, { value: named(draws), exactly: true })),
    (draws) => parts(kind(2, { value: named(draws) })),
    (draws) => parts(kind(3, { value: named(draws) })),
    (draws) => parts(straightOf({ from: draws.between(1, 3) })),
    (draws) => parts(highOf(draws.between(5, 6))),
    () => ({ kind: 'acts', count: 3 }),
    () => ({ kind: 'dice', count: 5 }),
  ],
};
// Compound requests take the depth of their hardest part.
const COMPOUND: Readonly<Record<Depth, readonly Maker[]>> = {
  1: [() => parts(straightOf(), kind(2)), () => parts(kind(3), kind(2)), () => parts(kind(2), highOf())],
  2: [
    () => parts(straightOf({ length: 5 }), kind(2)),
    () => parts(kind(4), kind(2)),
    () => parts(kind(3), kind(3)),
    () => parts(kind(3, { exactly: true }), kind(2, { exactly: true })),
  ],
  3: [
    (draws) => parts(kind(3, { value: named(draws) }), kind(2)),
    (draws) => parts(straightOf({ from: draws.between(1, 3) }), kind(2)),
    (draws) => parts(kind(2, { value: named(draws) }), kind(3)),
    () => parts(kind(2), highOf(6)),
  ],
};

function drawDepth(draws: Draws, cycle: number, kindOfEncounter: EncounterKind, { requests }: Tuning): Depth {
  const mix = requests.depthMix[Math.min(3, cycle) - 1] ?? requests.depthMix[0];
  const lean = requests.lean[kindOfEncounter];
  const weights = mix.map((weight, index) => weight * (lean[index] ?? 1));
  const total = weights.reduce((sum, weight) => sum + weight, 0) || 1;
  let left = draws.fraction() * total;
  for (const [index, weight] of weights.entries()) {
    left -= weight;
    if (left < 0) return (index + 1) as Depth;
  }
  return 3;
}

// A need the pool can make: of the drawn depth, or an easier one when the pool cannot make it.
// Compound needs appear from the second cycle.
function drawNeed(draws: Draws, depth: Depth, cycle: number, reach: Reach, tuning: Tuning): Need {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const easier = Math.max(1, depth - Math.floor(attempt / ATTEMPTS_PER_DEPTH)) as Depth;
    const compound = cycle >= 2 && draws.fraction() < tuning.requests.compoundShare;
    const need = draws.pick((compound ? COMPOUND : SINGLE)[easier])(draws);
    if (feasible(need, reach)) return need;
  }
  // A pool of one die can still make a High die.
  return reach.dice >= 2 ? parts(kind(2)) : parts(highOf());
}

function drawBonus(draws: Draws, type: RequestType, { tricks, tuning }: Pick<RunState, 'tricks' | 'tuning'>): RequestBonus {
  const { wish, other } = tuning.requests.bonusRerolls;
  if (type === 'wish') {
    return draws.pick<RequestBonus>([{ kind: 'rerolls', count: wish }, { kind: 'parasol' }, { kind: 'alteration' }]);
  }
  // Each Trick held adds its own Strain bonus to the pool.
  const held = tricks.flatMap((stack) => (stack === null ? [] : [{ kind: 'strain', trick: stack.id } as const]));
  return draws.pick<RequestBonus>([{ kind: 'rerolls', count: other }, ...held]);
}

// The requests of an encounter of this kind in this cycle, one per turn, asking only what the pool can make.
export function drawRequests(
  state: Pick<RunState, 'pool' | 'tricks' | 'tuning'>,
  encounterKind: EncounterKind,
  cycle: number,
  generator: Generator,
): { readonly requests: readonly Request[]; readonly generator: Generator } {
  const draws = new Draws(generator);
  const reach = reachOf(state.pool);
  const mix = state.tuning.requests.mix[encounterKind];
  const types = draws.shuffle(REQUEST_TYPES.flatMap((type) => Array<RequestType>(mix[type]).fill(type)));
  const requests = types.map((type) => {
    const need = drawNeed(draws, drawDepth(draws, cycle, encounterKind, state.tuning), cycle, reach, state.tuning);
    const bonus = drawBonus(draws, type, state);
    return makeRequest({ type, need, bonus, ...(type === 'scandal' ? { scandal: draws.pick(SCANDALS) } : {}) });
  });
  return { requests, generator: draws.generator };
}
