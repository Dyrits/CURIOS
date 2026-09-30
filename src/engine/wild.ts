// Wild faces: every value the dice of a roll may count as, so that the search can pick the best.

import { copiesHeld } from './charms';
import { power, showingFace, showingValue } from './dice';
import type { Counted } from './line-up-search';
import type { Curio, RunState } from './state';
import { isMuted, isWild } from './traits';

const ALL_VALUES = Array.from({ length: 12 }, (_, index) => index + 1);
// Up to this many Wild dice try every value; more try only the values that can matter, as V11 does.
const FULL_SEARCH = 2;

// The values worth trying for many Wild dice: those next to a value shown, the low values that straights start from, and the highest.
function candidates(fixed: readonly number[]): readonly number[] {
  const near = fixed.flatMap((value) => [value - 1, value, value + 1]);
  return ALL_VALUES.filter((value) => value <= 8 || value === 12 || near.includes(value));
}

// What sets a die apart when it counts: two Wild dice alike in it are interchangeable, so only one order of their values is tried.
const likeness = (state: RunState, die: Curio): string =>
  JSON.stringify([power(die), showingFace(die).traits, die.traits, state.encounter.trickTargets?.[die.id] ?? 0]);

// Every way the pool's dice may count: the dice without a Wild face as they show, each Wild die as any value from 1 to 12.
export function countings(state: RunState): readonly (readonly Counted[])[] {
  const { pool, encounter } = state;
  // Snake Charmer makes every face showing 1 Wild, unless a rule mutes it.
  const charmed = copiesHeld(state, 'snakeCharmer') > 0;
  const wilds = pool.filter(
    (die) => isWild(encounter, die) || (charmed && encounter.rule !== 'blank' && showingValue(die) === 1 && !isMuted(encounter, showingFace(die))),
  );
  if (wilds.length === 0) return [pool.map((die) => ({ die, value: showingValue(die) }))];

  const tried =
    wilds.length <= FULL_SEARCH
      ? ALL_VALUES
      : candidates(pool.filter((die) => !wilds.includes(die)).map(showingValue));
  const chosen = new Map<Curio, number>();
  const found: (readonly Counted[])[] = [];
  const assign = (index: number): void => {
    const wild = wilds[index];
    if (wild === undefined) {
      found.push(pool.map((die) => ({ die, value: chosen.get(die) ?? showingValue(die) })));
      return;
    }
    const twin = wilds.slice(0, index).findLast((earlier) => likeness(state, earlier) === likeness(state, wild));
    const floor = twin === undefined ? 0 : (chosen.get(twin) ?? 0);
    for (const value of tried) {
      if (value < floor) continue;
      chosen.set(wild, value);
      assign(index + 1);
    }
    chosen.delete(wild);
  };
  assign(0);
  return found;
}
