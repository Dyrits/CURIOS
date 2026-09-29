// Test-only helpers: the fixture builder that sets up a state with forced dice, and readers of the state.
// None of this is part of the engine's public interface.

import {
  startRun,
  type Action,
  type Applied,
  type Curio,
  type PendingChoice,
  type RunState,
  type Step,
  type Tuning,
} from '../../src/engine';
import { newDie } from '../../src/engine/dice';
import { withForcedValues } from '../../src/engine/random';

export interface EncounterFixture {
  readonly seed?: number;
  readonly tuning?: Tuning;
  // The values the pool's D6s show on the current turn; one D6 per value.
  readonly showing?: readonly number[];
  // A pool of exactly these dice instead of D6s, each showing the face it holds.
  readonly dice?: readonly Curio[];
  // Dice a Heckle removed earlier, waiting for a revival.
  readonly removed?: readonly Curio[];
  // Choices the player has yet to answer, the first one open.
  readonly pending?: readonly PendingChoice[];
  // The values the next dice rolled will show, in rolling order.
  readonly rolls?: readonly number[];
  readonly goal?: number;
  readonly score?: number;
  readonly turn?: number;
  readonly rerollsLeft?: number;
  readonly bouquets?: number;
}

// A run in the middle of an encounter, with its dice forced to the given values.
export function anEncounter(fixture: EncounterFixture = {}): RunState {
  const { state } = startRun(fixture.seed ?? 1, fixture.tuning);
  const pool =
    fixture.dice ??
    (fixture.showing ?? showingValues(state)).map((value, index) => {
      const die = newDie(index + 1, 6);
      const showing = die.faces.findIndex((face) => face.value === value);
      if (showing < 0) throw new Error(`A D6 cannot show ${value}.`);
      return { ...die, showing };
    });
  for (const value of fixture.rolls ?? []) {
    if (value < 1 || value > 6) throw new Error(`A D6 cannot roll ${value}.`);
  }
  return {
    ...state,
    pool,
    removed: fixture.removed ?? [],
    nextDieId: Math.max(0, ...pool.map((die) => die.id), ...(fixture.removed ?? []).map((die) => die.id)) + 1,
    ...(fixture.bouquets === undefined ? {} : { bouquets: fixture.bouquets }),
    ...(fixture.pending === undefined ? {} : { phase: { kind: 'pending', choices: fixture.pending } as const }),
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
