// Test-only helpers: the fixture builder that sets up a state with forced dice, and readers of the state.
// None of this is part of the engine's public interface.

import { apply, startRun, type Action, type Applied, type RunState, type Step, type Tuning } from '../../src/engine';
import { withForcedValues } from '../../src/engine/random';

export interface EncounterFixture {
  readonly seed?: number;
  readonly tuning?: Tuning;
  // The values the pool's D6s show on the current turn; one D6 per value.
  readonly showing?: readonly number[];
  // The values the next dice rolled will show, in rolling order.
  readonly rolls?: readonly number[];
  readonly goal?: number;
  readonly score?: number;
  readonly turn?: number;
  readonly rerollsLeft?: number;
}

// A run in the middle of an encounter, with its dice forced to the given values.
export function anEncounter(fixture: EncounterFixture = {}): RunState {
  const { state } = enteringAnEncounter(startRun(fixture.seed ?? 1, fixture.tuning).state);
  const pool = (fixture.showing ?? showingValues(state)).map((value, index) => {
    const id = index + 1;
    const faces = [1, 2, 3, 4, 5, 6].map((faceValue) => ({ value: faceValue }));
    const showing = faces.findIndex((face) => face.value === value);
    if (showing < 0) throw new Error(`A D6 cannot show ${value}.`);
    return { id, faces, showing };
  });
  for (const value of fixture.rolls ?? []) {
    if (value < 1 || value > 6) throw new Error(`A D6 cannot roll ${value}.`);
  }
  return {
    ...state,
    pool,
    generator: withForcedValues(state.generator, fixture.rolls ?? []),
    encounter: {
      ...state.encounter,
      ...(fixture.goal === undefined ? {} : { goal: fixture.goal }),
      ...(fixture.score === undefined ? {} : { score: fixture.score }),
      ...(fixture.turn === undefined ? {} : { turn: fixture.turn }),
      ...(fixture.rerollsLeft === undefined ? {} : { rerollsLeft: fixture.rerollsLeft }),
    },
  };
}

// The step an action produced, which the test expects to be applied rather than rejected.
export function applied(step: Step): Applied {
  if (step.kind === 'rejected') throw new Error(`Expected the action to apply, but it was rejected: ${step.reason}.`);
  return step;
}

// The value each die of the pool shows, in pool order.
export function showingValues(state: RunState): number[] {
  return state.pool.map((die) => {
    const face = die.faces[die.showing];
    if (face === undefined) throw new Error(`Die ${die.id} shows no face.`);
    return face.value;
  });
}

// A reroll of the pool’s dice at these positions, counted from 0.
export function rerollDiceAt(state: RunState, ...positions: number[]): Action & { type: 'reroll' } {
  return {
    type: 'reroll',
    dice: positions.map((position) => {
      const die = state.pool[position];
      if (die === undefined) throw new Error(`The pool has no die at position ${position}.`);
      return die.id;
    }),
  };
}

// The round's Matinée when it is on offer, otherwise its first encounter, chosen and started.
export function enteringAnEncounter(state: RunState): Applied {
  if (state.phase.kind !== 'roundChoice') throw new Error('The run is not at a round choice.');
  const matinee = state.phase.offers.findIndex((offer) => offer.kind === 'matinee');
  return applied(apply(state, { type: 'chooseEncounter', index: Math.max(0, matinee) }));
}

// The cleared screen after winning the encounter the state is in, whatever its goal.
export function aClearedEncounter(state: RunState): RunState {
  const next = applied(apply({ ...state, encounter: { ...state.encounter, goal: 1 } }, { type: 'commit' })).state;
  if (next.phase.kind !== 'cleared') throw new Error(`Expected a cleared encounter, found ${next.phase.kind}.`);
  return next;
}

// A run at the choice of round `round`, reached by winning every earlier round's first offer and skipping each shop.
export function aRunAtRound(round: number, seed = 1): RunState {
  let state = startRun(seed).state;
  while (state.round < round) {
    state = applied(apply(aClearedEncounter(enteringAnEncounter(state).state), { type: 'skipShop' })).state;
  }
  return state;
}
