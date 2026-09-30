import { describe, expect, it } from 'vitest';
import { previewLineUp, type RunState } from '../../src/engine';
import type { DieSpec } from './line-up-fixture';
import { aRollWith, type Traits } from './trait-fixture';

const wild: Traits = { face: ['wild'] };

// The acts of the previewed line-up, each with the values its dice count as.
const actsOf = (state: RunState) =>
  previewLineUp(state).acts.map(({ act, dice }) => ({ act, values: dice.map((die) => die.value) }));
const rollOf = (showing: readonly DieSpec[], traits: Readonly<Record<number, Traits>>) => aRollWith(showing, traits);

describe('a Wild face', () => {
  it('counts as the value that completes a straight, and reports it for sorting', () => {
    // A D6 showing 6 counts as a 4 in 1 2 3 _ 5: Applause 72 + 15, Encore 5.
    const state = rollOf([1, 2, 3, 5, 6], { 4: wild });
    const [straight] = previewLineUp(state).acts;

    expect(straight?.act).toBe('straightOf5');
    expect(straight?.dice.map((die) => die.value).sort()).toEqual([1, 2, 3, 4, 5]);
    expect(straight?.dice.find((die) => die.die === 5)?.value).toBe(4);
    expect(previewLineUp(state).score).toBe((72 + 15) * 5);
  });

  it('counts as the value that makes a bigger kind', () => {
    // 5 5 and a Wild make a Three of 5s: (24 + 15) × 3, where a Pair and a High die would score far less.
    const state = rollOf([5, 5, 1], { 2: wild });

    expect(actsOf(state)).toEqual([{ act: 'threeOfAKind', values: [5, 5, 5] }]);
    expect(previewLineUp(state).score).toBe(117);
  });

  it('counts as the value that scores the most, its face × power included', () => {
    // Alone, a Wild D12 counts as a 12: a High die of Applause 6 + 12 × 4.
    const state = rollOf([{ value: 1, size: 12 }], { 0: wild });

    expect(actsOf(state)).toEqual([{ act: 'highDie', values: [12] }]);
    expect(previewLineUp(state).score).toBe(54);
  });

  it('lets several Wild faces count differently', () => {
    // Two Wilds join 3 3 in a Four of 3s: (48 + 12) × 4.
    const state = rollOf([1, 1, 3, 3], { 0: wild, 1: wild });

    expect(actsOf(state)).toEqual([{ act: 'fourOfAKind', values: [3, 3, 3, 3] }]);
    expect(previewLineUp(state).score).toBe(60 * 4);
  });

  it('is never Wild when a rule mutes its value', () => {
    // Unmuted, the 6 counts as a 5 and makes a Straight of 4 with 2 3 4; muted, it counts as itself and stands alone as a High die.
    const state = rollOf([2, 3, 4, 6], { 3: wild });
    const muted = { ...state, encounter: { ...state.encounter, mutedValues: [6] } };

    expect(actsOf(state).map((act) => act.act)).toEqual(['straightOf4']);
    expect(actsOf(muted)).toEqual([{ act: 'highDie', values: [6] }]);
  });
});
