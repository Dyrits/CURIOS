import { describe, expect, it } from 'vitest';
import { defaultTuning, previewLineUp, type ActKind } from '../../src/engine';
import { anEncounter } from './fixture';

// The acts of the previewed line-up, each with the values of its dice.
function actsOf(showing: readonly number[]): { act: ActKind; values: number[] }[] {
  return previewLineUp(anEncounter({ showing })).acts.map(({ act, dice }) => ({
    act,
    values: dice.map((die) => die.value),
  }));
}

describe('the line-up', () => {
  it('scores a Pair of 3s with a 6 as a Pair and a High die', () => {
    expect(actsOf([3, 3, 6, 2])).toEqual([
      { act: 'pair', values: [3, 3] },
      { act: 'highDie', values: [6] },
    ]);
  });

  it('gives no High die to a Pair of 6s with a 5', () => {
    expect(actsOf([6, 6, 5, 2])).toEqual([{ act: 'pair', values: [6, 6] }]);
  });

  it('plays four 5s as a Four of a kind, not two Pairs', () => {
    expect(actsOf([5, 5, 5, 5])).toEqual([{ act: 'fourOfAKind', values: [5, 5, 5, 5] }]);
  });

  it('forms one Pair for each repeated value, so two 2s and two 5s make two Pairs', () => {
    expect(actsOf([2, 5, 2, 5])).toEqual([
      { act: 'pair', values: [5, 5] },
      { act: 'pair', values: [2, 2] },
    ]);
  });

  it('plays a Three of a kind and a Pair from five dice', () => {
    expect(actsOf([3, 5, 3, 5, 3])).toEqual([
      { act: 'threeOfAKind', values: [3, 3, 3] },
      { act: 'pair', values: [5, 5] },
    ]);
  });

  it('adds a High die only when one die outside every act holds the top value', () => {
    expect(actsOf([2, 6, 2, 2])).toEqual([
      { act: 'threeOfAKind', values: [2, 2, 2] },
      { act: 'highDie', values: [6] },
    ]);
  });

  it('plays a lone High die when no other act is present', () => {
    expect(actsOf([1, 6, 4, 2])).toEqual([{ act: 'highDie', values: [6] }]);
  });

  it('names the dice each act takes', () => {
    const state = anEncounter({ showing: [3, 6, 3, 2] });
    const [first, second, third] = state.pool.map((die) => die.id);

    expect(previewLineUp(state).acts.map((act) => act.dice.map((die) => die.die))).toEqual([
      [first, third],
      [second],
    ]);
  });
});

describe('the turn’s score', () => {
  it('is Σ (Applause × Encore) × Ensemble, each die adding its face to its act’s Applause', () => {
    // Pair of 3s: (12 + 3 + 3) × 2 = 36. High die 6: (6 + 6) × 1 = 12. (36 + 12) × 2 acts = 96.
    const preview = previewLineUp(anEncounter({ showing: [3, 3, 6, 2] }));

    expect(preview.acts.map(({ applause, encore }) => ({ applause, encore }))).toEqual([
      { applause: 18, encore: 2 },
      { applause: 12, encore: 1 },
    ]);
    expect(preview.ensemble).toBe(2);
    expect(preview.score).toBe(96);
  });

  it('scores a Four of a kind of 5s at 272', () => {
    // (48 + 4 × 5) × 4 = 272, one act.
    expect(previewLineUp(anEncounter({ showing: [5, 5, 5, 5] })).score).toBe(272);
  });

  it('scores a Three of a kind of 3s and a Pair of 5s at 286', () => {
    // Three: (24 + 9) × 3 = 99. Pair: (12 + 10) × 2 = 44. (99 + 44) × 2 = 286.
    expect(previewLineUp(anEncounter({ showing: [3, 5, 3, 5, 3] })).score).toBe(286);
  });

  it('scores a lone High die of 6 at 12', () => {
    expect(previewLineUp(anEncounter({ showing: [1, 6, 4, 2] })).score).toBe(12);
  });

  it('uses the tuning table’s act values', () => {
    const base = defaultTuning();
    const tuning = { ...base, acts: { ...base.acts, pair: { applause: 100, encore: 10 } } };

    // (100 + 3 + 3) × 10 = 1060, and no High die since two dice hold the top value.
    expect(previewLineUp(anEncounter({ tuning, showing: [3, 3, 1, 2] })).score).toBe(1060);
  });
});
