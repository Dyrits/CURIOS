// A run's entry points: starting one from a seed, and applying the player's actions to it.

import type { Action } from './actions';
import { answer } from './choices';
import { newD6, rollDice } from './dice';
import { commit, reroll } from './encounter';
import { seededGenerator } from './random';
import type { Encounter, RunState } from './state';
import { rejected, type Applied, type Step } from './step';
import { defaultTuning, type Tuning } from './tuning';

// Goals round to the nearest ten, never below ten.
function roundGoal(goal: number): number {
  return Math.max(10, Math.round(goal / 10) * 10);
}

// The tracer bullet plays one round-1 Matinée; the run structure will offer the others.
function firstEncounter(tuning: Tuning): Encounter {
  const { ante, scale, kindMultiplier } = tuning.goal;
  return {
    goal: roundGoal((ante[0] ?? 0) * kindMultiplier.matinee * scale),
    score: 0,
    turn: 1,
    turns: tuning.turns,
    rerollsLeft: tuning.rerolls,
  };
}

export function startRun(seed: number, tuning: Tuning = defaultTuning()): Applied {
  const dice = [1, 2, 3, 4].map(newD6);
  const encounter = firstEncounter(tuning);
  const roll = rollDice(dice, new Set(dice.map((die) => die.id)), seededGenerator(seed));
  return {
    kind: 'applied',
    state: {
      seed,
      tuning,
      generator: roll.generator,
      pool: roll.pool,
      removed: [],
      nextDieId: dice.length + 1,
      bouquets: 0,
      phase: { kind: 'encounter' },
      encounter,
    },
    events: [
      { type: 'runStarted', seed },
      { type: 'encounterStarted', goal: encounter.goal, turns: encounter.turns, rerolls: encounter.rerollsLeft },
      { type: 'turnStarted', turn: 1 },
      { type: 'diceRolled', rolls: roll.rolls },
    ],
  };
}

// Applies one player action. Each action is legal only in its phase; a refused action changes nothing.
export function apply(state: RunState, action: Action): Step {
  switch (state.phase.kind) {
    case 'encounter':
      return applyDuringEncounter(state, action);
    case 'pending':
      return action.type === 'answer'
        ? answer(state, state.phase.choices, action.choice)
        : rejected('choicePending');
    case 'cleared':
    case 'defeat':
      return rejected('outOfPhase');
    default:
      return unhandled(state.phase);
  }
}

function applyDuringEncounter(state: RunState, action: Action): Step {
  switch (action.type) {
    case 'reroll':
      return reroll(state, action.dice);
    case 'commit':
      return commit(state);
    case 'answer':
      return rejected('outOfPhase');
    default:
      return unhandled(action);
  }
}

// Makes the compiler list every action or event a switch forgets.
function unhandled(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}
