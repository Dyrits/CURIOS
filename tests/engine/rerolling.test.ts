import { describe, expect, it } from 'vitest';
import { apply } from '../../src/engine';
import { anEncounter, applied, rerollDiceAt, showingValues } from './fixture';

describe('rerolling', () => {
  it('rolls only the chosen dice and keeps the others unchanged', () => {
    const state = anEncounter({ showing: [2, 3, 5, 6], rolls: [6, 1] });

    const next = applied(apply(state, rerollDiceAt(state, 0, 2)));

    expect(showingValues(next.state)).toEqual([6, 3, 1, 6]);
  });

  it('spends one of the encounter’s rerolls whatever the number of dice', () => {
    const state = anEncounter({ rerollsLeft: 6 });

    const next = applied(apply(state, rerollDiceAt(state, 0, 1, 2)));

    expect(next.state.encounter.rerollsLeft).toBe(5);
  });

  it('tells that a reroll was spent, then what the rerolled dice show', () => {
    const state = anEncounter({ showing: [2, 3, 5, 6], rolls: [4], rerollsLeft: 3 });

    const { events } = applied(apply(state, rerollDiceAt(state, 1)));

    expect(events).toEqual([
      { type: 'rerollSpent', rerollsLeft: 2 },
      { type: 'diceRolled', rolls: [{ die: state.pool[1]?.id, value: 4 }] },
    ]);
  });

  it('keeps the rerolls it spends across the encounter’s turns', () => {
    const state = anEncounter({ showing: [1, 3, 5, 6], rolls: [2], rerollsLeft: 2, goal: 100_000 });

    const afterReroll = applied(apply(state, rerollDiceAt(state, 0))).state;
    const nextTurn = applied(apply(afterReroll, { type: 'commit' })).state;

    expect(nextTurn.encounter).toMatchObject({ turn: 2, rerollsLeft: 1 });
  });

  it('is rejected when the encounter has no rerolls left', () => {
    const state = anEncounter({ rerollsLeft: 0 });

    expect(apply(state, rerollDiceAt(state, 0))).toEqual({ kind: 'rejected', reason: 'noRerollsLeft' });
  });

  it('is rejected when no die is chosen', () => {
    const state = anEncounter();

    expect(apply(state, { type: 'reroll', dice: [] })).toEqual({ kind: 'rejected', reason: 'noDiceChosen' });
  });

  it('is rejected when a chosen die is not in the pool', () => {
    const state = anEncounter();

    expect(apply(state, { type: 'reroll', dice: [99] })).toEqual({ kind: 'rejected', reason: 'dieNotInPool' });
  });

  it('is rejected when a die is chosen twice', () => {
    const state = anEncounter();

    expect(apply(state, rerollDiceAt(state, 1, 1))).toEqual({ kind: 'rejected', reason: 'dieChosenTwice' });
  });
});
