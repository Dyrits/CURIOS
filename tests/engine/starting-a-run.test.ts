import { describe, expect, it } from 'vitest';
import { defaultTuning, startRun } from '../../src/engine';
import { showingValues } from './fixture';

describe('starting a run', () => {
  it('gives the player four D6s', () => {
    const { state } = startRun(7);

    expect(state.pool).toHaveLength(4);
    for (const die of state.pool) {
      expect(die.faces.map((face) => face.value)).toEqual([1, 2, 3, 4, 5, 6]);
    }
  });

  it('enters an encounter on its first turn with six turns and six rerolls by default', () => {
    const { state } = startRun(7);

    expect(state.phase.kind).toBe('encounter');
    expect(state.encounter).toMatchObject({ turn: 1, turns: 6, rerollsLeft: 6, score: 0 });
  });

  it('takes the encounter’s turns and rerolls from the tuning table', () => {
    const { state } = startRun(7, { ...defaultTuning(), turns: 3, rerolls: 2 });

    expect(state.encounter).toMatchObject({ turns: 3, rerollsLeft: 2 });
  });

  it('sets the first encounter’s goal to the round-1 Matinée goal, 600 by default', () => {
    const { state } = startRun(7);

    expect(state.encounter.goal).toBe(600);
  });

  it('rolls every die for the first turn, each showing one of its faces', () => {
    const { state } = startRun(7);

    for (const die of state.pool) {
      expect(die.faces[die.showing]).toBeDefined();
    }
  });

  it('rolls differently from different seeds', () => {
    const rolls = new Set(
      Array.from({ length: 20 }, (_, seed) => showingValues(startRun(seed).state).join(' ')),
    );

    expect(rolls.size).toBeGreaterThan(1);
  });

  it('tells, in order, that the run started, the encounter started, the turn started and the dice rolled', () => {
    const { state, events } = startRun(7);

    expect(events).toEqual([
      { type: 'runStarted', seed: 7 },
      { type: 'encounterStarted', goal: 600, turns: 6, rerolls: 6 },
      { type: 'turnStarted', turn: 1 },
      {
        type: 'diceRolled',
        rolls: state.pool.map((die) => ({ die: die.id, value: die.faces[die.showing]?.value })),
      },
    ]);
  });
});
