// Scandals: the effect of a failed Scandal request, which may carry over to the next encounter.

import type { GameEvent } from './events';
import { drawFraction } from './random';
import type { ScandalIdentifier } from './request';
import type { DieIdentifier, RunState } from './state';

// The Scandals whose effect only touches later turns: struck on the turn that ends the encounter, they land on the next one played.
const TOUCHES_LATER_TURNS: ReadonlySet<ScandalIdentifier> = new Set(['grumble', 'whispers', 'fright']);

interface Effect {
  readonly state: RunState;
  readonly events: readonly GameEvent[];
}

const nearestTen = (value: number): number => Math.max(10, Math.round(value / 10) * 10);

// Puts a Scandal's effect on the encounter being played, or on the run.
function inflict(state: RunState, scandal: ScandalIdentifier): Effect {
  const { encounter, tuning } = state;
  const { scandals } = tuning.requests;
  switch (scandal) {
    case 'grumble': {
      const count = Math.min(scandals.grumbleRerolls, encounter.rerollsLeft);
      const rerollsLeft = encounter.rerollsLeft - count;
      return { state: { ...state, encounter: { ...encounter, rerollsLeft } }, events: [{ type: 'rerollsLost', count, rerollsLeft }] };
    }
    case 'whispers': {
      const penalty = encounter.eclatPenalty + scandals.whispersEclat;
      return {
        state: { ...state, encounter: { ...encounter, eclatPenalty: penalty } },
        events: [{ type: 'eclatDimmed', amount: scandals.whispersEclat, penalty }],
      };
    }
    case 'withdrawn': {
      const bouquets = Math.min(scandals.withdrawnBouquets, state.bouquets);
      return { state: { ...state, bouquets: state.bouquets - bouquets }, events: [{ type: 'bouquetsLost', bouquets }] };
    }
    case 'fright':
      return { state: { ...state, encounter: { ...encounter, frightNext: true } }, events: [] };
    case 'critics': {
      const goal = nearestTen(encounter.goal * scandals.criticsGoal);
      return { state: { ...state, encounter: { ...encounter, goal } }, events: [{ type: 'goalRaised', goal }] };
    }
  }
}

// A Scandal struck by a failed request: its effect lands now, and it is noted as carrying if it only touches later turns.
export function strike(state: RunState, scandal: ScandalIdentifier): Effect {
  const effect = inflict(state, scandal);
  const carrying = TOUCHES_LATER_TURNS.has(scandal)
    ? { ...effect.state.encounter, carrying: [...effect.state.encounter.carrying, scandal] }
    : effect.state.encounter;
  return {
    state: { ...effect.state, encounter: carrying },
    events: [{ type: 'scandalStruck', scandal }, ...effect.events],
  };
}

// The Scandals of the encounter's last turn land on the next encounter played.
export function carryOver(state: RunState): Effect {
  const { carrying } = state.encounter;
  return {
    state: { ...state, carried: [...state.carried, ...carrying], encounter: { ...state.encounter, carrying: [] } },
    events: carrying.map((scandal): GameEvent => ({ type: 'scandalCarried', scandal })),
  };
}

// Lands the carried Scandals on the encounter just begun, before its first roll.
export function landCarried(state: RunState): Effect {
  let landed: Effect = { state: { ...state, carried: [] }, events: [] };
  for (const scandal of state.carried) {
    const effect = inflict(landed.state, scandal);
    landed = { state: effect.state, events: [...landed.events, ...effect.events] };
  }
  return landed;
}

// Stage fright, or the Fog: one of the dice just rolled lands hidden, the others showing again.
// The dice rolled are the whole pool unless the roll was a reroll of some.
export function hideIfFrightened(state: RunState, rolled?: readonly DieIdentifier[]): Effect {
  if (!state.encounter.frightNext && state.encounter.rule !== 'fog') return { state, events: [] };
  const candidates = rolled === undefined ? state.pool : state.pool.filter((die) => rolled.includes(die.id));
  if (candidates.length === 0) return { state, events: [] };
  const drawn = drawFraction(state.generator);
  const die = candidates[Math.floor(drawn.fraction * candidates.length)];
  const encounter = { ...state.encounter, frightNext: false, hidden: die === undefined ? [] : [die.id] };
  return {
    state: { ...state, generator: drawn.generator, encounter },
    events: die === undefined ? [] : [{ type: 'dieHidden', die: die.id }],
  };
}
