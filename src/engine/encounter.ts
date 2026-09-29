// A turn within an encounter: rerolling chosen dice, then committing to score the line-up.

import { rollDice } from './dice';
import type { GameEvent } from './events';
import { previewLineUp } from './line-up';
import { momentum } from './momentum';
import { applied } from './pool';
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

// Scores the line-up, then Momentum if every die scored, and carries on to the turn's end once no choice is pending.
export function commit(state: RunState): Applied {
  const lineUp = previewLineUp(state);
  const score = state.encounter.score + lineUp.score;
  const scored = { ...state, encounter: { ...state.encounter, score } };
  const cascade: GameEvent[] = [
    ...lineUp.acts.map(
      ({ act, dice, applause, encore }): GameEvent => ({ type: 'actScored', act, dice, applause, encore }),
    ),
    { type: 'ensembleCounted', ensemble: lineUp.ensemble },
    { type: 'turnScored', score: lineUp.score, encounterScore: score },
  ];
  const paid = momentum(scored, lineUp);
  const events = [...cascade, ...paid.events];
  return paid.state.phase.kind === 'pending' ? applied(paid.state, events) : conclude(paid.state, events);
}

// Ends a scored turn: wins the encounter at the goal, loses it after the last turn, or starts the next turn.
export function conclude(state: RunState, events: readonly GameEvent[]): Applied {
  const { goal, score, turn, turns } = state.encounter;
  if (score >= goal) {
    return applied({ ...state, phase: { kind: 'cleared' } }, [...events, { type: 'encounterWon', score, goal }]);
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
      encounter: { ...state.encounter, turn: turn + 1 },
    },
    [...events, { type: 'turnStarted', turn: turn + 1 }, { type: 'diceRolled', rolls: roll.rolls }],
  );
}
