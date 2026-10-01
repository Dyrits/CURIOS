// Test-only helpers for trait scenarios: traits set on the pool's dice and on the faces they show.
// None of this is part of the engine's public interface.

import type { Curio, DieTraitIdentifier, FaceTraitIdentifier, RunState } from "../../src/engine";
import { aRoll, type DieSpec } from "./line-up-fixture";

export interface Traits {
  // Face traits on the face the die shows.
  readonly face?: readonly FaceTraitIdentifier[];
  readonly die?: readonly DieTraitIdentifier[];
}

// The state with these traits on the die at this position of the pool, counted from 0.
export function withTraitsOn(state: RunState, position: number, { face = [], die = [] }: Traits): RunState {
  const target = state.pool[position];
  if (target === undefined) throw new Error(`The pool has no die at position ${position}.`);
  const marked: Curio = {
    ...target,
    traits: die,
    faces: target.faces.map((candidate, index) => (index === target.showing ? { ...candidate, traits: face } : candidate)),
  };
  return { ...state, pool: state.pool.map((candidate, index) => (index === position ? marked : candidate)) };
}

// A roll of these dice, each with the traits given at its position, and a goal out of reach so that turns go on.
export function aRollWith(showing: readonly DieSpec[], traits: Readonly<Record<number, Traits>> = {}): RunState {
  let state = aRoll({ showing, goal: 100_000 });
  for (const [position, given] of Object.entries(traits)) state = withTraitsOn(state, Number(position), given);
  return state;
}

export const withSleeves = (state: RunState, ...sleeves: RunState["sleeves"]): RunState => ({ ...state, sleeves });

// The traits of the face the die at this position shows.
export function faceTraitsOn(state: RunState, position: number): readonly string[] {
  const die = state.pool[position];
  return die?.faces[die.showing]?.traits ?? [];
}
