import { describe, expect, it } from 'vitest';
import {
  apply,
  charmById,
  previewLineUp,
  startRun,
  type CharmStack,
  type Curio,
  type GameEvent,
  type RunState,
  type ScoredLineUp,
} from '../../src/engine';
import { charmCatalogue } from '../../src/engine/charm-catalogue';
import { gainCharm } from '../../src/engine/charms';
import { withForcedValues } from '../../src/engine/random';
import { aClearedEncounter, anEncounter, applied, enteringAnEncounter, rerollDiceAt, showingValues } from './fixture';
import { aRoll, type DieSpec } from './line-up-fixture';
import { aRequest } from './request-fixture';

const commit = { type: 'commit' } as const;

// A Charm stack is given by its id, or by its id and its number of copies, or by its id, copies and what it remembers.
type Held = string | readonly [string, number] | readonly [string, number, number];

const held = (...charms: Held[]): CharmStack[] =>
  charms.map((charm) =>
    typeof charm === 'string'
      ? { id: charm, copies: 1 }
      : charm.length === 2
        ? { id: charm[0], copies: charm[1] }
        : { id: charm[0], copies: charm[1], memory: charm[2] },
  );

// A turn on which the dice show these values, holding these Charms in this slot order, with a goal too far to clear.
function aTurn(showing: readonly DieSpec[], ...charms: Held[]): RunState {
  return { ...aRoll({ showing, goal: 100_000 }), charms: held(...charms) };
}

const onTurn = (state: RunState, turn: number): RunState => ({ ...state, encounter: { ...state.encounter, turn } });
const withRerollsLeft = (state: RunState, rerollsLeft: number): RunState => ({
  ...state,
  encounter: { ...state.encounter, rerollsLeft },
});
const withTally = (state: RunState, tally: Partial<RunState['tally']>): RunState => ({
  ...state,
  tally: { ...state.tally, ...tally },
});

// What the act made of dice showing this value, as [Applause, Encore] once the Charms have acted.
function actOfValue(lineUp: ScoredLineUp, value: number): [number, number] {
  const act = lineUp.acts.find((candidate) => candidate.dice.some((die) => die.value === value));
  if (act === undefined) throw new Error(`No act holds a ${value}.`);
  return [act.applause, act.encore];
}

const eclatOf = (state: RunState): number => previewLineUp(state).eclat;
const committed = (state: RunState) => applied(apply(state, commit));
const chosenAt = (state: RunState, index = 0) => applied(apply(state, { type: 'chooseEncounter', index }));

// A run at the choice of its first round, holding these Charms.
const atTheFirstRound = (...charms: Held[]): RunState => ({ ...startRun(1).state, charms: held(...charms) });

// A die whose showing face carries a face trait.
const withFaceTrait = (die: Curio): Curio => ({
  ...die,
  faces: die.faces.map((face, index) => (index === die.showing ? { ...face, traits: ['gilded'] } : face)),
});

const eventsOfType = <T extends GameEvent['type']>(events: readonly GameEvent[], type: T) =>
  events.filter((event): event is Extract<GameEvent, { type: T }> => event.type === type);

describe('the Charm catalogue', () => {
  // V11's Charms with their rarity and price, whatever their effect needs.
  const v11: readonly (readonly [string, 'common' | 'uncommon' | 'rare', number])[] = [
    ['loadedDie', 'common', 3],
    ['twinFlame', 'common', 4],
    ['triad', 'common', 5],
    ['stairwell', 'common', 5],
    ['doubleDate', 'common', 4],
    ['snakeEyes', 'common', 5],
    ['boxcars', 'common', 5],
    ['oddFellow', 'common', 4],
    ['evenKeel', 'common', 4],
    ['piggyBank', 'common', 5],
    ['steadyHand', 'common', 4],
    ['halfPint', 'common', 4],
    ['pipCounter', 'common', 4],
    ['blackjack', 'uncommon', 6],
    ['hotStreak', 'uncommon', 6],
    ['stillWater', 'uncommon', 7],
    ['artisan', 'uncommon', 6],
    ['crackedDie', 'uncommon', 5],
    ['bis', 'uncommon', 6],
    ['grandFinale', 'uncommon', 7],
    ['smallWonders', 'uncommon', 6],
    ['taxReturn', 'uncommon', 5],
    ['rabbitsFoot', 'uncommon', 6],
    ['anotherHand', 'rare', 10],
    ['lastCall', 'uncommon', 6],
    ['fortuneTeller', 'uncommon', 6],
    ['astronomer', 'uncommon', 7],
    ['straightShooter', 'uncommon', 6],
    ['weightedSoul', 'uncommon', 7],
    ['quintessence', 'rare', 8],
    ['mirror', 'rare', 10],
    ['snakeCharmer', 'rare', 9],
    ['houseEdge', 'rare', 8],
    ['softLanding', 'common', 4],
    ['doubleTake', 'rare', 9],
    ['polishedEdges', 'uncommon', 6],
    ['patientHands', 'common', 4],
    ['sleight', 'uncommon', 6],
    ['improvisation', 'uncommon', 6],
    ['emptyChair', 'uncommon', 5],
    ['aftercare', 'common', 4],
    ['rainyDay', 'common', 4],
    ['workingCapital', 'uncommon', 6],
    ['nestEgg', 'common', 4],
    ['repertoire', 'common', 5],
    ['stageDoor', 'uncommon', 6],
    ['coquette', 'common', 5],
    ['raveReview', 'uncommon', 7],
  ];

  it.each(v11)('holds %s with V11’s rarity and price', (id, rarity, price) => {
    expect(charmById(id)).toMatchObject({ id, rarity, price });
  });

  it('holds no Charm V11 does not have', () => {
    expect([...charmCatalogue.keys()].sort()).toEqual(v11.map(([id]) => id).sort());
  });

  it('marks the Charms whose effect waits for a rule the engine does not have yet', () => {
    const waiting = [...charmCatalogue.values()].filter((charm) => charm.awaiting !== undefined).map((charm) => charm.id);

    expect(waiting.sort()).toEqual(['improvisation', 'nestEgg', 'sleight']);
  });
});

describe('a die-triggered Charm of the catalogue', () => {
  it('Boxcars adds 15 Applause to the act of each scored 6, and to no other', () => {
    const preview = previewLineUp(aTurn([6, 6, 4, 4], 'boxcars'));

    // The Pair of 6s: 12 + 6 + 6, plus 15 for each 6.
    expect(actOfValue(preview, 6)).toEqual([54, 2]);
    expect(actOfValue(preview, 4)).toEqual([20, 2]);
  });

  it('Boxcars adds its bonus again for each copy', () => {
    expect(actOfValue(previewLineUp(aTurn([6, 6, 4, 4], ['boxcars', 2])), 6)).toEqual([84, 2]);
  });

  it('Odd Fellow adds 11 Applause for each scored odd value', () => {
    const preview = previewLineUp(aTurn([3, 3, 4, 4], 'oddFellow'));

    expect(actOfValue(preview, 3)).toEqual([40, 2]);
    expect(actOfValue(preview, 4)).toEqual([20, 2]);
  });

  it('Even Keel adds 3 Encore for each scored even value', () => {
    const preview = previewLineUp(aTurn([3, 3, 4, 4], 'evenKeel'));

    expect(actOfValue(preview, 4)).toEqual([20, 8]);
    expect(actOfValue(preview, 3)).toEqual([18, 2]);
  });

  it('Even Keel gives a stack of three 9 Encore for each even die', () => {
    expect(actOfValue(previewLineUp(aTurn([3, 3, 4, 4], ['evenKeel', 3])), 4)).toEqual([20, 20]);
  });

  it('Artisan adds 4 Encore for each scored die whose showing face has a face trait', () => {
    const state = aTurn([3, 3, 4, 4], 'artisan');
    const [, , fourA, fourB] = state.pool;
    if (fourA === undefined || fourB === undefined) throw new Error('The pool is short of dice.');
    const marked = { ...state, pool: state.pool.map((die) => (die.id === fourA.id ? withFaceTrait(die) : die)) };

    expect(actOfValue(previewLineUp(marked), 4)).toEqual([20, 6]);
    expect(actOfValue(previewLineUp(marked), 3)).toEqual([18, 2]);
    expect(actOfValue(previewLineUp(state), 4)).toEqual([20, 2]);
  });

  it('Artisan adds nothing for a face trait on a die that does not score', () => {
    const state = aTurn([3, 3, 1, 2], 'artisan');
    const marked = { ...state, pool: state.pool.map((die, index) => (index === 2 ? withFaceTrait(die) : die)) };

    expect(previewLineUp(marked).score).toBe(previewLineUp(state).score);
  });

  it('Empty Chair adds 2 Encore to every act for each removed die, whatever the copies', () => {
    const state = aTurn([3, 3, 4, 4], 'emptyChair');
    const removed = { ...state, removed: [state.pool[0] as Curio] };
    const removedTwice = { ...state, removed: [state.pool[0] as Curio, state.pool[1] as Curio] };

    expect(previewLineUp(state).acts.map((act) => act.encore)).toEqual([2, 2]);
    expect(previewLineUp(removed).acts.map((act) => act.encore)).toEqual([4, 4]);
    expect(previewLineUp(removedTwice).acts.map((act) => act.encore)).toEqual([6, 6]);
    expect(previewLineUp({ ...removed, charms: held(['emptyChair', 2]) }).acts.map((act) => act.encore)).toEqual([6, 6]);
  });

  it('Polished Edges adds 1 Encore to an act for each of its dice rerolled this turn', () => {
    const state = aTurn([3, 3, 4, 4], 'polishedEdges');
    const [three, , four, otherFour] = state.pool;
    if (three === undefined || four === undefined || otherFour === undefined) throw new Error('The pool is short.');
    const rerolled = (...dice: Curio[]) => ({
      ...state,
      encounter: { ...state.encounter, rerolled: dice.map((die) => die.id) },
    });

    expect(actOfValue(previewLineUp(rerolled(four, otherFour)), 4)).toEqual([20, 4]);
    expect(actOfValue(previewLineUp(rerolled(four, otherFour)), 3)).toEqual([18, 2]);
    expect(actOfValue(previewLineUp(rerolled(three)), 3)).toEqual([18, 3]);
    expect(actOfValue(previewLineUp(state), 3)).toEqual([18, 2]);
  });

  it('Polished Edges counts the dice rerolled this turn, and a new turn forgets them', () => {
    const state = { ...anEncounter({ showing: [3, 3, 4, 4], rolls: [1, 5, 2], goal: 100_000 }), charms: held('polishedEdges') };

    const rerolledOnce = applied(apply(state, rerollDiceAt(state, 0, 1))).state;
    expect(rerolledOnce.encounter.rerolled).toEqual(state.pool.slice(0, 2).map((die) => die.id));

    const nextTurn = committed(rerolledOnce).state;
    expect(nextTurn.encounter.rerolled).toEqual([]);
  });
});

describe('an act Charm of the catalogue', () => {
  it('Triad adds 12 Encore to each Three of a kind', () => {
    expect(actOfValue(previewLineUp(aTurn([3, 3, 3, 1], 'triad')), 3)).toEqual([33, 15]);
    expect(actOfValue(previewLineUp(aTurn([3, 3, 3, 1], ['triad', 2])), 3)).toEqual([33, 27]);
    expect(actOfValue(previewLineUp(aTurn([3, 3, 1, 2], 'triad')), 3)).toEqual([18, 2]);
  });

  it('Stairwell adds 12 Encore to each Straight, whatever its length', () => {
    expect(previewLineUp(aTurn([1, 2, 3, 4], 'stairwell')).acts.map((act) => act.encore)).toEqual([16]);
    expect(previewLineUp(aTurn([1, 2, 3, 4, 5], 'stairwell')).acts.map((act) => act.encore)).toEqual([17]);
    expect(previewLineUp(aTurn([3, 3, 4, 4], 'stairwell')).acts.map((act) => act.encore)).toEqual([2, 2]);
  });

  it('Double Date adds 60 Applause to each Pair once the line-up has two or more Pairs', () => {
    const preview = previewLineUp(aTurn([3, 3, 4, 4], 'doubleDate'));

    expect(actOfValue(preview, 3)).toEqual([78, 2]);
    expect(actOfValue(preview, 4)).toEqual([80, 2]);
  });

  it('Double Date adds nothing to a lone Pair', () => {
    expect(actOfValue(previewLineUp(aTurn([3, 3, 4, 1], 'doubleDate')), 3)).toEqual([18, 2]);
  });

  it('Double Date counts the Pairs Double Take makes of an even n of a kind', () => {
    // Four 3s count as two Pairs, so Double Date adds 60 for each of them to the act.
    expect(actOfValue(previewLineUp(aTurn([3, 3, 3, 3], 'doubleTake', 'doubleDate')), 3)).toEqual([60 + 120, 4]);
    expect(actOfValue(previewLineUp(aTurn([3, 3, 3, 3], 'doubleDate')), 3)).toEqual([60, 4]);
  });
});

describe('a hand-wide Charm of the catalogue', () => {
  it('Steady Hand adds 0.1 Éclat for each reroll left in the encounter', () => {
    const state = aTurn([3, 3, 1, 2], 'steadyHand');

    expect(eclatOf(withRerollsLeft(state, 3))).toBeCloseTo(1.3);
    expect(eclatOf(withRerollsLeft(state, 0))).toBe(1);
  });

  it('Steady Hand adds it again for each copy', () => {
    expect(eclatOf(withRerollsLeft({ ...aTurn([3, 3, 1, 2]), charms: held(['steadyHand', 2]) }, 3))).toBeCloseTo(1.6);
  });

  it('Half Pint adds 1.5 Éclat if three or fewer dice score', () => {
    expect(eclatOf(aTurn([3, 3, 1, 2], 'halfPint'))).toBe(2.5);
    expect(eclatOf(aTurn([3, 3, 3, 1], 'halfPint'))).toBe(2.5);
    expect(eclatOf(aTurn([3, 3, 4, 4], 'halfPint'))).toBe(1);
  });

  it('Blackjack multiplies the Éclat by 21 if the showing values total exactly 21', () => {
    expect(eclatOf(aTurn([6, 6, 6, 3], 'blackjack'))).toBe(21);
    expect(eclatOf(aTurn([6, 6, 6, 2], 'blackjack'))).toBe(1);
    expect(eclatOf(aTurn([6, 6, 6, 3], ['blackjack', 2]))).toBe(441);
  });

  it('Blackjack counts every showing value, scoring or not', () => {
    expect(eclatOf(aTurn([5, 5, 5, 6], 'blackjack'))).toBe(21);
  });

  it('Straight Shooter multiplies the Éclat by 2.5 if the line-up includes a straight of 5 or more', () => {
    expect(eclatOf(aTurn([1, 2, 3, 4, 5], 'straightShooter'))).toBe(2.5);
    expect(eclatOf(aTurn([1, 2, 3, 4, 5, 6], 'straightShooter'))).toBe(2.5);
    expect(eclatOf(aTurn([1, 2, 3, 4], 'straightShooter'))).toBe(1);
    expect(eclatOf(aTurn([1, 2, 3, 4, 5], ['straightShooter', 2]))).toBe(6.25);
  });

  it('Working Capital adds 0.1 Éclat for each 10 bouquets held', () => {
    const state = aTurn([3, 3, 1, 2], 'workingCapital');

    expect(eclatOf({ ...state, bouquets: 9 })).toBe(1);
    expect(eclatOf({ ...state, bouquets: 10 })).toBeCloseTo(1.1);
    expect(eclatOf({ ...state, bouquets: 25 })).toBeCloseTo(1.2);
    expect(eclatOf({ ...state, bouquets: 25, charms: held(['workingCapital', 2]) })).toBeCloseTo(1.4);
  });

  it('Stage Door multiplies the Éclat by 1 + 0.25 for each round skipped this run', () => {
    const state = aTurn([3, 3, 1, 2], 'stageDoor');

    expect(eclatOf(state)).toBe(1);
    expect(eclatOf(withTally(state, { roundsSkipped: 2 }))).toBe(1.5);
    expect(eclatOf(withTally({ ...state, charms: held(['stageDoor', 2]) }, { roundsSkipped: 2 }))).toBe(2.25);
  });

  it('Stage Door counts each round the player skips for its Favour', () => {
    const start = startRun(1).state;
    expect(start.tally.roundsSkipped).toBe(0);

    const skipped = applied(apply(start, { type: 'skipRound' })).state;

    expect(skipped.tally.roundsSkipped).toBe(1);
  });

  it('Fortune Teller adds 0.1 Éclat for each Alteration used this run', () => {
    const state = aTurn([3, 3, 1, 2], 'fortuneTeller');

    expect(eclatOf(state)).toBe(1);
    expect(eclatOf(withTally(state, { alterationsUsed: 4 }))).toBeCloseTo(1.4);
  });

  it('Astronomer multiplies the Éclat by 1 + 0.1 for each act level bought this run', () => {
    const state = aTurn([3, 3, 1, 2], 'astronomer');

    expect(eclatOf(state)).toBe(1);
    expect(eclatOf(withTally(state, { levelsBought: 3 }))).toBeCloseTo(1.3);
    expect(eclatOf(withTally({ ...state, charms: held(['astronomer', 2]) }, { levelsBought: 3 }))).toBeCloseTo(1.69);
  });

  it('Last Call multiplies the Éclat by 3 on the final turn only', () => {
    const state = aTurn([3, 3, 1, 2], 'lastCall');

    expect(eclatOf(onTurn(state, 6))).toBe(3);
    expect(eclatOf(onTurn(state, 5))).toBe(1);
    expect(eclatOf(onTurn({ ...state, charms: held(['lastCall', 2]) }, 6))).toBe(9);
  });

  it('Last Call leaves the turn Another Hand adds after the sixth as not final', () => {
    const state = aTurn([3, 3, 1, 2], 'lastCall');
    const sevenTurns = { ...state, encounter: { ...state.encounter, turns: 7, turn: 7 } };

    expect(eclatOf(sevenTurns)).toBe(1);
    expect(eclatOf({ ...sevenTurns, encounter: { ...sevenTurns.encounter, turn: 6 } })).toBe(3);
  });
});

describe('a Charm that remembers', () => {
  const pairTurn = (...charms: Held[]) => aTurn([3, 3, 1, 2], ...charms);
  const memoryOf = (state: RunState, slot = 0): number | undefined => state.charms[slot]?.memory;

  describe('Hot Streak', () => {
    it('adds 0.25 Éclat for each consecutive turn scoring more than a lone High die, this turn included', () => {
      expect(eclatOf(pairTurn('hotStreak'))).toBe(1.25);
      expect(eclatOf(pairTurn(['hotStreak', 1, 2]))).toBe(1.75);
    });

    it('adds nothing on a lone High die, and forgets the streak once that turn is committed', () => {
      const lone = aTurn([1, 3, 5], ['hotStreak', 1, 2]);

      expect(previewLineUp(lone).acts.map((act) => act.act)).toEqual(['highDie']);
      expect(eclatOf(lone)).toBe(1);
      expect(memoryOf(committed(lone).state)).toBe(0);
    });

    it('counts a committed turn scoring an act as one more turn of the streak', () => {
      expect(memoryOf(committed(pairTurn('hotStreak')).state)).toBe(1);
      expect(memoryOf(committed(pairTurn(['hotStreak', 1, 2])).state)).toBe(3);
    });

    it('gives a stack of two twice the bonus for the one streak', () => {
      expect(eclatOf(pairTurn(['hotStreak', 2, 2]))).toBe(2.5);
      expect(memoryOf(committed(pairTurn(['hotStreak', 2, 2])).state)).toBe(3);
    });

    it('keeps its streak when another copy joins the stack', () => {
      const gained = gainCharm(pairTurn(['hotStreak', 1, 2]), 'hotStreak');

      expect(gained.state.charms).toEqual(held(['hotStreak', 2, 2]));
    });

    it('starts a new stack from no streak', () => {
      const gained = gainCharm(pairTurn('loadedDie'), 'hotStreak');

      expect(memoryOf(gained.state, 1)).toBeUndefined();
      expect(eclatOf(gained.state)).toBe(1.5 + 0.25);
    });

    it('is copied by a Mirror using its streak, and the streak advances once', () => {
      const state = pairTurn('mirror', ['hotStreak', 1, 2]);

      expect(eclatOf(state)).toBe(1 + 0.75 + 0.75);
      expect(memoryOf(committed(state).state, 1)).toBe(3);
      expect(memoryOf(committed(state).state, 0)).toBeUndefined();
    });
  });

  describe('Still Water', () => {
    it('multiplies the Éclat by its ×, which a turn without a reroll raises by 0.25, this turn included', () => {
      expect(eclatOf(pairTurn('stillWater'))).toBe(1.25);
      expect(eclatOf(pairTurn(['stillWater', 1, 1.5]))).toBe(1.75);
    });

    it('stops rising on a turn with a reroll', () => {
      const state = pairTurn(['stillWater', 1, 1.5]);
      const rerolled = { ...state, encounter: { ...state.encounter, rerolled: [state.pool[0]?.id ?? 0] } };

      expect(eclatOf(rerolled)).toBe(1.5);
      expect(memoryOf(committed(rerolled).state)).toBe(1.5);
    });

    it('rises once a turn without a reroll is committed', () => {
      expect(memoryOf(committed(pairTurn(['stillWater', 1, 1.5])).state)).toBe(1.75);
      expect(memoryOf(committed(pairTurn('stillWater')).state)).toBe(1.25);
    });

    it('resets to ×1 on a reroll', () => {
      const state = { ...anEncounter({ showing: [3, 3, 1, 2], goal: 100_000 }), charms: held(['stillWater', 1, 1.75]) };

      const rerolled = applied(apply(state, rerollDiceAt(state, 2))).state;

      expect(memoryOf(rerolled)).toBe(1);
    });

    it('multiplies once for each copy of the stack', () => {
      expect(eclatOf(pairTurn(['stillWater', 2, 1.5]))).toBe(1.75 ** 2);
    });
  });

  describe('House Edge', () => {
    it('multiplies the Éclat by 1 + 0.2 for each encounter cleared while held', () => {
      expect(eclatOf(pairTurn('houseEdge'))).toBe(1);
      expect(eclatOf(pairTurn(['houseEdge', 1, 2]))).toBeCloseTo(1.4);
      expect(eclatOf(pairTurn(['houseEdge', 2, 2]))).toBeCloseTo(1.96);
    });

    it('counts an encounter once it is cleared', () => {
      const state = { ...anEncounter({ showing: [3, 3, 1, 2] }), charms: held('houseEdge') };

      const cleared = aClearedEncounter(state);

      expect(memoryOf(cleared)).toBe(1);
    });

    it('does not count an encounter that is not cleared', () => {
      expect(memoryOf(committed(pairTurn('houseEdge')).state)).toBeUndefined();
    });

    it('starts from nothing for a copy bought after the encounters', () => {
      const state = { ...anEncounter({ showing: [3, 3, 1, 2] }), charms: held('loadedDie') };

      expect(memoryOf(aClearedEncounter(state))).toBeUndefined();
    });
  });
});

describe('a retrigger Charm of the catalogue', () => {
  it('Small Wonders retriggers each scored 1, 2 and 3 once', () => {
    const preview = previewLineUp(aTurn([1, 1, 4, 4], 'smallWonders'));

    // Each 1 scores again: Applause 12 + 1 + 1 + 1 + 1.
    expect(actOfValue(preview, 1)).toEqual([16, 2]);
    expect(actOfValue(preview, 4)).toEqual([20, 2]);
  });

  it('Small Wonders retriggers a 3 but not a 4', () => {
    expect(actOfValue(previewLineUp(aTurn([3, 3, 4, 4], 'smallWonders')), 3)).toEqual([18 + 6, 2]);
  });

  it('Small Wonders retriggers once more for each copy', () => {
    expect(actOfValue(previewLineUp(aTurn([1, 1, 4, 4], ['smallWonders', 2])), 1)).toEqual([18, 2]);
  });

  it('Grand Finale retriggers every scored die on the final turn', () => {
    const state = aTurn([3, 3, 4, 4], 'grandFinale');

    expect(actOfValue(previewLineUp(onTurn(state, 6)), 3)).toEqual([18 + 6, 2]);
    expect(actOfValue(previewLineUp(onTurn(state, 6)), 4)).toEqual([20 + 8, 2]);
    expect(actOfValue(previewLineUp(onTurn(state, 5)), 3)).toEqual([18, 2]);
  });

  it('Grand Finale retriggers once more for each copy', () => {
    expect(actOfValue(previewLineUp(onTurn(aTurn([3, 3, 4, 4], ['grandFinale', 2]), 6)), 3)).toEqual([18 + 12, 2]);
  });

  it('Grand Finale leaves the turn Another Hand adds after the sixth as not final', () => {
    const state = aTurn([3, 3, 1, 2], 'grandFinale');
    const seventh = { ...state, encounter: { ...state.encounter, turns: 7, turn: 7 } };

    expect(actOfValue(previewLineUp(seventh), 3)).toEqual([18, 2]);
  });
});

describe('an encounter-shaping Charm', () => {
  it('Rabbit’s Foot starts the encounter with one more reroll', () => {
    const plain = chosenAt(atTheFirstRound());
    const foot = chosenAt(atTheFirstRound('rabbitsFoot'));

    expect(foot.state.encounter.rerollsLeft).toBe(plain.state.encounter.rerollsLeft + 1);
    expect(eventsOfType(foot.events, 'encounterStarted')[0]?.rerolls).toBe(plain.state.encounter.rerollsLeft + 1);
    expect(foot.state.encounter.turns).toBe(plain.state.encounter.turns);
  });

  it('Rabbit’s Foot adds a reroll for each copy, and a Mirror copies it', () => {
    const base = chosenAt(atTheFirstRound()).state.encounter.rerollsLeft;

    expect(chosenAt(atTheFirstRound(['rabbitsFoot', 3])).state.encounter.rerollsLeft).toBe(base + 3);
    expect(chosenAt(atTheFirstRound('mirror', 'rabbitsFoot')).state.encounter.rerollsLeft).toBe(base + 2);
  });

  it('Rabbit’s Foot adds to the rerolls a Favour promised', () => {
    const base = chosenAt(atTheFirstRound()).state.encounter.rerollsLeft;
    const promised = { ...atTheFirstRound('rabbitsFoot'), nextEncounter: { rerolls: 2 } };

    expect(chosenAt(promised).state.encounter.rerollsLeft).toBe(base + 3);
  });

  it('Another Hand adds one regular turn to the encounter', () => {
    const plain = chosenAt(atTheFirstRound());
    const another = chosenAt(atTheFirstRound('anotherHand'));

    expect(another.state.encounter.turns).toBe(plain.state.encounter.turns + 1);
    expect(eventsOfType(another.events, 'encounterStarted')[0]?.turns).toBe(plain.state.encounter.turns + 1);
    expect(another.state.encounter.rerollsLeft).toBe(plain.state.encounter.rerollsLeft);
  });

  it('Another Hand adds a turn for each copy, and a Mirror copies it', () => {
    const turns = chosenAt(atTheFirstRound()).state.encounter.turns;

    expect(chosenAt(atTheFirstRound(['anotherHand', 2])).state.encounter.turns).toBe(turns + 2);
    expect(chosenAt(atTheFirstRound('mirror', 'anotherHand')).state.encounter.turns).toBe(turns + 2);
  });

  it('Another Hand lets the encounter go on after the sixth turn and lose after the seventh', () => {
    const start = chosenAt(atTheFirstRound('anotherHand')).state;
    const pool = anEncounter({ showing: [3, 3, 1, 2] }).pool;
    const sixth = { ...start, pool, encounter: { ...start.encounter, turn: 6, goal: 100_000, requests: [] } };

    const seventh = committed(sixth).state;
    expect(seventh.phase).toEqual({ kind: 'encounter' });
    expect(seventh.encounter.turn).toBe(7);

    expect(committed({ ...seventh, pool }).state.phase).toEqual({ kind: 'defeat', reason: 'goalMissed' });
  });

  it('an encounter without the Charm still ends after the sixth turn', () => {
    const start = chosenAt(atTheFirstRound()).state;
    const pool = anEncounter({ showing: [3, 3, 1, 2] }).pool;
    const sixth = { ...start, pool, encounter: { ...start.encounter, turn: 6, goal: 100_000, requests: [] } };

    expect(committed(sixth).state.phase).toEqual({ kind: 'defeat', reason: 'goalMissed' });
  });
});

describe('a Charm that pays when an encounter is won', () => {
  const billOf = (state: RunState) => {
    const cleared = aClearedEncounter(state);
    if (cleared.phase.kind !== 'cleared') throw new Error('The encounter is not cleared.');
    return cleared.phase.bill.lines.filter((line) => line.source === 'charm');
  };

  it('Tax Return pays 1 bouquet for each reroll left', () => {
    const state = { ...withRerollsLeft(anEncounter({ showing: [3, 3, 1, 2] }), 4), charms: held('taxReturn') };

    expect(billOf(state)).toEqual([{ source: 'charm', charm: 'taxReturn', bouquets: 4 }]);
    expect(billOf({ ...state, charms: held(['taxReturn', 2]) })).toEqual([{ source: 'charm', charm: 'taxReturn', bouquets: 8 }]);
  });

  it('Tax Return pays nothing with no reroll left', () => {
    const state = { ...withRerollsLeft(anEncounter({ showing: [3, 3, 1, 2] }), 0), charms: held('taxReturn') };

    expect(billOf(state)).toEqual([]);
  });

  describe('Repertoire', () => {
    const earlier = (state: RunState, ...lineUps: string[]): RunState => ({
      ...state,
      encounter: { ...state.encounter, lineUps },
    });
    const pairing = () => ({ ...anEncounter({ showing: [3, 3, 1, 2] }), charms: held('repertoire') });

    it('pays 1 bouquet for each distinct line-up scored in the encounter', () => {
      expect(billOf(earlier(pairing(), 'Two pair', 'Full house'))).toEqual([
        { source: 'charm', charm: 'repertoire', bouquets: 3 },
      ]);
    });

    it('counts the line-up that won the encounter', () => {
      expect(billOf(pairing())).toEqual([{ source: 'charm', charm: 'repertoire', bouquets: 1 }]);
    });

    it('counts a line-up once, however often it scored', () => {
      expect(billOf(earlier(pairing(), 'Pair'))).toEqual([{ source: 'charm', charm: 'repertoire', bouquets: 1 }]);
    });

    it('pays once more for each copy', () => {
      const state = { ...earlier(pairing(), 'Two pair'), charms: held(['repertoire', 2]) };

      expect(billOf(state)).toEqual([{ source: 'charm', charm: 'repertoire', bouquets: 4 }]);
    });

    it('remembers each committed line-up by its name, and starts each encounter with none', () => {
      const scored = committed({ ...aTurn([3, 3, 1, 2]), charms: held('repertoire') }).state;

      expect(scored.encounter.lineUps).toEqual(['Pair']);
      expect(chosenAt(atTheFirstRound('repertoire')).state.encounter.lineUps).toEqual([]);
    });
  });
});

describe('Cracked Die', () => {
  it('adds 2 Éclat', () => {
    expect(eclatOf(aTurn([3, 3, 1, 2], 'crackedDie'))).toBe(3);
    expect(eclatOf(aTurn([3, 3, 1, 2], ['crackedDie', 2]))).toBe(5);
  });

  // The stacks held after clearing an encounter with the state's Charms, from a run with this seed.
  const afterAnEncounter = (seed: number, ...charms: Held[]) =>
    aClearedEncounter({ ...anEncounter({ seed, showing: [3, 3, 1, 2] }), charms: held(...charms) });

  const seeds = Array.from({ length: 300 }, (_, index) => index + 1);

  it('breaks in about one encounter in five', () => {
    const broken = seeds.filter((seed) => afterAnEncounter(seed, 'crackedDie').charms.length === 0);

    expect(broken.length).toBeGreaterThan(30);
    expect(broken.length).toBeLessThan(90);
  });

  it('tells that it broke, with the slot and what is left of the stack', () => {
    const seed = seeds.find((candidate) => afterAnEncounter(candidate, 'loadedDie', 'crackedDie').charms.length === 1);
    if (seed === undefined) throw new Error('No seed breaks the Cracked Die.');
    const state = { ...anEncounter({ seed, showing: [3, 3, 1, 2], goal: 1, turn: 6 }), charms: held('loadedDie', 'crackedDie') };

    const events = applied(apply(state, commit)).events;

    expect(eventsOfType(events, 'charmBroke')).toEqual([
      { type: 'charmBroke', slot: 1, charm: 'crackedDie', lost: 1, copies: 0 },
    ]);
  });

  it('has each copy of a stack break on its own, so a stack can lose some copies and stay', () => {
    const stays = seeds.filter((seed) => {
      const stack = afterAnEncounter(seed, ['crackedDie', 5]).charms[0];
      return stack !== undefined && stack.copies > 0 && stack.copies < 5;
    });

    expect(stays.length).toBeGreaterThan(100);
  });

  it('leaves other Charms alone, in the order they were held', () => {
    for (const seed of seeds) {
      const ids = afterAnEncounter(seed, 'loadedDie', 'crackedDie', 'bis').charms.map((stack) => stack.id);
      expect(ids.filter((id) => id !== 'crackedDie')).toEqual(['loadedDie', 'bis']);
    }
  });

  it('does not break in an encounter that is not cleared', () => {
    for (const seed of seeds.slice(0, 50)) {
      const state = { ...anEncounter({ seed, showing: [3, 3, 1, 2], goal: 100_000 }), charms: held('crackedDie') };
      expect(committed(state).state.charms).toEqual(held('crackedDie'));
    }
  });
});

describe('Weighted Soul', () => {
  it('turns a die that rolled its lowest active face into its highest', () => {
    const state = { ...anEncounter({ showing: [3, 3, 4, 4], rolls: [1, 6, 3], goal: 100_000 }), charms: held('weightedSoul') };
    const [first] = state.pool;

    const rerolled = applied(apply(state, rerollDiceAt(state, 0, 1, 2)));

    expect(showingValues(rerolled.state)).toEqual([6, 6, 3, 4]);
    expect(eventsOfType(rerolled.events, 'dieTurned')).toEqual([
      { type: 'dieTurned', slot: 0, charm: 'weightedSoul', die: first?.id, from: 1, to: 6 },
    ]);
  });

  it('tells the roll as it landed before the turn', () => {
    const state = { ...anEncounter({ showing: [3, 3, 4, 4], rolls: [1], goal: 100_000 }), charms: held('weightedSoul') };

    const events = applied(apply(state, rerollDiceAt(state, 0))).events.map((event) => event.type);

    expect(events).toEqual(['rerollSpent', 'diceRolled', 'dieTurned']);
  });

  it('leaves a die that was not rerolled as it shows', () => {
    const state = { ...anEncounter({ showing: [1, 3, 4, 4], rolls: [2], goal: 100_000 }), charms: held('weightedSoul') };

    expect(showingValues(applied(apply(state, rerollDiceAt(state, 1))).state)).toEqual([1, 2, 4, 4]);
  });

  it('gives a die of any size its own highest active face', () => {
    const state = { ...anEncounter({ showing: [3, 3, 4, 4], rolls: [1], goal: 100_000 }), charms: held('weightedSoul') };
    const [six] = state.pool;
    if (six === undefined) throw new Error('The pool is empty.');
    const d4 = { ...six, faces: six.faces.map((face, index) => ({ ...face, active: index < 4 })), showing: 2 };
    const small = { ...state, pool: [d4, ...state.pool.slice(1)] };

    expect(showingValues(applied(apply(small, rerollDiceAt(small, 0))).state)[0]).toBe(4);
  });

  it('never leaves a D6 showing 1 when the encounter starts, or when the next turn starts', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const started = chosenAt({ ...startRun(seed).state, charms: held('weightedSoul') }).state;
      expect(showingValues(started)).not.toContain(1);

      const next = committed({ ...started, encounter: { ...started.encounter, goal: 100_000 } }).state;
      if (next.phase.kind === 'encounter') expect(showingValues(next)).not.toContain(1);
    }
  });

  it('does nothing without the Charm, and a Mirror lets it work', () => {
    const rolls = [1];
    const plain = anEncounter({ showing: [3, 3, 4, 4], rolls, goal: 100_000 });
    const mirrored = { ...plain, charms: held('mirror', 'weightedSoul') };

    expect(showingValues(applied(apply(plain, rerollDiceAt(plain, 0))).state)[0]).toBe(1);
    expect(showingValues(applied(apply(mirrored, rerollDiceAt(mirrored, 0))).state)[0]).toBe(6);
  });
});

describe('a Charm that waits for a rule not built yet', () => {
  it('is in the catalogue with its name, rarity, price and description, and says what it waits for', () => {
    expect(charmById('sleight')).toMatchObject({
      name: 'Sleight',
      rarity: 'uncommon',
      price: 6,
      description: 'The first Trick use each encounter does not raise Strain.',
    });
    expect(charmById('sleight').awaiting).toMatch(/Tricks/);
    expect(charmById('nestEgg').awaiting).toMatch(/shop/);
  });

  it('does nothing yet, so holding it changes no score', () => {
    const without = previewLineUp(aTurn([3, 3, 3, 1]));

    for (const id of ['sleight', 'improvisation', 'nestEgg']) {
      expect(previewLineUp(aTurn([3, 3, 3, 1], id)).score).toBe(without.score);
    }
  });
});

describe('a Charm that shelters', () => {
  const parasolsAfter = (state: RunState) => committed(state).state.parasols;
  const threeOfAKind = [3, 3, 3, 1];

  it('Soft Landing grants a Parasol for a Three of a kind, and none for a Pair', () => {
    expect(parasolsAfter(aTurn(threeOfAKind, 'softLanding'))).toBe(1);
    expect(parasolsAfter(aTurn([3, 3, 4, 1], 'softLanding'))).toBe(0);
  });

  it('Soft Landing grants a Parasol for each copy', () => {
    expect(parasolsAfter(aTurn(threeOfAKind, ['softLanding', 3]))).toBe(3);
  });

  it('Soft Landing grants its Parasol once per encounter, whatever the turn', () => {
    const first = committed(aTurn(threeOfAKind, 'softLanding')).state;
    const again = committed({ ...first, pool: aTurn(threeOfAKind).pool }).state;

    expect(first.parasols).toBe(1);
    expect(again.parasols).toBe(1);
  });

  it('Soft Landing starts again with the next encounter', () => {
    const cleared = aClearedEncounter({ ...aTurn(threeOfAKind, 'softLanding') });
    expect(cleared.encounter.charmsUsed).toEqual(['softLanding']);

    const next = enteringAnEncounter(applied(apply(cleared, { type: 'skipShop' })).state).state;
    expect(next.encounter.charmsUsed).toBeUndefined();
  });

  it('a Parasol it grants wards the same turn’s Snub', () => {
    const snub = aRequest('snub', [{ kind: 'kind', count: 5 }]);
    const state = { ...aRoll({ showing: threeOfAKind, goal: 100_000, requests: [snub] }), charms: held('softLanding') };

    const { state: next, events } = committed(state);

    expect(next.encounter.requests[0]?.result).toBe('warded');
    expect(next.parasols).toBe(0);
    expect(eventsOfType(events, 'charmTriggered')).toContainEqual({
      type: 'charmTriggered',
      slot: 0,
      charm: 'softLanding',
      effect: 'parasols',
      count: 1,
    });
  });

  it('Patient Hands grants a Parasol when no die was rerolled this turn', () => {
    expect(parasolsAfter(aTurn(threeOfAKind, 'patientHands'))).toBe(1);
  });

  it('Patient Hands grants nothing when a die was rerolled this turn', () => {
    const state = aTurn([3, 3, 4, 1], 'patientHands');
    const rerolled = applied(apply({ ...state, generator: withForcedValues(state.generator, [2]) }, rerollDiceAt(state, 3))).state;

    expect(parasolsAfter(rerolled)).toBe(0);
  });

  it('Mirror lets the Charm to its right shelter', () => {
    expect(parasolsAfter({ ...aTurn(threeOfAKind), charms: held('mirror', 'softLanding') })).toBe(1);
  });
});

describe('Aftercare', () => {
  const heckled = (...charms: Held[]) => {
    const heckle = aRequest('heckle', [{ kind: 'kind', count: 5 }]);
    const state = { ...aRoll({ showing: [3, 3, 4, 1], goal: 100_000, requests: [heckle, heckle] }), charms: held(...charms) };
    return committed(state).state;
  };

  it('grants 1 Parasol once the first Heckle of the encounter has decayed a die', () => {
    const pending = heckled('aftercare');
    expect(pending.parasols).toBe(0);

    const next = applied(apply(pending, { type: 'answer', choice: { kind: 'heckle', die: 1 } })).state;

    expect(next.parasols).toBe(1);
    expect(next.encounter.charmsUsed).toEqual(['aftercare']);
  });

  it('grants nothing for a second Heckle in the same encounter', () => {
    const first = applied(apply(heckled('aftercare'), { type: 'answer', choice: { kind: 'heckle', die: 1 } })).state;
    expect(first.parasols).toBe(1);

    // The second Heckle is warded by that Parasol, and Aftercare grants none for it.
    const second = committed({ ...first, pool: aRoll({ showing: [3, 3, 4, 1] }).pool }).state;

    expect(second.encounter.requests[1]?.result).toBe('warded');
    expect(second.parasols).toBe(0);
  });

  it('grants one Parasol however many copies', () => {
    const next = applied(apply(heckled(['aftercare', 3]), { type: 'answer', choice: { kind: 'heckle', die: 1 } })).state;

    expect(next.parasols).toBe(1);
  });

  it('grants nothing without the Charm', () => {
    const next = applied(apply(heckled(), { type: 'answer', choice: { kind: 'heckle', die: 1 } })).state;

    expect(next.parasols).toBe(0);
  });
});

describe('Rainy Day', () => {
  const heckled = (bouquets: number, ...charms: Held[]) => {
    const heckle = aRequest('heckle', [{ kind: 'kind', count: 5 }]);
    const state = { ...aRoll({ showing: [3, 3, 4, 1], goal: 100_000, requests: [heckle, heckle], bouquets }), charms: held(...charms) };
    return committed(state).state;
  };
  const ransom = { type: 'answer', choice: { kind: 'heckle', ransom: true } } as const;

  it('pays 5 bouquets instead of the Heckle’s decay', () => {
    const pending = heckled(9, 'rainyDay');
    const { state, events } = applied(apply(pending, ransom));

    expect(state.bouquets).toBe(4);
    expect(state.pool.map((die) => die.faces.filter((face) => face.active).length)).toEqual([6, 6, 6, 6]);
    expect(events).toContainEqual({ type: 'ransomPaid', charm: 'rainyDay', bouquets: 5 });
  });

  it('can be paid once per encounter only', () => {
    const first = applied(apply(heckled(20, 'rainyDay'), ransom)).state;
    const second = committed({ ...first, pool: aRoll({ showing: [3, 3, 4, 1] }).pool }).state;

    expect(apply(second, ransom)).toEqual({ kind: 'rejected', reason: 'noRansom' });
  });

  it('is refused without 5 bouquets, or without the Charm', () => {
    expect(apply(heckled(4, 'rainyDay'), ransom)).toEqual({ kind: 'rejected', reason: 'noRansom' });
    expect(apply(heckled(20), ransom)).toEqual({ kind: 'rejected', reason: 'noRansom' });
  });

  it('leaves the choice open when refused, so a die can still decay', () => {
    const pending = heckled(4, 'rainyDay');

    expect(apply(pending, ransom).kind).toBe('rejected');
    expect(applied(apply(pending, { type: 'answer', choice: { kind: 'heckle', die: 1 } })).state.pool[0]).not.toEqual(pending.pool[0]);
  });

  it('lets Aftercare grant its Parasol after the ransom too', () => {
    const state = applied(apply(heckled(9, 'rainyDay', 'aftercare'), ransom)).state;

    expect(state.parasols).toBe(1);
  });
});

describe('Snake Charmer', () => {
  it('makes every face showing 1 Wild, so that a 1 counts as the value the search needs', () => {
    // 1 4 4 1 plays Two pairs of 4s and 1s; with the 1s Wild they may count as 4s, a Four of a kind.
    const plain = previewLineUp(aTurn([1, 4, 4, 1]));
    const charmed = previewLineUp(aTurn([1, 4, 4, 1], 'snakeCharmer'));

    expect(plain.acts.map((act) => act.act)).toEqual(['pair', 'pair']);
    expect(charmed.acts.map((act) => act.act)).toEqual(['fourOfAKind']);
    expect(charmed.score).toBeGreaterThan(plain.score);
  });

  it('leaves a face showing anything else as it is', () => {
    expect(previewLineUp(aTurn([2, 4, 4, 5], 'snakeCharmer')).score).toBe(previewLineUp(aTurn([2, 4, 4, 5])).score);
  });

  it('adds nothing with copies, and a Mirror to its right copies it as a rule', () => {
    const one = previewLineUp(aTurn([1, 4, 4, 1], 'snakeCharmer'));

    expect(previewLineUp(aTurn([1, 4, 4, 1], ['snakeCharmer', 3])).score).toBe(one.score);
    expect(previewLineUp({ ...aTurn([1, 4, 4, 1]), charms: held('mirror', 'snakeCharmer') }).score).toBe(one.score);
  });
});

describe('a Bow with Coquette and Rave Review', () => {
  // A goal of 12 reached by a lone High die of 6 (12): Word of mouth is 144 ÷ 48 = 3, and turn 2 leaves 4 turns.
  const opened = (...charms: Held[]) =>
    committed({ ...anEncounter({ showing: [6, 1], goal: 12, turn: 2, requests: Array.from({ length: 6 }, () => aRequest('wish', [{ kind: 'kind', count: 2 }])) }), charms: held(...charms) }).state;
  const bowed = (...charms: Held[]) => applied(apply(opened(...charms), { type: 'bow' })).state;

  it('Coquette adds 1 bouquet for each turn left to the Bow’s pay', () => {
    expect(opened().phase).toMatchObject({ kind: 'bowChoice', pay: 8 });
    expect(opened('coquette').phase).toMatchObject({ kind: 'bowChoice', pay: 12 });
    expect(bowed('coquette').phase).toMatchObject({ kind: 'cleared', bill: { lines: [{ source: 'bounty' }, { source: 'bow', bouquets: 12 }] } });
  });

  it('Coquette adds its bouquet again for each copy', () => {
    expect(opened(['coquette', 3]).phase).toMatchObject({ pay: 20 });
  });

  it('Rave Review doubles Word of mouth, again for each copy', () => {
    expect(bowed().wordOfMouth).toBe(3);
    expect(bowed('raveReview').wordOfMouth).toBe(6);
    expect(bowed(['raveReview', 2]).wordOfMouth).toBe(12);
  });

  it('does nothing when the goal is reached on the last turn', () => {
    const state = { ...anEncounter({ showing: [6, 1], goal: 12, turn: 6 }), charms: held('coquette', 'raveReview') };
    const cleared = committed(state).state;

    expect(cleared.wordOfMouth).toBe(0);
  });
});

describe('a run’s tally', () => {
  it('starts with nothing skipped, used or bought', () => {
    expect(startRun(1).state.tally).toEqual({ roundsSkipped: 0, alterationsUsed: 0, levelsBought: 0 });
  });

  it('is kept when the encounter is entered', () => {
    const state = withTally(atTheFirstRound(), { roundsSkipped: 3 });

    expect(enteringAnEncounter(state).state.tally.roundsSkipped).toBe(3);
  });
});
