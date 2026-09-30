import { describe, expect, it } from 'vitest';
import { defaultTuning, previewLineUp, type ActKind, type Request, type Tuning } from '../../src/engine';
import { aRoll, type DieSpec } from './line-up-fixture';
import { aRequest } from './request-fixture';

// The acts of the previewed line-up, each with the values of its dice.
function actsOf(showing: readonly DieSpec[], options: { tuning?: Tuning; request?: Request } = {}) {
  return previewLineUp(aRoll({ showing, ...options })).acts.map(({ act, dice }) => ({
    act,
    values: dice.map((die) => die.value),
  }));
}

const nameOf = (showing: readonly DieSpec[]) => previewLineUp(aRoll({ showing })).name;

describe('straights', () => {
  it.each<[string, readonly DieSpec[], ActKind, number[]]>([
    ['4', [1, 2, 3, 4], 'straightOf4', [1, 2, 3, 4]],
    ['5', [5, 3, 2, 4, 6], 'straightOf5', [2, 3, 4, 5, 6]],
    ['6', [6, 5, 4, 3, 2, 1], 'straightOf6', [1, 2, 3, 4, 5, 6]],
    ['7', [1, 2, 3, 4, 5, 6, 7], 'straightOf7', [1, 2, 3, 4, 5, 6, 7]],
    ['8', [1, 2, 3, 4, 5, 6, 7, 8], 'straightOf8', [1, 2, 3, 4, 5, 6, 7, 8]],
    ['8 up to 12', [5, 6, 7, 8, 9, 10, 11, 12], 'straightOf8', [5, 6, 7, 8, 9, 10, 11, 12]],
  ])('are acts of their own: a Straight of %s', (_length, showing, act, values) => {
    expect(actsOf(showing)).toEqual([{ act, values }]);
  });

  it('runs past 6 only through dice with faces above 6', () => {
    // Six D6s cannot show a 7, so 1 to 6 is the longest run they make; a D8 showing 7 extends it.
    expect(actsOf([1, 2, 3, 4, 5, 6])).toEqual([{ act: 'straightOf6', values: [1, 2, 3, 4, 5, 6] }]);
    expect(actsOf([1, 2, 3, 4, 5, 6, { value: 7, size: 8 }])).toEqual([
      { act: 'straightOf7', values: [1, 2, 3, 4, 5, 6, 7] },
    ]);
  });

  it('are found among values above 6', () => {
    // The 3 is no High die, since it is not the highest die of the roll.
    expect(actsOf([9, 10, 11, 12, 3])).toEqual([{ act: 'straightOf4', values: [9, 10, 11, 12] }]);
  });

  it('needs four consecutive values', () => {
    expect(actsOf([1, 2, 3, 5])).toEqual([{ act: 'highDie', values: [5] }]);
  });

  it('scores a Straight of 4 at (36 + 10) × 4 = 184', () => {
    expect(previewLineUp(aRoll({ showing: [1, 2, 3, 4] })).score).toBe(184);
  });

  it('adds a High die when the highest die stays outside the straight', () => {
    expect(actsOf([1, 2, 3, 4, 6])).toEqual([
      { act: 'straightOf4', values: [1, 2, 3, 4] },
      { act: 'highDie', values: [6] },
    ]);
  });

  it('plays two straights from the same values', () => {
    expect(actsOf([1, 2, 3, 4, 1, 2, 3, 4])).toEqual([
      { act: 'straightOf4', values: [1, 2, 3, 4] },
      { act: 'straightOf4', values: [1, 2, 3, 4] },
    ]);
  });

  it('takes a die of a value that also forms a kind, so 5 5 5 2 3 4 6 plays a straight and a Pair', () => {
    expect(actsOf([5, 5, 5, 2, 3, 4, 6])).toEqual([
      { act: 'straightOf5', values: [2, 3, 4, 5, 6] },
      { act: 'pair', values: [5, 5] },
    ]);
  });

  it('leaves the dice of a kind alone when the straight would score less', () => {
    // With a Straight of 4 worth only (1 + 18) × 1 = 19 plus the Pair left, 19 + 48 = 67, the Three of a kind's (24 + 18) × 3 = 126 wins.
    const tuning = { ...defaultTuning(), acts: { ...defaultTuning().acts, straightOf4: { applause: 1, encore: 1 } } };

    expect(actsOf([3, 4, 5, 6, 6, 6], { tuning })).toEqual([{ act: 'threeOfAKind', values: [6, 6, 6] }]);
  });

  it('gives the straight the strongest die of a value when it has dice of different strength', () => {
    // A D12 3 adds 3 × 4 = 12 to the straight where a D6 3 adds 3: (36 + 12 + 4 + 5 + 6) × 4 = 252.
    const state = aRoll({ showing: [3, { value: 3, size: 12 }, 4, 5, 6] });
    const [act] = previewLineUp(state).acts;

    expect(act?.act).toBe('straightOf4');
    expect(act?.dice.map((die) => die.die)).toContain(2);
    expect(act?.dice.map((die) => die.die)).not.toContain(1);
    expect(previewLineUp(state).score).toBe(252);
  });
});

describe('the arrangement chosen', () => {
  it('has the highest sum of Applause × Encore over its acts', () => {
    // Two straights: 2 × (36 + 10) × 4 = 368. Four Pairs would give only 28 + 32 + 36 + 40 = 136.
    expect(previewLineUp(aRoll({ showing: [1, 2, 3, 4, 1, 2, 3, 4] })).score).toBe(2 * 368);
  });

  it('holds at most four acts, even from eight dice', () => {
    expect(actsOf([1, 1, 3, 3, 5, 5, 6, 6])).toEqual([
      { act: 'pair', values: [6, 6] },
      { act: 'pair', values: [5, 5] },
      { act: 'pair', values: [3, 3] },
      { act: 'pair', values: [1, 1] },
    ]);
  });

  describe('when arrangements tie', () => {
    // Both arrangements are worth (30 + 1 + 2 + 3 + 4) × 1 = (32 + 4 + 4) × 1 = 40.
    const base = defaultTuning();
    const tuning = {
      ...base,
      acts: { ...base.acts, straightOf4: { applause: 30, encore: 1 }, pair: { applause: 32, encore: 1 } },
    };
    const straight = { act: 'straightOf4', values: [1, 2, 3, 4] };
    const pair = { act: 'pair', values: [4, 4] };

    it('favours the arrangement fulfilling the request', () => {
      const answersPair: Request = aRequest('wish', [{ kind: 'kind', count: 2 }]);
      const answersStraight: Request = aRequest('wish', [{ kind: 'straight' }]);

      expect(actsOf([1, 2, 3, 4, 4], { tuning, request: answersPair })).toEqual([pair]);
      expect(actsOf([1, 2, 3, 4, 4], { tuning, request: answersStraight })).toEqual([straight]);
    });

    it('then favours the arrangement using more dice', () => {
      expect(actsOf([1, 2, 3, 4, 4], { tuning })).toEqual([straight]);
    });

    it('favours the request over more dice', () => {
      const answersPair: Request = aRequest('heckle', [{ kind: 'kind', count: 2, exactly: true }]);

      expect(actsOf([1, 2, 3, 4, 4], { tuning, request: answersPair })).toEqual([pair]);
    });
  });

  it('never splits dice of one value into two same-value acts, never reuses a die, and never scores less than kinds alone', () => {
    let seed = 20260929;
    const next = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      return (seed >>> 8) / 2 ** 24;
    };
    for (let round = 0; round < 400; round++) {
      const count = 4 + Math.floor(next() * 5);
      const showing = Array.from({ length: count }, () => 1 + Math.floor(next() * 6));
      const preview = previewLineUp(aRoll({ showing }));

      const used = preview.acts.flatMap((act) => act.dice.map((die) => die.die));
      expect(new Set(used).size, `${showing}: a die plays twice`).toBe(used.length);
      expect(preview.acts.length, `${showing}: too many acts`).toBeLessThanOrEqual(4);
      const kinds = preview.acts.filter((act) => act.dice.length > 1 && act.dice.every((die) => die.value === act.dice[0]?.value));
      const kindValues = kinds.map((act) => act.dice[0]?.value);
      expect(new Set(kindValues).size, `${showing}: a value splits`).toBe(kindValues.length);

      // Applause 12 × 2^(n − 2) and Encore n for n of a kind, each die adding its face once (a D6 has power 1).
      const kindsAlone = [...new Set(showing)].reduce((sum, value) => {
        const n = showing.filter((other) => other === value).length;
        return n < 2 ? sum : sum + (12 * 2 ** (n - 2) + n * value) * n;
      }, 0);
      const chosen = preview.acts.reduce((sum, act) => sum + act.applause * act.encore, 0);
      expect(chosen, `${showing}: kinds alone score more`).toBeGreaterThanOrEqual(kindsAlone);
    }
  });
});

describe('line-up names', () => {
  it.each<[string, readonly DieSpec[], string]>([
    ['a lone High die', [1, 6, 4, 2], 'High die'],
    ['a Pair with a High die', [3, 3, 6, 2], 'Pair and High die'],
    ['a Pair of 6s with a 5', [6, 6, 5, 2], 'Pair'],
    ['two Pairs', [2, 5, 2, 5], 'Two pair'],
    ['a Full house', [3, 5, 3, 5, 3], 'Full house'],
    ['two Three of a kinds', [3, 3, 3, 5, 5, 5], 'Two triples'],
    ['three Pairs', [1, 1, 3, 3, 5, 5], 'Three pairs'],
    ['four Pairs', [1, 1, 3, 3, 5, 5, 6, 6], 'Four pairs'],
    ['a Four of a kind and a Pair', [4, 4, 4, 4, 2, 2], 'Four and a Pair'],
    ['a Four of a kind', [5, 5, 5, 5], 'Four of a kind'],
    ['a Straight of 5', [1, 2, 3, 4, 5], 'Straight of 5'],
    ['a Straight with a Pair', [1, 2, 3, 4, 4, 4], 'Straight with a Pair'],
    ['a Long straight with a Pair', [5, 5, 5, 2, 3, 4, 6], 'Long straight with a Pair'],
    ['a Straight and a High die', [1, 2, 3, 4, 6], 'Straight of 4 and High die'],
    ['a Three of a kind with a Pair and a High die', [3, 3, 3, 5, 5, 6], 'Full house and High die'],
    ['acts without an invented name', [1, 1, 1, 2, 2, 2, 2], 'Four of a kind and Three of a kind'],
  ])('call %s "%s"', (_what, showing, name) => {
    expect(nameOf(showing)).toBe(name);
  });
});

describe('ranking with levels and streaks', () => {
  const roll = aRoll({ showing: [1, 2, 3, 4, 4, 4] });
  const shownActs = (state: typeof roll) => previewLineUp(state).acts.map(({ act }) => act);

  it('prefers the Straight with a Pair at level 1', () => {
    expect(shownActs(roll)).toEqual(['straightOf4', 'pair']);
  });

  it('prefers the arrangement an act level makes worth more', () => {
    expect(shownActs({ ...roll, actLevels: { threeOfAKind: 10 } })).toEqual(['threeOfAKind']);
  });

  it('prefers the arrangement a streak makes worth more', () => {
    const streaking = { ...roll, encounter: { ...roll.encounter, streaks: { threeOfAKind: 20 } } };
    expect(shownActs(streaking)).toEqual(['threeOfAKind']);
  });
});
