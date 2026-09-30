// A turn within an encounter: rerolling chosen dice, then committing to score the line-up.

import { rollDice } from './dice';
import type { GameEvent } from './events';
import { previewFit, previewLineUp } from './line-up';
import { momentum } from './momentum';
import { applied } from './pool';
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


// Scores the line-up, then Momentum if every die scored, and carries on to the turn's end once no choice is pending.
export function commit(state: RunState): Applied {
  const lineUp = previewLineUp(state);
  const score = state.encounter.score + lineUp.score;
  // An act scored again extends its streak by a turn; an act missing from the line-up loses it.
  const streaks = Object.fromEntries(lineUp.acts.map(({ act, streak }) => [act, streak + 1]));
  const scored = { ...state, encounter: { ...state.encounter, score, streaks } };
  const cascade: GameEvent[] = [
    ...lineUp.acts.map(
      ({ act, dice, beforeCharms, level, streak }): GameEvent => ({
        type: 'actScored',
        act,
        dice,
        applause: beforeCharms.applause,
        encore: beforeCharms.encore,
        level,
        streak,
      }),
    ),
    ...(lineUp.lead === undefined ? [] : [{ type: 'leadActFound', lead: lineUp.lead } as const]),
    ...lineUp.charmEvents,
    { type: 'ensembleCounted', ensemble: lineUp.ensemble },
    { type: 'eclatCounted', eclat: lineUp.eclat },
    { type: 'turnScored', score: lineUp.score, encounterScore: score },
  ];
  const paid = momentum(scored, lineUp);
  const events = [...cascade, ...paid.events];
  return paid.state.phase.kind === 'pending' ? applied(paid.state, events) : conclude(paid.state, events);
}

// Ends a scored turn once its choices are made: ends the run when no die is left, clears the encounter at the goal, loses it after the last turn, or starts the next turn.
export function conclude(state: RunState, events: readonly GameEvent[]): Applied {
  const { goal, score, turn, turns } = state.encounter;
  if (state.pool.length === 0) {
    return applied({ ...state, phase: { kind: 'defeat', reason: 'emptyPool' } }, [
      ...events,
      { type: 'defeat', reason: 'emptyPool' },
    ]);
  }
  if (score >= goal) {
    const cleared = clearEncounter(state);
    return applied(cleared.state, [...events, { type: 'encounterWon', score, goal }, ...cleared.events]);
  }
  if (turn >= turns) {
    return applied({ ...state, phase: { kind: 'defeat', reason: 'goalMissed' } }, [
      ...events,
      { type: 'encounterLost', score, goal },
      { type: 'defeat', reason: 'goalMissed' },
    ]);
  }
  const roll = rollDice(state.pool, new Set(state.pool.map((die) => die.id)), state.generator);
  return applied(
    {
      ...state,
      pool: roll.pool,
      generator: roll.generator,
      phase: { kind: 'encounter' },
      encounter: { ...state.encounter, turn: turn + 1, fitted: false },
    },
    [...events, { type: 'turnStarted', turn: turn + 1 }, { type: 'diceRolled', rolls: roll.rolls }],
  );
}
