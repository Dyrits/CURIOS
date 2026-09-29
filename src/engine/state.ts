// The state of a run: everything the rules need to continue it, as immutable data.

import type { Generator } from './random';
import type { Request } from './request';
import type { ActKind, Tuning } from './tuning';

export type DieId = number;

export interface Face {
  readonly value: number;
}

// A Curio: a playable die, with its face set and the face it shows.
export interface Curio {
  readonly id: DieId;
  readonly faces: readonly Face[];
  // The index in faces of the face showing.
  readonly showing: number;
}

// A performance of several turns before a crowd, played toward a goal.
export interface Encounter {
  readonly goal: number;
  readonly score: number;
  // The current turn, counted from 1.
  readonly turn: number;
  readonly turns: number;
  // Rerolls are shared across the encounter's turns.
  readonly rerollsLeft: number;
  // For each act scored on the preceding turn, the consecutive turns it has scored so far; an act missing from it has no streak.
  readonly streaks: Readonly<Partial<Record<ActKind, number>>>;
  // What the crowd asks of this turn's line-up, if it asks anything.
  readonly request?: Request;
  // Whether the player chose Fit this turn, which lasts until the turn is committed.
  readonly fitted?: boolean;
}

export type DefeatReason = 'goalMissed';

// Where the run stands, which decides the actions it accepts.
export type Phase =
  // A turn of the encounter is under way: the dice show, and the player may reroll or commit.
  | { readonly kind: 'encounter' }
  // The encounter's goal was reached.
  | { readonly kind: 'cleared' }
  // The run is over.
  | { readonly kind: 'defeat'; readonly reason: DefeatReason };

export interface RunState {
  readonly seed: number;
  readonly tuning: Tuning;
  readonly generator: Generator;
  readonly pool: readonly Curio[];
  // The level each act has reached over the run; an act missing from it is at level 1.
  readonly actLevels: Readonly<Partial<Record<ActKind, number>>>;
  readonly phase: Phase;
  readonly encounter: Encounter;
}
