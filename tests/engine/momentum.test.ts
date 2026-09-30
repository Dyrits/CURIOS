import { describe, expect, it } from 'vitest';
import { apply, type Action, type Curio, type GameEvent, type RunState } from '../../src/engine';
import { newDie } from '../../src/engine/dice';
import { anEncounter, applied, showingValues } from './fixture';

const commit = { type: 'commit' } as const;
const upgradeDie = (die: number): Action => ({ type: 'answer', choice: { kind: 'momentum', upgrade: die } });
const reviveDie: Action = { type: 'answer', choice: { kind: 'momentum', revive: true } };
const typesOf = (events: readonly GameEvent[]) => events.map((event) => event.type);
const sizeOf = (state: RunState, id: number) =>
  state.pool.find((die) => die.id === id)?.faces.filter((face) => face.active).length;
const shows = (die: Curio, value: number): Curio => ({
  ...die,
  showing: die.faces.findIndex((face) => face.value === value),
});
// Four D12s showing 3 3 4 4, which score as two pairs and cannot be upgraded.
const fourD12s = () => [1, 2, 3, 4].map((id) => shows(newDie(id, 12), id < 3 ? 3 : 4));

describe('Momentum', () => {
  it('opens when every die scores in the line-up', () => {
    const state = anEncounter({ showing: [3, 3, 4, 4], goal: 100_000 });

    const next = applied(apply(state, commit));

    expect(next.state.phase).toEqual({
      kind: 'pending',
      choices: [{ type: 'momentum', canUpgrade: true, canRevive: false }],
    });
    expect(typesOf(next.events)).toContain('momentumTriggered');
  });

  it('counts a High die as scoring', () => {
    const state = anEncounter({ showing: [3, 3, 6], goal: 100_000 });

    expect(applied(apply(state, commit)).state.phase.kind).toBe('pending');
  });

  it('does not open when a die is left out of the line-up', () => {
    const state = anEncounter({ showing: [3, 3, 6, 2], goal: 100_000 });

    const next = applied(apply(state, commit));

    expect(next.state.phase).toEqual({ kind: 'encounter' });
    expect(typesOf(next.events)).not.toContain('momentumTriggered');
  });

  it('scores the turn first, and holds the next turn back until it is answered', () => {
    const state = anEncounter({ showing: [3, 3, 4, 4], rolls: [1, 2, 3, 4], goal: 100_000 });

    const next = applied(apply(state, commit));

    expect(next.state.encounter).toMatchObject({ score: 152, turn: 1 });
    expect(showingValues(next.state)).toEqual([3, 3, 4, 4]);
    expect(typesOf(next.events)).toEqual([
      'actScored',
      'actScored',
      'leadActFound',
      'ensembleCounted',
      'eclatCounted',
      'turnScored',
      'momentumTriggered',
    ]);
  });

  it('offers a revival when a die was removed, and no upgrade when every die is a D12', () => {
    const state = anEncounter({ dice: fourD12s(), removed: [newDie(9, 4)], goal: 100_000 });

    expect(applied(apply(state, commit)).state.phase).toEqual({
      kind: 'pending',
      choices: [{ type: 'momentum', canUpgrade: false, canRevive: true }],
    });
  });

  it('pays 4 bouquets instead when there is nothing to upgrade or revive', () => {
    const state = anEncounter({ dice: fourD12s(), bouquets: 10, rolls: [1, 2, 3, 4], goal: 100_000 });

    const next = applied(apply(state, commit));

    expect(next.state.bouquets).toBe(14);
    expect(next.state.phase).toEqual({ kind: 'encounter' });
    expect(next.state.encounter.turn).toBe(2);
    expect(next.events).toContainEqual({ type: 'bouquetsGained', source: 'momentum', bouquets: 4 });
  });

  it('opens once per turn, and again on a later turn', () => {
    const state = anEncounter({ showing: [3, 3, 4, 4], rolls: [5, 5, 6, 6], goal: 100_000 });

    const answered = applied(apply(applied(apply(state, commit)).state, upgradeDie(1)));
    const later = applied(apply(answered.state, commit));

    expect(answered.state.phase).toEqual({ kind: 'encounter' });
    expect(later.state.phase.kind).toBe('pending');
  });
});

describe('answering Momentum', () => {
  const pending = (fixture: Parameters<typeof anEncounter>[0] = {}) =>
    applied(apply(anEncounter({ showing: [3, 3, 4, 4], rolls: [1, 2, 3, 4], goal: 100_000, ...fixture }), commit))
      .state;

  it('upgrades the chosen die one size, then starts the next turn', () => {
    const next = applied(apply(pending(), upgradeDie(2)));

    expect(sizeOf(next.state, 2)).toBe(8);
    expect(sizeOf(next.state, 1)).toBe(6);
    expect(next.state.phase).toEqual({ kind: 'encounter' });
    expect(next.state.encounter.turn).toBe(2);
    expect(typesOf(next.events)).toEqual(['dieUpgraded', 'turnStarted', 'diceRolled']);
  });

  it('revives a removed die into the pool as a bare D4', () => {
    const removed = { ...newDie(9, 8), traits: ['eager' as const] };
    const state = pending({ removed: [removed] });

    const next = applied(apply(state, reviveDie));

    const revived = next.state.pool.find((die) => die.id === 9);
    expect(revived?.faces.map((face) => face.value)).toEqual([1, 2, 3, 4]);
    expect(revived?.traits).toEqual([]);
    expect(next.state.removed).toEqual([]);
    expect(next.state.pool).toHaveLength(5);
    expect(next.events).toContainEqual({ type: 'dieRevived', die: 9 });
  });

  it('lets the encounter be won once the choice is answered', () => {
    const state = anEncounter({ showing: [3, 3, 4, 4], goal: 150, turn: 6 });
    const opened = applied(apply(state, commit));
    expect(opened.state.phase.kind).toBe('pending');

    const next = applied(apply(opened.state, upgradeDie(1)));

    expect(next.state.phase.kind).toBe('cleared');
    expect(next.events).toContainEqual({ type: 'encounterWon', score: 152, goal: 150 });
  });

  it('lets the encounter be lost once the choice is answered on the last turn', () => {
    const state = anEncounter({ showing: [3, 3, 4, 4], goal: 100_000, turn: 6 });
    const opened = applied(apply(state, commit));

    const next = applied(apply(opened.state, upgradeDie(1)));

    expect(next.state.phase).toEqual({ kind: 'defeat', reason: 'goalMissed' });
  });

  it('refuses an upgrade of a D12, a die outside the pool, or a revival with none removed', () => {
    const dice = [shows(newDie(1, 12), 3), shows(newDie(2, 6), 3), shows(newDie(3, 6), 4), shows(newDie(4, 6), 4)];
    const opened = applied(apply(anEncounter({ dice, goal: 100_000 }), commit)).state;

    expect(apply(opened, upgradeDie(1))).toEqual({ kind: 'rejected', reason: 'dieAtLargestSize' });
    expect(apply(opened, upgradeDie(99))).toEqual({ kind: 'rejected', reason: 'dieNotInPool' });
    expect(apply(opened, reviveDie)).toEqual({ kind: 'rejected', reason: 'nothingToRevive' });
  });
});

describe('a pending choice', () => {
  const opened = () => applied(apply(anEncounter({ showing: [3, 3, 4, 4], goal: 100_000 }), commit)).state;

  it('leaves its answers as the only legal actions', () => {
    const state = opened();

    expect(apply(state, commit)).toEqual({ kind: 'rejected', reason: 'choicePending' });
    expect(apply(state, { type: 'reroll', dice: [1] })).toEqual({ kind: 'rejected', reason: 'choicePending' });
  });

  it('refuses the answer to another choice', () => {
    const state = opened();

    expect(apply(state, { type: 'answer', choice: { kind: 'fullPool', decline: true } })).toEqual({
      kind: 'rejected',
      reason: 'wrongAnswer',
    });
  });

  it('is not open when nothing is asked, so an answer is out of phase', () => {
    const state = anEncounter();

    expect(apply(state, upgradeDie(1))).toEqual({ kind: 'rejected', reason: 'outOfPhase' });
  });

  it('survives a copy through JSON', () => {
    const state = opened();

    expect(apply(JSON.parse(JSON.stringify(state)) as RunState, upgradeDie(1))).toEqual(apply(state, upgradeDie(1)));
  });
});

describe('a die reward with a full pool', () => {
  const fullPool = () => [1, 2, 3, 4, 5, 6, 7, 8].map((id) => newDie(id, 6));
  // Eight D6s showing 1 1 2 2 3 3 4 4 all score, and a removed die waits for revival.
  const revivalWithFullPool = () => {
    const dice = fullPool().map((die, index) => shows(die, Math.floor(index / 2) + 1));
    const opened = applied(apply(anEncounter({ dice, removed: [newDie(9, 4)], goal: 100_000 }), commit)).state;
    return applied(apply(opened, reviveDie)).state;
  };

  it('opens a choice instead of a revival that would not fit', () => {
    const state = revivalWithFullPool();

    expect(state.pool).toHaveLength(8);
    expect(state.phase).toEqual({
      kind: 'pending',
      choices: [{ type: 'fullPool', reward: { kind: 'revival', die: 9 } }],
    });
  });

  it('discards the chosen die for the reward', () => {
    const state = revivalWithFullPool();

    const next = applied(apply(state, { type: 'answer', choice: { kind: 'fullPool', discard: 3 } }));

    expect(next.state.pool.map((die) => die.id)).toEqual([1, 2, 4, 5, 6, 7, 8, 9]);
    expect(next.state.removed).toEqual([]);
    expect(next.events.slice(0, 2)).toEqual([
      { type: 'dieDiscarded', die: 3 },
      { type: 'dieRevived', die: 9 },
    ]);
    expect(next.state.phase).toEqual({ kind: 'encounter' });
    expect(next.state.encounter.turn).toBe(2);
  });

  it('lets the player decline, keeping the pool and the removed die', () => {
    const state = revivalWithFullPool();

    const next = applied(apply(state, { type: 'answer', choice: { kind: 'fullPool', decline: true } }));

    expect(next.state.pool.map((die) => die.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(next.state.removed.map((die) => die.id)).toEqual([9]);
    expect(next.events[0]).toEqual({ type: 'rewardDeclined' });
    expect(next.state.phase).toEqual({ kind: 'encounter' });
  });

  it('refuses to discard a die that is not in the pool', () => {
    const state = revivalWithFullPool();

    expect(apply(state, { type: 'answer', choice: { kind: 'fullPool', discard: 99 } })).toEqual({
      kind: 'rejected',
      reason: 'dieNotInPool',
    });
  });

  it('discards a die of any size for a new die', () => {
    const state = anEncounter({
      dice: fullPool(),
      pending: [{ type: 'fullPool', reward: { kind: 'newDie', size: 12 } }],
    });

    const next = applied(apply(state, { type: 'answer', choice: { kind: 'fullPool', discard: 1 } }));

    expect(next.state.pool).toHaveLength(8);
    expect(next.state.pool.some((die) => die.id === 1)).toBe(false);
    expect(next.state.pool.at(-1)?.faces).toHaveLength(12);
  });
});
