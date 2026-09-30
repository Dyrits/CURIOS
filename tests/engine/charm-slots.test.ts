import { describe, expect, it } from 'vitest';
import { apply, type CharmStack, type RunState } from '../../src/engine';
import { gainCharm } from '../../src/engine/charms';
import { aClearedEncounter, anEncounter, applied } from './fixture';

const stacks = (...charms: readonly (string | readonly [string, number])[]): CharmStack[] =>
  charms.map((charm) => (typeof charm === 'string' ? { id: charm, copies: 1 } : { id: charm[0], copies: charm[1] }));

const withCharms = (state: RunState, ...charms: readonly (string | readonly [string, number])[]): RunState => ({
  ...state,
  charms: stacks(...charms),
});

// Six different Charms, filling every slot.
const SIX = ['loadedDie', 'twinFlame', 'snakeEyes', 'bis', 'pipCounter', 'quintessence'] as const;

describe('gaining a Charm', () => {
  it('takes the first free slot', () => {
    const state = withCharms(anEncounter(), 'loadedDie');

    const gained = gainCharm(state, 'twinFlame');

    expect(gained.state.charms).toEqual(stacks('loadedDie', 'twinFlame'));
    expect(gained.events).toEqual([{ type: 'charmGained', charm: 'twinFlame', slot: 1, copies: 1 }]);
  });

  it('adds a copy to the stack already held, without taking a slot', () => {
    const state = withCharms(anEncounter(), 'loadedDie', ['twinFlame', 2]);

    const gained = gainCharm(state, 'twinFlame');

    expect(gained.state.charms).toEqual(stacks('loadedDie', ['twinFlame', 3]));
    expect(gained.events).toEqual([{ type: 'charmGained', charm: 'twinFlame', slot: 1, copies: 3 }]);
  });

  it('stacks a copy even with every slot full', () => {
    const state = withCharms(anEncounter(), ...SIX);

    const gained = gainCharm(state, 'bis');

    expect(gained.state.phase.kind).toBe('encounter');
    expect(gained.state.charms.map((stack) => stack.copies)).toEqual([1, 1, 1, 2, 1, 1]);
  });

  it('opens a choice when every slot is full and the Charm is new', () => {
    const state = withCharms(anEncounter(), ...SIX);

    const gained = gainCharm(state, 'piggyBank');

    expect(gained.state.charms).toEqual(state.charms);
    expect(gained.state.phase).toEqual({ kind: 'pending', choices: [{ type: 'charmSlot', charm: 'piggyBank' }] });
    expect(gained.events).toEqual([]);
  });

  it('holds at most the number of slots the tuning allows', () => {
    const state = withCharms(anEncounter(), 'loadedDie');
    const tight = { ...state, tuning: { ...state.tuning, charmSlots: 1 } };

    expect(gainCharm(tight, 'twinFlame').state.phase.kind).toBe('pending');
  });
});

describe('a Charm gained with every slot full', () => {
  const full = (): RunState => {
    const state = withCharms(anEncounter({ showing: [1, 2, 3, 4] }), ['loadedDie', 3], ...SIX.slice(1));
    return gainCharm(state, 'piggyBank').state;
  };

  it('replaces the chosen stack, discarding all its copies, in the same slot', () => {
    const { state, events } = applied(
      apply(full(), { type: 'answer', choice: { kind: 'charmSlot', replace: 0 } }),
    );

    expect(state.charms).toEqual(stacks('piggyBank', ...SIX.slice(1)));
    expect(events.slice(0, 1)).toEqual([
      { type: 'charmReplaced', slot: 0, charm: 'piggyBank', discarded: 'loadedDie', discardedCopies: 3 },
    ]);
  });

  it('can be let go, keeping every stack', () => {
    const before = full();

    const { state, events } = applied(apply(before, { type: 'answer', choice: { kind: 'charmSlot', decline: true } }));

    expect(state.charms).toEqual(before.charms);
    expect(events.slice(0, 1)).toEqual([{ type: 'charmLetGo', charm: 'piggyBank' }]);
  });

  it('leaves only its answers legal', () => {
    expect(apply(full(), { type: 'commit' })).toEqual({ kind: 'rejected', reason: 'choicePending' });
  });

  it('refuses an answer of another kind or for a slot that does not exist', () => {
    expect(apply(full(), { type: 'answer', choice: { kind: 'fullPool', decline: true } })).toEqual({
      kind: 'rejected',
      reason: 'wrongAnswer',
    });
    expect(apply(full(), { type: 'answer', choice: { kind: 'charmSlot', replace: 6 } })).toEqual({
      kind: 'rejected',
      reason: 'noSuchCharm',
    });
  });
});

describe('a Charm at the end of the encounter', () => {
  it('pays its bouquets as a line of the bill, once per copy, after the bounty', () => {
    const state = withCharms(anEncounter({ showing: [1, 2, 3, 6] }), ['piggyBank', 2]);

    const cleared = aClearedEncounter(state);

    expect(cleared.phase).toMatchObject({
      kind: 'cleared',
      bill: {
        lines: [
          { source: 'bounty', bouquets: state.encounter.bounty },
          { source: 'charm', charm: 'piggyBank', bouquets: 6 },
        ],
        total: state.encounter.bounty + 6,
      },
    });
    expect(cleared.bouquets).toBe(state.bouquets + state.encounter.bounty + 6);
  });

  it('tells the trigger with its count, then the bouquets it paid', () => {
    const state = withCharms(anEncounter({ showing: [1, 2, 3, 6], goal: 1, turn: 6 }), 'piggyBank');

    const { events } = applied(apply(state, { type: 'commit' }));

    const won = events.findIndex((event) => event.type === 'encounterWon');
    expect(events.slice(won)).toContainEqual({
      type: 'charmTriggered',
      slot: 0,
      charm: 'piggyBank',
      effect: 'bouquets',
      count: 3,
    });
    expect(events).toContainEqual({ type: 'bouquetsGained', source: 'charm', charm: 'piggyBank', bouquets: 3 });
  });

  it('pays twice when a Mirror copies it', () => {
    const state = withCharms(anEncounter({ showing: [1, 2, 3, 6] }), 'mirror', 'piggyBank');

    const cleared = aClearedEncounter(state);

    expect(cleared.phase).toMatchObject({ kind: 'cleared', bill: { total: state.encounter.bounty + 6 } });
  });

  it('pays nothing without such a Charm', () => {
    const state = withCharms(anEncounter({ showing: [1, 2, 3, 6] }), 'loadedDie');

    expect(aClearedEncounter(state).phase).toMatchObject({
      bill: { lines: [{ source: 'bounty', bouquets: state.encounter.bounty }] },
    });
  });
});
