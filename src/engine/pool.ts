// The dice pool: dice decaying, growing, joining and leaving.

import { LARGEST_SIZE, SMALLEST_SIZE, downgraded, newDie, revived, size, upgraded } from './dice';
import type { GameEvent } from './events';
import type { Curio, DieIdentifier, DieReward, PendingChoice, RunState } from './state';
import { rejected, type Applied, type Step } from './step';

export const applied = (state: RunState, events: readonly GameEvent[]): Applied => ({
  kind: 'applied',
  state,
  events,
});

const swap = (pool: readonly Curio[], id: DieIdentifier, die: Curio): readonly Curio[] =>
  pool.map((candidate) => (candidate.id === id ? die : candidate));

// A Heckle's decay: one size step down, or removal for a D4.
// Losing the last die loses the run.
export function decayDie(state: RunState, id: DieIdentifier): Step {
  const die = state.pool.find((candidate) => candidate.id === id);
  if (die === undefined) return rejected('dieNotInPool');
  const from = size(die);
  if (from > SMALLEST_SIZE) {
    const smaller = downgraded(die);
    return applied({ ...state, pool: swap(state.pool, id, smaller) }, [
      { type: 'dieDecayed', die: id, from, to: size(smaller) },
    ]);
  }
  const pool = state.pool.filter((candidate) => candidate.id !== id);
  const removed = { ...state, pool, removed: [...state.removed, die] };
  if (pool.length > 0) return applied(removed, [{ type: 'dieRemoved', die: id }]);
  return applied({ ...removed, phase: { kind: 'defeat', reason: 'emptyPool' } }, [
    { type: 'dieRemoved', die: id },
    { type: 'defeat', reason: 'emptyPool' },
  ]);
}

// A die upgrade: one size step up, reactivating the faces the die held at that size.
export function upgradeDie(state: RunState, id: DieIdentifier): Step {
  const die = state.pool.find((candidate) => candidate.id === id);
  if (die === undefined) return rejected('dieNotInPool');
  const from = size(die);
  if (from >= LARGEST_SIZE) return rejected('dieAtLargestSize');
  const bigger = upgraded(die);
  return applied({ ...state, pool: swap(state.pool, id, bigger) }, [
    { type: 'dieUpgraded', die: id, from, to: size(bigger) },
  ]);
}

// Puts a choice ahead of any already pending; opened at a round choice, it leaves the run back at that round choice once answered.
export function openChoice(state: RunState, choice: PendingChoice): RunState {
  const { phase } = state;
  if (phase.kind === 'pending') return { ...state, phase: { ...phase, choices: [choice, ...phase.choices] } };
  return { ...state, phase: { kind: 'pending', choices: [choice], ...(phase.kind === 'roundChoice' ? { resume: phase } : {}) } };
}

// A die reward joins the pool, or asks which die to discard for it when the pool is full.
function receiveDie(state: RunState, reward: DieReward): Applied {
  if (state.pool.length >= state.tuning.poolLimit) return applied(openChoice(state, { type: 'fullPool', reward }), []);
  return placeDie(state, reward);
}

// A new die of this size, faces 1 to its size.
export const grantDie = (state: RunState, sides: number): Applied => receiveDie(state, { kind: 'newDie', size: sides });

// The latest removed die comes back as a bare D4, if any was removed.
export function reviveDie(state: RunState): Step {
  const die = state.removed.at(-1);
  if (die === undefined) return rejected('nothingToRevive');
  return receiveDie(state, { kind: 'revival', die: die.id });
}

// Adds the rewarded die to the pool, which has room for it.
export function placeDie(state: RunState, reward: DieReward): Applied {
  if (reward.kind === 'newDie') {
    const die = newDie(state.nextDieIdentifier, reward.size);
    return applied({ ...state, pool: [...state.pool, die], nextDieIdentifier: state.nextDieIdentifier + 1 }, [
      { type: 'dieGained', die: die.id, size: reward.size },
    ]);
  }
  const removed = state.removed.find((candidate) => candidate.id === reward.die);
  if (removed === undefined) throw new Error(`Die ${reward.die} is not among the removed dice.`);
  return applied(
    {
      ...state,
      pool: [...state.pool, revived(removed)],
      removed: state.removed.filter((candidate) => candidate.id !== reward.die),
    },
    [{ type: 'dieRevived', die: reward.die }],
  );
}
