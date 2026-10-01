import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  apply,
  charmByIdentifier,
  previewLineUp,
  type CharmStack,
  type GameEvent,
  type RunState,
} from '../../src/engine';
import { charmCatalogue } from '../../src/engine/charm-catalogue';
import type { Charm } from '../../src/engine/charms';
import { applied } from './fixture';
import { aRoll, type DieSpec } from './line-up-fixture';

const commit = { type: 'commit' } as const;

// A Charm stack is given by its id, or by its id and its number of copies.
type Held = string | readonly [string, number];

const held = (...charms: Held[]): CharmStack[] =>
  charms.map((charm) => (typeof charm === 'string' ? { id: charm, copies: 1 } : { id: charm[0], copies: charm[1] }));

// A turn on which the dice show these values, holding these Charms in this slot order, with a goal too far to clear.
function aTurn(showing: readonly DieSpec[], ...charms: Held[]): RunState {
  return { ...aRoll({ showing, goal: 100_000 }), charms: held(...charms) };
}

const cascadeOf = (state: RunState): readonly GameEvent[] => applied(apply(state, commit)).events;

const charmEvents = (events: readonly GameEvent[]) =>
  events.flatMap((event) => (event.type === 'charmTriggered' ? [event] : []));

describe('a Charm', () => {
  it('is a record of id, name, rarity, price and description', () => {
    expect(charmByIdentifier('loadedDie')).toMatchObject({
      id: 'loadedDie',
      name: 'Loaded Die',
      rarity: 'common',
      price: 3,
      description: '+0.5 Éclat.',
    });
    expect(charmByIdentifier('mirror')).toMatchObject({ rarity: 'rare', price: 10 });
  });

  it('is refused by id when the catalogue does not hold it', () => {
    expect(() => charmByIdentifier('nothing')).toThrow();
  });
});

describe('a die-triggered Charm', () => {
  it('adds to the act its die belongs to, and to no other', () => {
    // Pair of 4s: (12 + 8) × 2 = 40. Pair of 1s with Snake Eyes: Applause 14, Encore 2 + 2 × 7 = 16, so 224. (224 + 40) × 2 acts = 528.
    const preview = previewLineUp(aTurn([1, 1, 4, 4], 'snakeEyes'));

    expect(preview.score).toBe(528);
    expect(preview.acts.map(({ act, applause, encore }) => [act, applause, encore])).toEqual([
      ['pair', 20, 2],
      ['pair', 14, 16],
    ]);
  });

  it('is told once per die with its count, after the acts and the Lead act, before the Ensemble', () => {
    const state = aTurn([1, 1, 4, 4], 'snakeEyes');
    const [first, second] = state.pool.map((die) => die.id);

    const events = cascadeOf(state);

    expect(events.slice(0, 5).map((event) => event.type)).toEqual([
      'actScored',
      'actScored',
      'leadActFound',
      'charmTriggered',
      'charmTriggered',
    ]);
    expect(charmEvents(events)).toEqual([
      { type: 'charmTriggered', slot: 0, charm: 'snakeEyes', effect: 'encore', count: 7, act: 1, die: first },
      { type: 'charmTriggered', slot: 0, charm: 'snakeEyes', effect: 'encore', count: 7, act: 1, die: second },
    ]);
    expect(events.slice(5, 8)).toEqual([
      { type: 'ensembleCounted', ensemble: 2 },
      { type: 'eclatCounted', eclat: 1 },
      { type: 'turnScored', score: 528, encounterScore: 528 },
    ]);
  });

  it('tells each act as it stood before the Charms', () => {
    const events = cascadeOf(aTurn([1, 1, 4, 4], 'snakeEyes'));

    expect(events.flatMap((event) => (event.type === 'actScored' ? [[event.applause, event.encore]] : []))).toEqual([
      [20, 2],
      [14, 2],
    ]);
  });

  it('leaves the Lead act to the acts before Charms', () => {
    // The Pair of 1s outscores the Pair of 4s once Snake Eyes has acted, yet the Lead act is chosen before it.
    const preview = previewLineUp(aTurn([1, 1, 4, 4], 'snakeEyes'));

    expect(preview.acts[preview.lead ?? -1]?.dice.map((die) => die.value)).toEqual([4, 4]);
  });

  it('gives each copy of the stack its own bonus', () => {
    // Two Snake Eyes: Encore 2 + 2 × 14 = 30, so the Pair of 1s is 14 × 30 = 420. (420 + 40) × 2 = 920.
    const state = aTurn([1, 1, 4, 4], ['snakeEyes', 2]);

    expect(previewLineUp(state).score).toBe(920);
    expect(charmEvents(cascadeOf(state)).map((event) => event.count)).toEqual([14, 14]);
  });
});

describe('an act-specific Charm', () => {
  it('adds to the act itself, telling the act and no die', () => {
    // Pair of 3s: Applause 18, Encore 2 + 8, so 180.
    const state = aTurn([3, 3, 1, 2], 'twinFlame');

    expect(previewLineUp(state).score).toBe(180);
    expect(charmEvents(cascadeOf(state))).toEqual([
      { type: 'charmTriggered', slot: 0, charm: 'twinFlame', effect: 'encore', count: 8, act: 0 },
    ]);
  });

  it('acts on each act of its kind', () => {
    // Two Pairs: 22 × 10 and 18 × 10, times 2 acts.
    expect(previewLineUp(aTurn([3, 3, 5, 5], 'twinFlame')).score).toBe(800);
  });

  it('does nothing for an act that is not of its kind', () => {
    const state = aTurn([3, 3, 3, 3], 'twinFlame');

    expect(previewLineUp(state).score).toBe(240);
    expect(charmEvents(cascadeOf(state))).toEqual([]);
  });

  it('lets a stack of two double the bonus', () => {
    // Encore 2 + 16.
    expect(previewLineUp(aTurn([3, 3, 1, 2], ['twinFlame', 2])).score).toBe(18 * 18);
  });
});

describe('a hand-wide Charm', () => {
  it('adds to the Éclat', () => {
    // Pair of 3s: 18 × 2 = 36, times an Éclat of 1 + 0.5.
    const state = aTurn([3, 3, 1, 2], 'loadedDie');

    expect(previewLineUp(state)).toMatchObject({ eclat: 1.5, score: 54 });
    expect(charmEvents(cascadeOf(state))).toEqual([
      { type: 'charmTriggered', slot: 0, charm: 'loadedDie', effect: 'eclatAdded', count: 0.5 },
    ]);
  });

  it('scales its Éclat by the tuning’s Éclat scale', () => {
    const state = aTurn([3, 3, 1, 2], 'loadedDie');
    const doubled = { ...state, tuning: { ...state.tuning, eclatScale: 2 } };

    expect(previewLineUp(doubled).eclat).toBe(2);
  });

  it('multiplies the Éclat with a stack of two adding twice as much', () => {
    expect(previewLineUp(aTurn([3, 3, 1, 2], ['loadedDie', 2])).eclat).toBe(2);
  });

  it('sends its Applause to the Lead act alone', () => {
    // Pip Counter adds the showing 3 + 3 + 6 + 2 = 14 to the Pair of 3s, the Lead act: 32 × 2 = 64. The High die stays at 12. (64 + 12) × 2 acts = 152.
    const state = aTurn([3, 3, 6, 2], 'pipCounter');
    const preview = previewLineUp(state);

    expect(preview.score).toBe(152);
    expect(preview.acts.map(({ act, applause }) => [act, applause])).toEqual([
      ['pair', 32],
      ['highDie', 12],
    ]);
    expect(charmEvents(cascadeOf(state))).toEqual([
      { type: 'charmTriggered', slot: 0, charm: 'pipCounter', effect: 'applause', count: 14, act: 0 },
    ]);
  });

  describe('with Applause and Encore for the Lead act', () => {
    const encoreForTheLead: Charm = {
      id: 'testEncoreForTheLead',
      name: 'Test Encore',
      rarity: 'common',
      price: 1,
      description: 'A test Charm.',
      hand: (_lineUp, copies) => ({ applause: 10 * copies, encore: 5 * copies }),
    };
    beforeAll(() => charmCatalogue.set(encoreForTheLead.id, encoreForTheLead));
    afterAll(() => charmCatalogue.delete(encoreForTheLead.id));

    it('gives both to the Lead act, whatever the core knows of the Charm’s name', () => {
      // Pair of 3s: Applause 28, Encore 7 → 196. The High die 12 stays. (196 + 12) × 2.
      const preview = previewLineUp(aTurn([3, 3, 6, 2], 'testEncoreForTheLead'));

      expect(preview.acts.map(({ act, applause, encore }) => [act, applause, encore])).toEqual([
        ['pair', 28, 7],
        ['highDie', 12, 1],
      ]);
      expect(preview.score).toBe(416);
    });
  });
});

describe('slot order', () => {
  it('adds and multiplies the Éclat in slot order', () => {
    // Four 3s score 60 × 4 = 240. Loaded Die adds 0.5 and Quintessence multiplies by 3.
    expect(previewLineUp(aTurn([3, 3, 3, 3], 'loadedDie', 'quintessence')).eclat).toBe(4.5);
    expect(previewLineUp(aTurn([3, 3, 3, 3], 'quintessence', 'loadedDie')).eclat).toBe(3.5);
    expect(previewLineUp(aTurn([3, 3, 3, 3], 'loadedDie', 'quintessence')).score).toBe(1080);
    expect(previewLineUp(aTurn([3, 3, 3, 3], 'quintessence', 'loadedDie')).score).toBe(840);
  });

  it('tells the hand-wide Charms in slot order', () => {
    const told = (...charms: Held[]) =>
      charmEvents(cascadeOf(aTurn([3, 3, 6, 2], ...charms))).map(({ slot, charm }) => [slot, charm]);

    expect(told('loadedDie', 'pipCounter')).toEqual([
      [0, 'loadedDie'],
      [1, 'pipCounter'],
    ]);
    expect(told('pipCounter', 'loadedDie')).toEqual([
      [0, 'pipCounter'],
      [1, 'loadedDie'],
    ]);
  });

  it('tells each act’s die-triggered Charms, then its act Charms, and the hand-wide Charms last, whatever their slots', () => {
    const events = charmEvents(cascadeOf(aTurn([1, 1, 4, 4], 'loadedDie', 'twinFlame', 'snakeEyes')));

    expect(events.map((event) => event.charm)).toEqual([
      'twinFlame',
      'snakeEyes',
      'snakeEyes',
      'twinFlame',
      'loadedDie',
    ]);
  });

  it('changes the trigger order when a Charm moves between slots', () => {
    const state = aTurn([3, 3, 3, 3], 'loadedDie', 'quintessence');

    const moved = applied(apply(state, { type: 'moveCharm', from: 0, to: 1 }));

    expect(moved.state.charms.map((stack) => stack.id)).toEqual(['quintessence', 'loadedDie']);
    expect(moved.events).toEqual([{ type: 'charmMoved', from: 0, to: 1 }]);
    expect(previewLineUp(moved.state).score).toBe(840);
  });

  it('moves a Charm with its copies', () => {
    const state = aTurn([3, 3, 1, 2], 'pipCounter', ['loadedDie', 2], 'snakeEyes');

    const moved = applied(apply(state, { type: 'moveCharm', from: 1, to: 2 }));

    expect(moved.state.charms).toEqual(held('pipCounter', 'snakeEyes', ['loadedDie', 2]));
  });

  it('refuses a slot the player does not hold', () => {
    const state = aTurn([3, 3, 1, 2], 'loadedDie');

    expect(apply(state, { type: 'moveCharm', from: 0, to: 1 })).toEqual({ kind: 'rejected', reason: 'noSuchCharm' });
    expect(apply(state, { type: 'moveCharm', from: 3, to: 0 })).toEqual({ kind: 'rejected', reason: 'noSuchCharm' });
  });
});

describe('a retrigger', () => {
  it('scores its die again, adding its face × power again', () => {
    // Bis retriggers the first scored die, a 3, twice: Applause 18 + 3 + 3 = 24, so 48.
    const state = aTurn([3, 3, 1, 2], 'bis');
    const [first] = state.pool.map((die) => die.id);

    expect(previewLineUp(state).score).toBe(48);
    expect(cascadeOf(state).flatMap((event) => (event.type === 'charmTriggered' || event.type === 'dieScoredAgain' ? [event] : []))).toEqual([
      { type: 'charmTriggered', slot: 0, charm: 'bis', effect: 'retrigger', count: 2, act: 0, die: first },
      { type: 'dieScoredAgain', act: 0, die: first, applause: 3 },
      { type: 'dieScoredAgain', act: 0, die: first, applause: 3 },
    ]);
  });

  it('repeats the effects the die triggers, in their slot order', () => {
    // Pair of 1s with Snake Eyes and Bis. The first die scores three times: Applause 12 + 1 + 1 + 2 = 16, Encore 2 + 7 × 3 + 7 = 30, so 480. The High die 3 scores 9. (480 + 9) × 2 acts = 978.
    const state = aTurn([1, 1, 2, 3], 'snakeEyes', 'bis');

    expect(previewLineUp(state).score).toBe(978);
  });

  it('retriggers only the first die scored, whatever the acts’ pool order', () => {
    // The first act told is the Pair of 6s, so its first die is the one retriggered: Applause 12 + 6 + 6 + 12 = 36, so 72.
    const state = aTurn([1, 6, 6, 3], 'bis');
    const [, first] = state.pool.map((die) => die.id);

    expect(previewLineUp(state).score).toBe(72);
    expect(charmEvents(cascadeOf(state))[0]).toMatchObject({ effect: 'retrigger', die: first });
  });

  it('gives a stack of two twice the retriggers', () => {
    // Four retriggers: Applause 18 + 4 × 3 = 30, so 60.
    expect(previewLineUp(aTurn([3, 3, 1, 2], ['bis', 2])).score).toBe(60);
  });
});

describe('Mirror', () => {
  it('copies the Charm to its right, which triggers in its own slot as well', () => {
    const state = aTurn([3, 3, 1, 2], 'mirror', 'loadedDie');

    expect(previewLineUp(state).eclat).toBe(2);
    expect(charmEvents(cascadeOf(state)).map(({ slot, charm }) => [slot, charm])).toEqual([
      [0, 'loadedDie'],
      [1, 'loadedDie'],
    ]);
  });

  it('does nothing with no Charm to its right', () => {
    expect(previewLineUp(aTurn([3, 3, 1, 2], 'loadedDie', 'mirror')).eclat).toBe(1.5);
    expect(previewLineUp(aTurn([3, 3, 1, 2], 'mirror')).eclat).toBe(1);
  });

  it('copies as many times as it has copies', () => {
    expect(previewLineUp(aTurn([3, 3, 1, 2], ['mirror', 2], 'loadedDie')).eclat).toBe(2.5);
  });

  it('copies past another Mirror to the first Charm on its right', () => {
    expect(previewLineUp(aTurn([3, 3, 1, 2], 'mirror', 'mirror', 'loadedDie')).eclat).toBe(2.5);
  });

  it('copies in the slot it sits in, so the order of the copy follows the Mirror', () => {
    expect(previewLineUp(aTurn([3, 3, 3, 3], 'mirror', 'loadedDie', 'quintessence')).eclat).toBe((1 + 0.5 + 0.5) * 3);
    expect(previewLineUp(aTurn([3, 3, 3, 3], 'loadedDie', 'mirror', 'quintessence')).eclat).toBe((1 + 0.5) * 3 * 3);
  });

  it('copies die-triggered and act Charms', () => {
    expect(previewLineUp(aTurn([1, 1, 4, 4], 'mirror', 'snakeEyes')).score).toBe(920);
    expect(previewLineUp(aTurn([3, 3, 1, 2], 'mirror', 'twinFlame')).score).toBe(18 * 18);
  });
});

describe('Double Take', () => {
  it('counts every even-sized n of a kind of four or more as n ÷ 2 Pairs for the Ensemble', () => {
    const sameValue = (count: number) => Array.from({ length: count }, () => 2);

    expect(previewLineUp(aTurn(sameValue(4), 'doubleTake')).ensemble).toBe(2);
    expect(previewLineUp(aTurn(sameValue(5), 'doubleTake')).ensemble).toBe(1);
    expect(previewLineUp(aTurn(sameValue(6), 'doubleTake')).ensemble).toBe(3);
    expect(previewLineUp(aTurn(sameValue(4))).ensemble).toBe(1);
  });

  it('scores the raised Ensemble', () => {
    // Four 3s: Applause 60, Encore 4, times an Ensemble of 2.
    expect(previewLineUp(aTurn([3, 3, 3, 3], 'doubleTake')).score).toBe(480);
  });

  it('leaves a Pair one Pair and a three of a kind none', () => {
    expect(previewLineUp(aTurn([3, 3, 1, 2], 'doubleTake', 'twinFlame')).score).toBe(180);
    expect(previewLineUp(aTurn([3, 3, 3, 1], 'doubleTake', 'twinFlame')).ensemble).toBe(1);
  });

  it('counts for the Pair effects of Charms', () => {
    // Four 3s count as 2 Pairs: Twin Flame adds 8 × 2 to the Encore, so Encore 20 and Applause 60, times an Ensemble of 2.
    expect(previewLineUp(aTurn([3, 3, 3, 3], 'doubleTake', 'twinFlame')).score).toBe(2400);
  });

  it('works whatever the copies and whichever slot holds it', () => {
    expect(previewLineUp(aTurn([3, 3, 3, 3], ['doubleTake', 3])).ensemble).toBe(2);
    expect(previewLineUp(aTurn([3, 3, 3, 3], 'mirror', 'doubleTake')).ensemble).toBe(2);
  });
});

describe('the line-up with Charms', () => {
  it('is the arrangement that scores the most once Charms have acted', () => {
    // A Straight of 4 scores 46 × 4 = 184 against a Pair of 4s at 20 × 2 = 40, until Twin Flame makes the Pair 20 × 10 = 200.
    expect(previewLineUp(aTurn([1, 2, 3, 4, 4])).acts.map((act) => act.act)).toEqual(['straightOf4']);

    const preview = previewLineUp(aTurn([1, 2, 3, 4, 4], 'twinFlame'));

    expect(preview.acts.map((act) => act.act)).toEqual(['pair']);
    expect(preview.score).toBe(200);
  });

  it('adds the score the preview promised to the encounter', () => {
    const state = aTurn([1, 1, 4, 4], 'snakeEyes', 'loadedDie', 'twinFlame');

    expect(applied(apply(state, commit)).state.encounter.score).toBe(previewLineUp(state).score);
  });
});
