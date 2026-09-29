// A turn within an encounter: rerolling chosen dice, then committing to score the line-up.

import { rollDice } from './dice';
import type { GameEvent } from './events';
import { previewFit, previewLineUp } from './line-up';
import { clearEncounter } from './round';
import type { DieId, RunState } from './state';
import { rejected, type Applied, type Step } from './step';

export function reroll(state: RunState, dice: readonly DieId[]): Step {
  const { encounter } = state;
  if (encounter.rerollsLeft <= 0) return rejected('noRerollsLeft');
  if (dice.length === 0) return rejected('noDiceChosen');
  const chosen = new Set(dice);
  if (chosen.size < dice.length) return rejected('dieChosenTwice');
  if (dice.some((id) => !state.pool.some((die) => die.id === id))) return rejected('dieNotInPool');

  const rerollsLeft = encounter.rerollsLeft - 1;
  const roll = rollDice(state.pool, chosen, state.generator);
  return {
    kind: 'applied',
    state: { ...state, pool: roll.pool, generator: roll.generator, encounter: { ...encounter, rerollsLeft } },
    events: [
      { type: 'rerollSpent', rerollsLeft },
      { type: 'diceRolled', rolls: roll.rolls },
    ],
  };
}

// Switches the turn's line-up as Fit offers, for the rest of the turn.
export function fit(state: RunState, toRequest: boolean): Step {
  if (previewFit(state)?.toRequest !== toRequest) return rejected('fitUnavailable');
  return {
    kind: 'applied',
    state: { ...state, encounter: { ...state.encounter, fitted: toRequest } },
    events: [{ type: 'fitChosen', toRequest }],
  };
}

// Scores the line-up, then ends the run when no die is left, wins the encounter at the goal, loses it after the last turn, or starts the next turn.
export function commit(state: RunState): Applied {
  const lineUp = previewLineUp(state);
  const score = state.encounter.score + lineUp.score;
  const { goal, turn, turns } = state.encounter;
  // An act scored again extends its streak by a turn; an act missing from the line-up loses it.
  const streaks = Object.fromEntries(lineUp.acts.map(({ act, streak }) => [act, streak + 1]));
  const encounter = { ...state.encounter, score, streaks };
  const cascade: GameEvent[] = [
    ...lineUp.acts.map(
      ({ act, dice, applause, encore, level, streak }): GameEvent => ({
        type: 'actScored',
        act,
        dice,
        applause,
        encore,
        level,
        streak,
      }),
    ),
    ...(lineUp.lead === undefined ? [] : [{ type: 'leadActFound', lead: lineUp.lead } as const]),
    { type: 'ensembleCounted', ensemble: lineUp.ensemble },
    { type: 'eclatCounted', eclat: lineUp.eclat },
    { type: 'turnScored', score: lineUp.score, encounterScore: score },
  ];

  if (state.pool.length === 0) {
    return {
      kind: 'applied',
      state: { ...state, encounter, phase: { kind: 'defeat', reason: 'emptyPool' } },
      events: [...cascade, { type: 'defeat', reason: 'emptyPool' }],
    };
  }
  if (score >= goal) {
    const cleared = clearEncounter({ ...state, encounter });
    return { kind: 'applied', state: cleared.state, events: [...cascade, { type: 'encounterWon', score, goal }, ...cleared.events] };
  }
  if (turn >= turns) {
    return {
      kind: 'applied',
      state: { ...state, encounter, phase: { kind: 'defeat', reason: 'goalMissed' } },
      events: [...cascade, { type: 'encounterLost', score, goal }, { type: 'defeat', reason: 'goalMissed' }],
    };
  }
  const roll = rollDice(state.pool, new Set(state.pool.map((die) => die.id)), state.generator);
  return {
    kind: 'applied',
    state: { ...state, pool: roll.pool, generator: roll.generator, encounter: { ...encounter, turn: turn + 1, fitted: false } },
    events: [...cascade, { type: 'turnStarted', turn: turn + 1 }, { type: 'diceRolled', rolls: roll.rolls }],
  };
}
