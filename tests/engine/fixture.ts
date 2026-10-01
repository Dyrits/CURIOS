// Test-only helpers: the fixture builder that sets up a state with forced dice, and readers of the state.
// None of this is part of the engine's public interface.

import {
  type Action,
  type Applied,
  apply,
  type Curio,
  type PendingChoice,
  type Request,
  type RunState,
  type Step,
  startRun,
  type Tuning,
} from "../../src/engine";
import { newDie } from "../../src/engine/dice";
import { withForcedValues } from "../../src/engine/random";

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
  // The requests of the encounter's turns; the crowd asks nothing of an encounter that has none.
  readonly requests?: readonly Request[];
  // Parasols the player holds.
  readonly parasols?: number;
  readonly goal?: number;
  readonly score?: number;
  readonly turn?: number;
  readonly rerollsLeft?: number;
  readonly bouquets?: number;
}

// A run in the middle of an encounter, with its dice forced to the given values.
export function anEncounter(fixture: EncounterFixture = {}): RunState {
  const { state } = enteringAnEncounter(startRun(fixture.seed ?? 1, fixture.tuning).state);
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
    nextDieIdentifier: Math.max(0, ...pool.map((die) => die.id), ...(fixture.removed ?? []).map((die) => die.id)) + 1,
    ...(fixture.bouquets === undefined ? {} : { bouquets: fixture.bouquets }),
    ...(fixture.parasols === undefined ? {} : { parasols: fixture.parasols }),
    ...(fixture.pending === undefined ? {} : { phase: { kind: "pending", choices: fixture.pending } as const }),
    generator: withForcedValues(state.generator, fixture.rolls ?? []),
    encounter: {
      ...state.encounter,
      requests: fixture.requests ?? [],
      ...(fixture.goal === undefined ? {} : { goal: fixture.goal }),
      ...(fixture.score === undefined ? {} : { score: fixture.score }),
      ...(fixture.turn === undefined ? {} : { turn: fixture.turn }),
      ...(fixture.rerollsLeft === undefined ? {} : { rerollsLeft: fixture.rerollsLeft }),
    },
  };
}

// The step an action produced, which the test expects to be applied rather than rejected.
export function applied(step: Step): Applied {
  if (step.kind === "rejected") throw new Error(`Expected the action to apply, but it was rejected: ${step.reason}.`);
  return step;
}

// The value each die of the pool shows, in pool order.
export function showingValues(state: RunState): number[] {
  return state.pool.map((die) => {
    const face = die.faces[die.showing];
    if (face === undefined) throw new Error(`Die ${die.id} shows no face.`);
    return face.borrowed ?? face.value;
  });
}

// A reroll of the pool’s dice at these positions, counted from 0.
export function rerollDiceAt(state: RunState, ...positions: number[]): Action & { type: "reroll" } {
  return {
    type: "reroll",
    dice: positions.map((position) => {
      const die = state.pool[position];
      if (die === undefined) throw new Error(`The pool has no die at position ${position}.`);
      return die.id;
    }),
  };
}

// The round's Matinée when it is on offer, otherwise its first encounter, chosen and started.
export function enteringAnEncounter(state: RunState): Applied {
  if (state.phase.kind !== "roundChoice") throw new Error("The run is not at a round choice.");
  const matinee = state.phase.offers.findIndex((offer) => offer.kind === "matinee");
  return applied(apply(state, { type: "chooseEncounter", index: Math.max(0, matinee) }));
}

// Answers the pending choice the simple way: upgrade the first die that can grow, else revive, else decline; a failed Heckle decays the first die.
export function answerTo(state: RunState): Action {
  const choice = state.phase.kind === "pending" ? state.phase.choices[0] : undefined;
  if (choice?.type === "momentum") {
    const growing = state.pool.find((die) => die.faces.filter((face) => face.active).length < 12);
    return growing === undefined
      ? { type: "answer", choice: { kind: "momentum", revive: true } }
      : { type: "answer", choice: { kind: "momentum", upgrade: growing.id } };
  }
  if (choice?.type === "trick") return { type: "answer", choice: { kind: "trick", take: choice.options[0] ?? "nudge" } };
  if (choice?.type === "trickSlot") return { type: "answer", choice: { kind: "trickSlot", decline: true } };
  if (choice?.type === "ovation") return { type: "answer", choice: { kind: "ovation", take: "bouquets" } };
  if (choice?.type === "dieUpgrade") return { type: "answer", choice: { kind: "dieUpgrade", decline: true } };
  if (choice?.type === "heckle") return { type: "answer", choice: { kind: "heckle", die: state.pool[0]?.id ?? 0 } };
  return { type: "answer", choice: { kind: "fullPool", decline: true } };
}

// The cleared screen after winning the encounter the state is in, whatever its goal, answering the choices the win leaves the simple way.
export function aClearedEncounter(state: RunState): RunState {
  // The goal falls on the last turn, which wins outright without a Bow.
  const easy = { ...state, encounter: { ...state.encounter, goal: 1, requests: [], turn: state.encounter.turns } };
  let next = applied(apply(easy, { type: "commit" })).state;
  while (next.phase.kind === "pending") next = applied(apply(next, answerTo(next))).state;
  if (next.phase.kind !== "cleared") throw new Error(`Expected a cleared encounter, found ${next.phase.kind}.`);
  return next;
}

// A run at the choice of round `round`, reached by winning every earlier round's first offer and skipping each shop.
export function aRunAtRound(round: number, seed = 1): RunState {
  let state = startRun(seed).state;
  while (state.round < round) {
    state = applied(apply(aClearedEncounter(enteringAnEncounter(state).state), { type: "skipShop" })).state;
  }
  return state;
}
