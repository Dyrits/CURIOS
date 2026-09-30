import { describe, expect, it } from 'vitest';
import { defaultTuning, startRun } from '../../src/engine';
import { enteringAnEncounter, showingValues } from './fixture';

describe('starting a run', () => {
  it('gives the player four D6s', () => {
    const { state } = startRun(1);

    expect(state.pool).toHaveLength(4);
    for (const die of state.pool) {
      expect(die.faces.map((face) => face.value)).toEqual([1, 2, 3, 4, 5, 6]);
    }
  });

  it('gives 6 bouquets, Nudge in one Trick slot, no Charms and empty Sleeves', () => {
    const { state } = startRun(1);

    expect(state.bouquets).toBe(6);
    expect(state.tricks).toEqual([{ id: 'nudge', copies: 1, strain: 0 }, null]);
    expect(state.charms).toEqual([]);
    expect(state.sleeves).toEqual([null, null]);
  });

  it('takes the starting bouquets from the tuning table', () => {
    const { state } = startRun(1, { ...defaultTuning(), startingBouquets: 10 });

    expect(state.bouquets).toBe(10);
  });

  it('opens on the choice of round 1, before any encounter is entered', () => {
    const { state } = startRun(1);

    expect(state.round).toBe(1);
    expect(state.phase.kind).toBe('roundChoice');
  });

  it('tells, in order, that the run started and the first round is offered', () => {
    const { state, events } = startRun(1);

    expect(state.phase.kind).toBe('roundChoice');
    expect(events).toEqual([
      { type: 'runStarted', seed: 1 },
      { type: 'juryDrawn', round: 6, rule: state.cycle.rule },
      { type: 'roundOffered', round: 1, offers: state.phase.kind === 'roundChoice' ? state.phase.offers : [] },
    ]);
  });
});

describe('entering the first encounter', () => {
  it('starts on its first turn with six turns and six rerolls by default', () => {
    const { state } = enteringAnEncounter(startRun(1).state);

    expect(state.phase.kind).toBe('encounter');
    expect(state.encounter).toMatchObject({ turn: 1, turns: 6, rerollsLeft: 6, score: 0 });
  });

  it('takes the encounter’s turns and rerolls from the tuning table', () => {
    const { state } = enteringAnEncounter(startRun(1, { ...defaultTuning(), turns: 3, rerolls: 2 }).state);

    expect(state.encounter).toMatchObject({ turns: 3, rerollsLeft: 2 });
  });

  it('gives the chosen offer’s goal, 600 for the round-1 Matinée', () => {
    const { state } = enteringAnEncounter(startRun(1).state);

    expect(state.encounter).toMatchObject({ kind: 'matinee', goal: 600, bounty: 6 });
  });

  it('rolls every die for the first turn, each showing one of its faces', () => {
    const { state } = enteringAnEncounter(startRun(1).state);

    for (const die of state.pool) {
      expect(die.faces[die.showing]).toBeDefined();
    }
  });

  it('rolls differently from different seeds', () => {
    const rolls = new Set(
      Array.from({ length: 20 }, (_, seed) => showingValues(enteringAnEncounter(startRun(seed).state).state).join(' ')),
    );

    expect(rolls.size).toBeGreaterThan(1);
  });

  it('tells, in order, that the encounter started, the turn started and the dice rolled', () => {
    const { state, events } = enteringAnEncounter(startRun(1).state);

    expect(events).toEqual([
      { type: 'encounterStarted', goal: 600, turns: 6, rerolls: 6 },
      { type: 'turnStarted', turn: 1 },
      {
        type: 'diceRolled',
        rolls: state.pool.map((die) => ({ die: die.id, value: die.faces[die.showing]?.value })),
      },
    ]);
  });
});
