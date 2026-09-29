// The line-up search: every way to arrange the showing dice into acts.

import { MAX_STRAIGHT, MIN_STRAIGHT, sameValueAct, straightAct } from './acts';
import { power, showingValue } from './dice';
import type { Curio } from './state';
import type { ActKind } from './tuning';

// One scoring group of dice.
export interface Act {
  readonly act: ActKind;
  readonly dice: readonly Curio[];
}

// A way to split the roll into acts; each die is in at most one.
export type Arrangement = readonly Act[];

// How strong a die is when one of several dice of a value must be picked: its power first, later its traits.
const strength = (die: Curio): number => power(die);

type Available = ReadonlyMap<number, readonly Curio[]>;

// Straights come first, in any number, each taking one die per value, then each value's remaining dice form at most one n of a kind, then a High die.
// A value holding dice of different strength tries the weakest and the strongest of them for each straight, so no better arrangement is lost.
// Straights start from a value no lower than the previous one's, so an arrangement is not found twice by reordering its straights.
export function arrangements(pool: readonly Curio[]): Arrangement[] {
  const byValue = new Map<number, Curio[]>();
  for (const die of pool) {
    const value = showingValue(die);
    byValue.set(value, [...(byValue.get(value) ?? []), die]);
  }
  for (const dice of byValue.values()) dice.sort((a, b) => strength(a) - strength(b));
  const top = Math.max(...byValue.keys());
  const topIsAlone = byValue.get(top)?.length === 1;

  const complete = (available: Available, straights: readonly Act[]): Arrangement => {
    const acts = [...straights];
    for (let value = top; value >= 1; value--) {
      const dice = available.get(value) ?? [];
      const act = sameValueAct(dice.length);
      if (act !== undefined) acts.push({ act, dice });
    }
    const outside = available.get(top) ?? [];
    if (topIsAlone && outside.length === 1) acts.push({ act: 'highDie', dice: outside });
    return acts;
  };

  const found: Arrangement[] = [];
  const explore = (available: Available, straights: readonly Act[], firstStart: number): void => {
    found.push(complete(available, straights));
    for (let start = firstStart; start <= top; start++) {
      let run = 0;
      while ((available.get(start + run)?.length ?? 0) > 0) run++;
      for (let length = MIN_STRAIGHT; length <= Math.min(run, MAX_STRAIGHT); length++) {
        const act = straightAct(length);
        if (act === undefined) continue;
        for (const pick of picksFor(available, start, length)) {
          const remaining = new Map(available);
          const taken: Curio[] = [];
          for (let value = start; value < start + length; value++) {
            const dice = available.get(value) ?? [];
            const die = pick === 'weakest' ? dice[0] : dice[dice.length - 1];
            if (die === undefined) throw new Error(`No die shows ${value}.`);
            taken.push(die);
            remaining.set(
              value,
              dice.filter((other) => other !== die),
            );
          }
          explore(remaining, [...straights, { act, dice: taken }], start);
        }
      }
    }
  };
  explore(byValue, [], 1);
  return found;
}

// The strongest die matters only where a value holds dice of different strength.
function picksFor(available: Available, start: number, length: number): readonly ('weakest' | 'strongest')[] {
  for (let value = start; value < start + length; value++) {
    const dice = available.get(value) ?? [];
    const weakest = dice[0];
    const strongest = dice[dice.length - 1];
    if (weakest !== undefined && strongest !== undefined && strength(weakest) !== strength(strongest)) {
      return ['weakest', 'strongest'];
    }
  }
  return ['weakest'];
}
