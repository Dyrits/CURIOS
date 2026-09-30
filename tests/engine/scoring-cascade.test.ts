import { describe, expect, it } from 'vitest';
import {
  apply,
  defaultTuning,
  previewLineUp,
  startRun,
  type ActKind,
  type Curio,
  type GameEvent,
  type RunState,
} from '../../src/engine';
import { newDie } from '../../src/engine/dice';
import { anEncounter, applied } from './fixture';

const commit = { type: 'commit' } as const;

// A die of the given size showing the given value, its faces running from 1 up to its size.
function dieShowing(id: number, sizeOfDie: 4 | 6 | 8 | 10 | 12, value: number): Curio {
  return { ...newDie(id, sizeOfDie), showing: value - 1 };
}

// The encounter's pool replaced by these dice, given as [size, showing value].
function withDice(state: RunState, ...dice: [4 | 6 | 8 | 10 | 12, number][]): RunState {
  return { ...state, pool: dice.map(([sizeOfDie, value], index) => dieShowing(index + 1, sizeOfDie, value)) };
}

const withLevels = (state: RunState, actLevels: Partial<Record<ActKind, number>>): RunState => ({ ...state, actLevels });

const withStreaks = (state: RunState, streaks: Partial<Record<ActKind, number>>): RunState => ({
  ...state,
  encounter: { ...state.encounter, streaks },
});

const actEvents = (events: readonly GameEvent[]) =>
  events.flatMap((event) => (event.type === 'actScored' ? [event] : []));

describe('the act table', () => {
  const { acts } = defaultTuning();

  it('gives each act an Encore equal to its number of dice', () => {
    const encores = Object.entries(acts).map(([act, { encore }]) => [act, encore]);

    expect(encores).toEqual([
      ['highDie', 1],
      ['pair', 2],
      ['threeOfAKind', 3],
      ['fourOfAKind', 4],
      ['fiveOfAKind', 5],
      ['sixOfAKind', 6],
      ['sevenOfAKind', 7],
      ['eightOfAKind', 8],
      ['straightOf4', 4],
      ['straightOf5', 5],
      ['straightOf6', 6],
      ['straightOf7', 7],
      ['straightOf8', 8],
    ]);
  });

  it('doubles the Applause with each die, from 6 for a High die and from 36 for a Straight of 4', () => {
    const kinds: ActKind[] = [
      'highDie',
      'pair',
      'threeOfAKind',
      'fourOfAKind',
      'fiveOfAKind',
      'sixOfAKind',
      'sevenOfAKind',
      'eightOfAKind',
    ];
    const straights: ActKind[] = ['straightOf4', 'straightOf5', 'straightOf6', 'straightOf7', 'straightOf8'];

    expect(kinds.map((act) => acts[act].applause)).toEqual([6, 12, 24, 48, 96, 192, 384, 768]);
    expect(straights.map((act) => acts[act].applause)).toEqual([36, 72, 144, 288, 576]);
  });
});

describe('die power', () => {
  it.each([
    [4, 0],
    [6, 1],
    [8, 2],
    [10, 3],
    [12, 4],
  ] as const)('multiplies the showing value of a D%i by %i', (sizeOfDie, power) => {
    // A lone High die of 4 scores 6 Applause plus 4 × power.
    const preview = previewLineUp(withDice(anEncounter(), [sizeOfDie, 4]));

    expect(preview.acts).toMatchObject([{ act: 'highDie', applause: 6 + 4 * power }]);
  });

  it('lets a D4 join an act while adding no Applause from its face', () => {
    // The D4 and the D6 both show 3: the Pair earns 12, plus 3 × 1 for the D6 and 3 × 0 for the D4.
    const preview = previewLineUp(withDice(anEncounter(), [4, 3], [6, 3], [6, 1], [6, 2]));

    expect(preview.acts).toMatchObject([{ act: 'pair', applause: 15, encore: 2 }]);
    expect(preview.acts[0]?.dice).toHaveLength(2);
  });
});

describe('an act’s level', () => {
  it('adds the act’s base Applause and Encore again for each level above the first', () => {
    // A Pair of 3s at level 3: Applause 12 × 3 + 3 + 3 = 42, Encore 2 × 3 = 6.
    const state = withLevels(anEncounter({ showing: [3, 3, 1, 2] }), { pair: 3 });

    expect(previewLineUp(state).acts).toMatchObject([{ act: 'pair', applause: 42, encore: 6, level: 3 }]);
  });

  it('counts an act at level 1 when it was never levelled', () => {
    const preview = previewLineUp(anEncounter({ showing: [3, 3, 1, 2] }));

    expect(preview.acts).toMatchObject([{ act: 'pair', applause: 18, encore: 2, level: 1 }]);
  });

  it('levels each act on its own', () => {
    const state = withLevels(anEncounter({ showing: [3, 3, 6, 2] }), { highDie: 2 });

    // Pair: (12 + 6) × 2 = 36. High die: (12 + 6) × 2 = 36. (36 + 36) × 2 = 144.
    expect(previewLineUp(state).score).toBe(144);
  });

  it('reads the base from the tuning table', () => {
    const base = defaultTuning();
    const tuning = { ...base, acts: { ...base.acts, pair: { applause: 100, encore: 10 } } };
    const state = withLevels(anEncounter({ tuning, showing: [3, 3, 1, 2] }), { pair: 2 });

    // Applause 200 + 6, Encore 20.
    expect(previewLineUp(state).acts).toMatchObject([{ act: 'pair', applause: 206, encore: 20 }]);
  });
});

describe('an act’s streak', () => {
  it('adds 2 Encore for each preceding consecutive turn the act scored', () => {
    const state = withStreaks(anEncounter({ showing: [3, 3, 1, 2] }), { pair: 3 });

    expect(previewLineUp(state).acts).toMatchObject([{ act: 'pair', encore: 2 + 2 * 3, streak: 3 }]);
  });

  it('reads the Encore per step from the tuning table', () => {
    const tuning = { ...defaultTuning(), streakEncore: 5 };
    const state = withStreaks(anEncounter({ tuning, showing: [3, 3, 1, 2] }), { pair: 2 });

    expect(previewLineUp(state).acts).toMatchObject([{ act: 'pair', encore: 2 + 5 * 2 }]);
  });

  it('starts with no streak in a new run', () => {
    const preview = previewLineUp(applied(startRun(7)).state);

    expect(preview.acts.every((act) => act.streak === 0)).toBe(true);
  });

  it('grows while the act keeps scoring turn after turn', () => {
    const first = anEncounter({ showing: [3, 3, 1, 2], rolls: [4, 4, 1, 2, 5, 5, 1, 2], goal: 100_000 });

    const second = applied(apply(first, commit));
    const third = applied(apply(second.state, commit));

    expect(actEvents(second.events)).toMatchObject([{ act: 'pair', streak: 0, encore: 2 }]);
    expect(actEvents(third.events)).toMatchObject([{ act: 'pair', streak: 1, encore: 4 }]);
    expect(previewLineUp(third.state).acts).toMatchObject([{ act: 'pair', streak: 2, encore: 6 }]);
  });

  it('resets on a turn without the act', () => {
    // Turn 1 scores a Pair and a High die; turn 2 a Pair only; turn 3 a lone High die; turn 4 a Pair again.
    const state = anEncounter({
      showing: [3, 3, 6, 2],
      rolls: [3, 3, 1, 2, 1, 6, 4, 2, 4, 4, 1, 2],
      goal: 100_000,
    });

    const turn1 = applied(apply(state, commit));
    const turn2 = applied(apply(turn1.state, commit));
    const turn3 = applied(apply(turn2.state, commit));
    const turn4 = applied(apply(turn3.state, commit));

    expect(actEvents(turn1.events).map(({ act, streak }) => [act, streak])).toEqual([
      ['pair', 0],
      ['highDie', 0],
    ]);
    expect(actEvents(turn2.events).map(({ act, streak }) => [act, streak])).toEqual([['pair', 1]]);
    expect(actEvents(turn3.events).map(({ act, streak }) => [act, streak])).toEqual([['highDie', 0]]);
    expect(actEvents(turn4.events).map(({ act, streak }) => [act, streak])).toEqual([['pair', 0]]);
  });

  it('counts an act once a turn even when it scores twice', () => {
    // Two Pairs on turn 1 and again on turn 2: each Pair earns the same one streak step, and the 1 left out keeps Momentum away.
    const state = anEncounter({ showing: [2, 5, 2, 5, 1], rolls: [2, 5, 2, 5, 1], goal: 100_000 });

    const turn1 = applied(apply(state, commit));
    const turn2 = applied(apply(turn1.state, commit));

    expect(actEvents(turn2.events).map(({ act, streak }) => [act, streak])).toEqual([
      ['pair', 1],
      ['pair', 1],
    ]);
  });

  it('starts empty with an encounter and follows the acts each committed turn scores', () => {
    const state = withStreaks(anEncounter({ showing: [3, 3, 1, 2] }), { pair: 4 });

    expect(startRun(1).state.encounter.streaks).toEqual({});
    expect(applied(apply(state, commit)).state.encounter.streaks).toEqual({ pair: 5 });
  });
});

describe('the Lead act', () => {
  it('is the act with the highest Applause × Encore', () => {
    const preview = previewLineUp(anEncounter({ showing: [3, 3, 6, 2] }));

    expect(preview.lead).toBeDefined();
    expect(preview.acts[preview.lead ?? -1]?.act).toBe('pair');
  });

  it('follows the levels, not the kind of act', () => {
    // High die at level 4: (24 + 6) × 4 = 120, above the Pair's 36.
    const state = withLevels(anEncounter({ showing: [3, 3, 6, 2] }), { highDie: 4 });
    const preview = previewLineUp(state);

    expect(preview.acts[preview.lead ?? -1]?.act).toBe('highDie');
  });

  it('goes to the first of acts of equal worth', () => {
    const preview = previewLineUp(anEncounter({ showing: [2, 5, 2, 5] }));

    expect(preview.acts.map((act) => act.dice.map((die) => die.value))).toEqual([
      [5, 5],
      [2, 2],
    ]);
    expect(preview.lead).toBe(0);
  });
});

describe('the score', () => {
  it('scores the V11 full house of three 5s and a Pair of 2s at 298', () => {
    // Three: (24 + 15) × 3 = 117. Pair: (12 + 4) × 2 = 32. (117 + 32) × 2 acts × 1 Éclat = 298.
    const preview = previewLineUp(anEncounter({ showing: [5, 5, 5, 2, 2] }));

    expect(preview).toMatchObject({ ensemble: 2, eclat: 1, score: 298 });
  });

  it('is (Σ Applause × Encore) × Ensemble × Éclat, with Ensemble the number of acts and Éclat 1', () => {
    const preview = previewLineUp(anEncounter({ showing: [2, 5, 2, 5] }));

    // Two Pairs: (12 + 10) × 2 = 44 and (12 + 4) × 2 = 32. (44 + 32) × 2 acts = 152.
    expect(preview).toMatchObject({ ensemble: 2, eclat: 1, score: 152 });
  });

  it('combines levels and streaks with the face bonuses', () => {
    // Pair of 3s at level 2 with a streak of 2: Applause 24 + 6 = 30, Encore 4 + 4 = 8, alone so Ensemble 1.
    const state = withStreaks(withLevels(anEncounter({ showing: [3, 3, 1, 2] }), { pair: 2 }), { pair: 2 });

    expect(previewLineUp(state).score).toBe(240);
  });
});

describe('the cascade', () => {
  it('tells each act, then the Lead act, then the Ensemble, then the Éclat, then the turn’s score', () => {
    const state = anEncounter({ showing: [3, 6, 3, 2], rolls: [1, 2, 3, 4], goal: 100_000 });

    const { events } = applied(apply(state, commit));

    expect(events.slice(0, 6).map((event) => event.type)).toEqual([
      'actScored',
      'actScored',
      'leadActFound',
      'ensembleCounted',
      'eclatCounted',
      'turnScored',
    ]);
  });

  it('carries each count: Applause, Encore, level and streak of an act, the Lead act, the Ensemble and the Éclat', () => {
    const state = withLevels(
      withStreaks(anEncounter({ showing: [3, 6, 3, 2], goal: 100_000 }), { pair: 1 }),
      { pair: 2 },
    );
    const [first, second, third] = state.pool.map((die) => die.id);

    const { events } = applied(apply(state, commit));

    expect(events.slice(0, 5)).toEqual([
      {
        type: 'actScored',
        act: 'pair',
        dice: [
          { die: first, value: 3 },
          { die: third, value: 3 },
        ],
        applause: 30,
        encore: 6,
        level: 2,
        streak: 1,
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
      { type: 'leadActFound', lead: 0 },
      { type: 'ensembleCounted', ensemble: 2 },
      { type: 'eclatCounted', eclat: 1 },
    ]);
    // (30 × 6 + 12 × 1) × 2 × 1 = 384.
    expect(events[5]).toEqual({ type: 'turnScored', score: 384, encounterScore: 384 });
  });

  it('adds the same score to the encounter that the preview promised', () => {
    const state = withStreaks(anEncounter({ showing: [5, 5, 5, 2, 2], goal: 100_000 }), { threeOfAKind: 2 });

    expect(applied(apply(state, commit)).state.encounter.score).toBe(previewLineUp(state).score);
  });
});
