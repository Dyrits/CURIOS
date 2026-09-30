import { describe, expect, it } from 'vitest';
import { apply, defaultTuning, type GameEvent } from '../../src/engine';
import { anEncounter, applied, rerollDiceAt, showingValues } from './fixture';

const commit = { type: 'commit' } as const;
const typesOf = (events: readonly GameEvent[]) => events.map((event) => event.type);

describe('committing a turn', () => {
  it('adds the line-up’s score to the encounter’s score', () => {
    const state = anEncounter({ showing: [3, 3, 6, 2], score: 100, goal: 100_000 });

    const next = applied(apply(state, commit));

    expect(next.state.encounter.score).toBe(196);
  });

  it('tells each act’s Applause and Encore, then the Ensemble, then the turn’s score', () => {
    const state = anEncounter({ showing: [3, 6, 3, 2], score: 100, goal: 100_000 });
    const [first, second, third] = state.pool.map((die) => die.id);

    const { events } = applied(apply(state, commit));

    const told = events.filter((event) => ['actScored', 'ensembleCounted', 'turnScored'].includes(event.type));
    expect(told).toEqual([
      {
        type: 'actScored',
        act: 'pair',
        dice: [
          { die: first, value: 3 },
          { die: third, value: 3 },
        ],
        applause: 18,
        encore: 2,
        level: 1,
        streak: 0,
      },
      {
        type: 'actScored',
        act: 'highDie',
        dice: [{ die: second, value: 6 }],
        applause: 12,
        encore: 1,
        level: 1,
        streak: 0,
      },
      { type: 'ensembleCounted', ensemble: 2 },
      { type: 'turnScored', score: 96, encounterScore: 196 },
    ]);
  });

  it('starts the next turn by rolling every die', () => {
    const state = anEncounter({ showing: [3, 3, 6, 2], rolls: [1, 2, 3, 4], turn: 1, goal: 100_000 });

    const next = applied(apply(state, commit));

    expect(next.state.encounter.turn).toBe(2);
    expect(showingValues(next.state)).toEqual([1, 2, 3, 4]);
    expect(typesOf(next.events).slice(-2)).toEqual(['turnStarted', 'diceRolled']);
  });
});

describe('the end of an encounter', () => {
  it('is won when a commit reaches the goal on the last turn', () => {
    // A Three of a kind of 5s scores 117, and the 2 left out keeps Momentum away.
    const state = anEncounter({ showing: [5, 5, 5, 2], score: 100, goal: 217, turn: 6 });

    const next = applied(apply(state, commit));

    expect(next.state.phase.kind).toBe('cleared');
    expect(next.events).toContainEqual({ type: 'encounterWon', score: 217, goal: 217 });
  });

  it('is won when the goal is reached on the last turn', () => {
    const state = anEncounter({ showing: [5, 5, 5, 2], goal: 100, turn: 6 });

    expect(applied(apply(state, commit)).state.phase.kind).toBe('cleared');
  });

  it('is not lost while turns remain', () => {
    const state = anEncounter({ showing: [1, 6, 4, 2], goal: 100_000, turn: 5 });

    const next = applied(apply(state, commit));

    expect(next.state.phase).toEqual({ kind: 'encounter' });
    expect(next.state.encounter.turn).toBe(6);
  });

  it('is lost, ending the run in defeat, when the last turn ends short of the goal', () => {
    const state = anEncounter({ showing: [1, 6, 4, 2], score: 500, goal: 100_000, turn: 6 });

    const next = applied(apply(state, commit));

    expect(next.state.phase).toEqual({ kind: 'defeat', reason: 'goalMissed' });
    expect(next.events.slice(-2)).toEqual([
      { type: 'encounterLost', score: 512, goal: 100_000 },
      { type: 'defeat', reason: 'goalMissed' },
    ]);
  });

  it('reads the last turn from the tuning table', () => {
    const state = anEncounter({ tuning: { ...defaultTuning(), turns: 2 }, showing: [1, 3, 4, 6], goal: 100_000, turn: 2 });

    expect(applied(apply(state, commit)).state.phase).toEqual({ kind: 'defeat', reason: 'goalMissed' });
  });

  it('rolls no further turn once decided', () => {
    const state = anEncounter({ showing: [5, 5, 5, 2], goal: 10 });

    const { events } = applied(apply(state, commit));

    expect(typesOf(events)).not.toContain('turnStarted');
  });

  it('refuses any further reroll or commit', () => {
    const cleared = applied(apply(anEncounter({ showing: [5, 5, 5, 2], goal: 10 }), commit)).state;

    expect(apply(cleared, commit)).toEqual({ kind: 'rejected', reason: 'outOfPhase' });
    expect(apply(cleared, rerollDiceAt(cleared, 0))).toEqual({ kind: 'rejected', reason: 'outOfPhase' });
  });
});
