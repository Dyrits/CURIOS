import { describe, expect, it } from 'vitest';
import {
  apply,
  favourCatalogue,
  startRun,
  type Action,
  type FavourIdentifier,
  type GameEvent,
  type PendingChoice,
  type RunState,
} from '../../src/engine';
import { newDie } from '../../src/engine/dice';
import { aClearedEncounter, aRunAtRound, anEncounter, applied, enteringAnEncounter } from './fixture';

const skipRound = { type: 'skipRound' } as const;
const commit = { type: 'commit' } as const;

// The round choice of this run with the Favour its skip shows forced to `favour`.
function showing(state: RunState, favour: FavourIdentifier): RunState {
  if (state.phase.kind !== 'roundChoice') throw new Error(`Expected a round choice, found ${state.phase.kind}.`);
  return { ...state, phase: { ...state.phase, favour } };
}

function favourShown(state: RunState): FavourIdentifier | undefined {
  return state.phase.kind === 'roundChoice' ? state.phase.favour : undefined;
}

function choicesOf(state: RunState): readonly PendingChoice[] {
  if (state.phase.kind !== 'pending') throw new Error(`Expected pending choices, found ${state.phase.kind}.`);
  return state.phase.choices;
}

// Skips the round, which must apply.
const skip = (state: RunState) => applied(apply(state, skipRound));

// Skips the round showing this Favour, then answers whatever the Favour asks in the simple way.
function skipFor(state: RunState, favour: FavourIdentifier): RunState {
  return settle(skip(showing(state, favour)).state);
}

// Answers pending choices until none is left: the first offered Alteration or act, no die upgrade, no full-pool discard.
function settle(state: RunState): RunState {
  let next = state;
  while (next.phase.kind === 'pending') {
    const choice = choicesOf(next)[0];
    let answer: Action;
    if (choice?.type === 'alteration') {
      const take = choice.options[0] ?? '';
      answer = { type: 'answer', choice: { kind: 'alteration', take, replace: 0 } };
    } else if (choice?.type === 'actLevel') {
      answer = { type: 'answer', choice: { kind: 'actLevel', act: choice.options[0] ?? 'highDie' } };
    } else if (choice?.type === 'dieUpgrade') {
      answer = { type: 'answer', choice: { kind: 'dieUpgrade', decline: true } };
    } else {
      answer = { type: 'answer', choice: { kind: 'fullPool', decline: true } };
    }
    next = applied(apply(next, answer)).state;
  }
  return next;
}

// Clears the Jury round of the run, whichever it is, and leaves its shop.
function throughTheJury(state: RunState): RunState {
  return applied(apply(aClearedEncounter(enteringAnEncounter(state).state), { type: 'skipShop' })).state;
}

// The Favours shown by a cycle's five regular rounds, from its first round, skipping each and settling its choices.
function favoursOfTheCycle(start: RunState): { favours: FavourIdentifier[]; end: RunState } {
  const favours: FavourIdentifier[] = [];
  let state = start;
  for (let round = 0; round < 5; round++) {
    const favour = favourShown(state);
    if (favour === undefined) throw new Error(`Round ${state.round} shows no Favour.`);
    favours.push(favour);
    state = settle(skip(state).state);
  }
  return { favours, end: state };
}

const events = (state: RunState, action: Action): readonly GameEvent[] => applied(apply(state, action)).events;

describe('skipping a regular round', () => {
  it('shows each regular round a Favour, and the Jury round and the Academy none', () => {
    for (let round = 1; round <= 18; round++) {
      const state = aRunAtRound(round);
      const regular = round % 6 !== 0;

      expect(favourShown(state) !== undefined, `round ${round}`).toBe(regular);
    }
  });

  it('cannot skip the Jury round or the Academy', () => {
    for (const round of [6, 12, 18]) {
      expect(apply(aRunAtRound(round), skipRound)).toEqual({ kind: 'rejected', reason: 'unskippableRound' });
    }
  });

  it('goes to the next round without playing an encounter, and pays no bouquets', () => {
    const before = showing(startRun(1).state, 'rerolls');

    const { state, events } = skip(before);

    expect(state.round).toBe(2);
    expect(state.phase.kind).toBe('roundChoice');
    expect(state.bouquets).toBe(before.bouquets);
    expect(state.encounter).toEqual(before.encounter);
    expect(events[0]).toEqual({ type: 'roundSkipped', round: 1, favour: 'rerolls' });
    expect(events.at(-1)).toMatchObject({ type: 'roundOffered', round: 2 });
  });

  it('goes to the Jury round when the cycle’s fifth regular round is skipped', () => {
    const state = skipFor(showing(aRunAtRound(5), 'rerolls'), 'rerolls');

    expect(state.round).toBe(6);
    expect(favourShown(state)).toBeUndefined();
  });

  it('pays no bouquets whichever Favour is taken', () => {
    for (const favour of Object.keys(favourCatalogue) as FavourIdentifier[]) {
      const before = aRunAtRound(2);

      const after = skipFor(before, favour);

      expect(after.bouquets, favour).toBe(before.bouquets);
    }
  });

  it('is refused outside a round choice', () => {
    const encounter = anEncounter();
    const cleared = aClearedEncounter(encounter);
    const pending = { ...encounter, phase: { kind: 'pending', choices: [{ type: 'fullPool', reward: { kind: 'newDie', size: 6 } }] } } as const;

    expect(apply(encounter, skipRound)).toEqual({ kind: 'rejected', reason: 'outOfPhase' });
    expect(apply(cleared, skipRound)).toEqual({ kind: 'rejected', reason: 'outOfPhase' });
    expect(apply(pending, skipRound)).toEqual({ kind: 'rejected', reason: 'choicePending' });
  });
});

describe('the Favour catalogue', () => {
  it('holds V11’s ten Favours, each with a name and a description', () => {
    expect(Object.values(favourCatalogue).map(({ name }) => name)).toEqual([
      'A gift from the wings',
      'A word from a critic',
      'A patient crowd',
      'A stagehand joins',
      'The luthier',
      'Friends in the stalls',
      'A patron’s credit',
      'The props master',
      'A word with the Jury',
      'An encore of favour',
    ]);
    for (const favour of Object.values(favourCatalogue)) expect(favour.description).not.toBe('');
  });
});

describe('drawing Favours', () => {
  it('draws the same Favours from the same seed', () => {
    const shown = (seed: number) => favoursOfTheCycle(startRun(seed).state).favours;

    expect(shown(7)).toEqual(shown(7));
    expect(new Set(Array.from({ length: 12 }, (_, seed) => shown(seed).join())).size).toBeGreaterThan(1);
  });

  it('draws no Favour twice within a cycle, but may repeat one in the next cycle', () => {
    let repeatedAcrossCycles = false;
    for (let seed = 0; seed < 30; seed++) {
      const first = favoursOfTheCycle(startRun(seed).state);
      const second = favoursOfTheCycle(throughTheJury(first.end));

      expect(new Set(first.favours).size, `seed ${seed}, cycle 1`).toBe(5);
      expect(new Set(second.favours).size, `seed ${seed}, cycle 2`).toBe(5);
      if (second.favours.some((favour) => first.favours.includes(favour))) repeatedAcrossCycles = true;
    }
    expect(repeatedAcrossCycles).toBe(true);
  });

  it('never offers the Jury redraw in the last cycle, whose Jury is the Academy', () => {
    const withRedraw = (cycle: number) =>
      Array.from({ length: 30 }, (_, seed) => {
        let state = startRun(seed).state;
        for (let played = 1; played < cycle; played++) state = throughTheJury(favoursOfTheCycle(state).end);
        return favoursOfTheCycle(state).favours.includes('juryRedraw');
      }).some(Boolean);

    expect(withRedraw(1)).toBe(true);
    expect(withRedraw(3)).toBe(false);
  });
});

describe('stacking Favours', () => {
  it('adds the rerolls of consecutive skips to the next encounter, and no more to the one after', () => {
    let state = startRun(1).state;
    state = skipFor(state, 'rerolls');
    state = skipFor(state, 'rerolls');
    const { rerolls } = state.tuning;
    expect(state.round).toBe(3);

    const played = enteringAnEncounter(state).state;
    expect(played.encounter.rerollsLeft).toBe(rerolls + 4);

    const next = applied(apply(aClearedEncounter(played), { type: 'skipShop' })).state;
    expect(enteringAnEncounter(next).state.encounter.rerollsLeft).toBe(rerolls);
  });

  it('adds the dice of consecutive skips', () => {
    let state = startRun(1).state;
    state = skipFor(state, 'newDie');
    state = skipFor(state, 'newDie');

    expect(state.pool).toHaveLength(6);
    expect(new Set(state.pool.map((die) => die.id)).size).toBe(6);
  });

  it('holds free shop perks for the next shop, one free Charm per skip', () => {
    let state = startRun(1).state;
    state = skipFor(state, 'freeCharm');
    state = skipFor(state, 'freeCharm');
    state = skipFor(state, 'freeRefresh');

    expect(state.shopPerks).toEqual({ freeCharms: 2, freeRefresh: true });
  });

  it('doubles the next Favour after An encore of favour, and only that one', () => {
    let state = startRun(1).state;
    const encore = skip(showing(state, 'encore'));
    expect(encore.events).toContainEqual({ type: 'favourGranted', favour: 'encore' });
    state = encore.state;
    expect(state.pool).toHaveLength(4);

    state = skipFor(state, 'newDie');
    expect(state.pool).toHaveLength(6);

    state = skipFor(state, 'newDie');
    expect(state.pool).toHaveLength(7);
  });

  it('keeps the doubling through a played round until the next skip', () => {
    let state = skipFor(startRun(1).state, 'encore');
    state = applied(apply(aClearedEncounter(enteringAnEncounter(state).state), { type: 'skipShop' })).state;

    state = skipFor(state, 'rerolls');

    expect(state.nextEncounter.rerolls).toBe(4);
  });

  it('does not stack the doubling itself', () => {
    let state = skipFor(startRun(1).state, 'encore');
    state = skipFor(state, 'encore');
    state = skipFor(state, 'rerolls');

    expect(state.nextEncounter.rerolls).toBe(4);
    expect(skipFor(state, 'rerolls').nextEncounter.rerolls).toBe(6);
  });
});

describe('a Favour that needs a choice', () => {
  it('opens an Alteration from 2 at once, before the next round can be played', () => {
    const { state } = skip(showing(startRun(1).state, 'alteration'));

    const [choice, ...others] = choicesOf(state);
    expect(others).toEqual([]);
    if (choice?.type !== 'alteration') throw new Error('Expected an Alteration choice.');
    expect(choice.options).toHaveLength(2);
    expect(new Set(choice.options).size).toBe(2);
    expect(choice.options).not.toContain('claque');
    expect(apply(state, { type: 'chooseEncounter', index: 0 })).toEqual({ kind: 'rejected', reason: 'choicePending' });
  });

  it('puts the chosen Alteration in an empty Sleeve, then shows the next round', () => {
    const { state } = skip(showing(startRun(1).state, 'alteration'));
    const [choice] = choicesOf(state);
    if (choice?.type !== 'alteration') throw new Error('Expected an Alteration choice.');
    const take = choice.options[1] ?? '';

    const answered = applied(apply(state, { type: 'answer', choice: { kind: 'alteration', take } }));

    expect(answered.state.sleeves).toEqual([take, null]);
    expect(answered.events).toContainEqual({ type: 'alterationTaken', alteration: take, sleeve: 0 });
    expect(answered.state.phase.kind).toBe('roundChoice');
    expect(answered.state.round).toBe(2);
    expect(favourShown(answered.state)).toBeDefined();
  });

  it('lets the player replace a Sleeve when both are full, or let the Alteration go', () => {
    const full = { ...startRun(1).state, sleeves: ['emboss', 'file'] } as const;
    const { state } = skip(showing(full, 'alteration'));
    const [choice] = choicesOf(state);
    if (choice?.type !== 'alteration') throw new Error('Expected an Alteration choice.');
    const take = choice.options[0] ?? '';

    expect(apply(state, { type: 'answer', choice: { kind: 'alteration', take } })).toEqual({ kind: 'rejected', reason: 'sleevesFull' });
    expect(applied(apply(state, { type: 'answer', choice: { kind: 'alteration', take, replace: 1 } })).state.sleeves).toEqual(['emboss', take]);
    const declined = applied(apply(state, { type: 'answer', choice: { kind: 'alteration', decline: true } })).state;
    expect(declined.sleeves).toEqual(['emboss', 'file']);
    expect(declined.phase.kind).toBe('roundChoice');
  });

  it('refuses an Alteration that was not offered', () => {
    const { state } = skip(showing(startRun(1).state, 'alteration'));

    expect(apply(state, { type: 'answer', choice: { kind: 'alteration', take: 'claque' } })).toEqual({ kind: 'rejected', reason: 'wrongAnswer' });
  });

  it('offers the Claque alone for Friends in the stalls', () => {
    const { state } = skip(showing(startRun(1).state, 'claque'));

    expect(choicesOf(state)).toEqual([{ type: 'alteration', options: ['claque'] }]);
    expect(applied(apply(state, { type: 'answer', choice: { kind: 'alteration', take: 'claque' } })).state.sleeves).toEqual(['claque', null]);
  });

  it('opens an act level from 3 at once, and raises the chosen act', () => {
    const { state } = skip(showing(startRun(1).state, 'actLevel'));

    const [choice] = choicesOf(state);
    if (choice?.type !== 'actLevel') throw new Error('Expected an act level choice.');
    expect(new Set(choice.options).size).toBe(3);
    const act = choice.options[2] ?? 'highDie';

    const answered = applied(apply(state, { type: 'answer', choice: { kind: 'actLevel', act } }));

    expect(answered.state.actLevels[act]).toBe(2);
    expect(answered.events).toContainEqual({ type: 'actLeveled', act, level: 2 });
    expect(answered.state.phase.kind).toBe('roundChoice');
  });

  it('refuses an act that was not offered', () => {
    const { state } = skip(showing(startRun(1).state, 'actLevel'));
    const [choice] = choicesOf(state);
    if (choice?.type !== 'actLevel') throw new Error('Expected an act level choice.');
    const act = Object.keys(state.tuning.acts).find((kind) => !choice.options.includes(kind as never)) as never;

    expect(apply(state, { type: 'answer', choice: { kind: 'actLevel', act } })).toEqual({ kind: 'rejected', reason: 'wrongAnswer' });
  });

  it('raises an act that already has a level by one more', () => {
    const start = startRun(1).state;
    const levelled = { ...start, actLevels: Object.fromEntries(Object.keys(start.tuning.acts).map((act) => [act, 3])) };
    const { state } = skip(showing(levelled, 'actLevel'));
    const [choice] = choicesOf(state);
    if (choice?.type !== 'actLevel') throw new Error('Expected an act level choice.');
    const act = choice.options[0] ?? 'highDie';

    expect(applied(apply(state, { type: 'answer', choice: { kind: 'actLevel', act } })).state.actLevels[act]).toBe(4);
  });

  it('opens a die upgrade for The luthier, upgrading the chosen die', () => {
    const { state } = skip(showing(startRun(1).state, 'dieUpgrade'));
    expect(choicesOf(state)).toEqual([{ type: 'dieUpgrade' }]);
    const die = state.pool[2];
    if (die === undefined) throw new Error('The pool has no third die.');

    const answered = applied(apply(state, { type: 'answer', choice: { kind: 'dieUpgrade', die: die.id } }));

    expect(answered.events).toContainEqual({ type: 'dieUpgraded', die: die.id, from: 6, to: 8 });
    expect(answered.state.phase.kind).toBe('roundChoice');
  });

  it('opens no die upgrade when every die is a D12, and lets a doubled upgrade go when the pool has no room for the second', () => {
    const start = startRun(1).state;
    const giants = { ...start, pool: [newDie(1, 12), newDie(2, 12)] };

    expect(skip(showing(giants, 'dieUpgrade')).state.phase.kind).toBe('roundChoice');

    const oneStep = { ...start, pool: [newDie(1, 10)] };
    const encore = skipFor(showing(oneStep, 'encore'), 'encore');
    const doubled = skip(showing(encore, 'dieUpgrade')).state;
    expect(choicesOf(doubled)).toHaveLength(2);
    const upgraded = applied(apply(doubled, { type: 'answer', choice: { kind: 'dieUpgrade', die: 1 } })).state;
    expect(apply(upgraded, { type: 'answer', choice: { kind: 'dieUpgrade', die: 1 } })).toEqual({ kind: 'rejected', reason: 'dieAtLargestSize' });
    expect(applied(apply(upgraded, { type: 'answer', choice: { kind: 'dieUpgrade', decline: true } })).state.phase.kind).toBe('roundChoice');
  });

  it('opens both choices of a doubled Favour, one after the other', () => {
    const start = skipFor(startRun(1).state, 'encore');

    const { state } = skip(showing(start, 'alteration'));

    expect(choicesOf(state).map((choice) => choice.type)).toEqual(['alteration', 'alteration']);
    const [first] = choicesOf(state);
    if (first?.type !== 'alteration') throw new Error('Expected an Alteration choice.');
    const once = applied(apply(state, { type: 'answer', choice: { kind: 'alteration', take: first.options[0] ?? '' } })).state;
    expect(once.phase.kind).toBe('pending');
    expect(settle(once).phase.kind).toBe('roundChoice');
  });
});

describe('the Favours that add dice', () => {
  it('has "A stagehand joins" add a D6 to the pool', () => {
    const { state, events } = skip(showing(startRun(1).state, 'newDie'));

    expect(state.pool).toHaveLength(5);
    expect(events).toContainEqual({ type: 'dieGained', die: 5, size: 6 });
  });

  it('asks which die to discard for it when the pool is full, and lets the player decline', () => {
    const full = { ...startRun(1).state, pool: [1, 2, 3, 4, 5, 6, 7, 8].map((id) => newDie(id, 6)), nextDieIdentifier: 9 };

    const { state } = skip(showing(full, 'newDie'));

    expect(choicesOf(state)).toEqual([{ type: 'fullPool', reward: { kind: 'newDie', size: 6 } }]);
    const replaced = applied(apply(state, { type: 'answer', choice: { kind: 'fullPool', discard: 3 } })).state;
    expect(replaced.pool.map((die) => die.id)).toEqual([1, 2, 4, 5, 6, 7, 8, 9]);
    expect(replaced.phase.kind).toBe('roundChoice');
    expect(settle(state).pool).toHaveLength(8);
  });

  it('asks for the second die of a doubled stagehand when only one place is left', () => {
    const seven = { ...startRun(1).state, pool: [1, 2, 3, 4, 5, 6, 7].map((id) => newDie(id, 6)), nextDieIdentifier: 8 };
    const doubled = skipFor(showing(seven, 'encore'), 'encore');

    const { state } = skip(showing(doubled, 'newDie'));

    expect(state.pool).toHaveLength(8);
    expect(choicesOf(state)).toEqual([{ type: 'fullPool', reward: { kind: 'newDie', size: 6 } }]);
  });
});

describe('the Favours that wait for later systems', () => {
  it('records a redrawn Jury for the cycle that has one, and none for the Academy', () => {
    const cycleOne = skip(showing(startRun(1).state, 'juryRedraw'));
    expect(cycleOne.events).toContainEqual(expect.objectContaining({ type: 'juryRedrawn', round: 6 }));

    const cycleThree = skip(showing(aRunAtRound(13), 'juryRedraw'));
    expect(cycleThree.events.some((event) => event.type === 'juryRedrawn')).toBe(false);
  });
});

describe('what a skip leaves alone', () => {
  it('keeps the last encounter’s state, so what an encounter carries forward survives', () => {
    const cleared = applied(apply(aClearedEncounter(enteringAnEncounter(startRun(1).state).state), { type: 'skipShop' })).state;

    const after = skipFor(cleared, 'rerolls');

    expect(after.encounter).toEqual(cleared.encounter);
    expect(after.pool).toEqual(cleared.pool);
    expect(after.charms).toEqual(cleared.charms);
  });

  it('gives the next round its own Favour to skip', () => {
    const after = skipFor(startRun(3).state, 'rerolls');

    expect(favourShown(after)).toBeDefined();
    expect(events(after, skipRound)[0]).toMatchObject({ type: 'roundSkipped', round: 2 });
  });

  it('cannot commit or play an encounter it skipped', () => {
    const after = skip(showing(startRun(1).state, 'rerolls')).state;

    expect(apply(after, commit)).toEqual({ kind: 'rejected', reason: 'outOfPhase' });
  });
});
