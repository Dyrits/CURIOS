// Test-only helpers for line-up scenarios: dice of any size showing chosen values, and a turn's request.
// None of this is part of the engine's public interface.

import type { Curio, Request, RunState } from "../../src/engine";
import { newDie } from "../../src/engine/dice";
import { anEncounter, type EncounterFixture } from "./fixture";

// A die showing a value: a bare number is the smallest die with that face (a D6 up to 6, then a D8, D10 or D12).
export type DieSpec = number | { readonly value: number; readonly size: 4 | 6 | 8 | 10 | 12 };

const sizeWith = (value: number): 6 | 8 | 10 | 12 => (value <= 6 ? 6 : value <= 8 ? 8 : value <= 10 ? 10 : 12);

function aDie(id: number, spec: DieSpec): Curio {
  const { value, size } = typeof spec === "number" ? { value: spec, size: sizeWith(spec) } : spec;
  const die = newDie(id, size);
  const showing = die.faces.findIndex((face) => face.value === value);
  if (showing < 0) throw new Error(`A D${size} cannot show ${value}.`);
  return { ...die, showing };
}

export interface LineUpFixture extends Omit<EncounterFixture, "showing"> {
  readonly showing: readonly DieSpec[];
  readonly request?: Request;
}

// An encounter whose dice show these values, whatever their size, with the first turn's request if one is given.
export function aRoll({ showing, request, ...fixture }: LineUpFixture): RunState {
  const state = anEncounter(fixture);
  const encounter = request === undefined ? state.encounter : { ...state.encounter, requests: [request] };
  return { ...state, pool: showing.map((spec, index) => aDie(index + 1, spec)), encounter };
}
