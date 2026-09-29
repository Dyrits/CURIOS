// The line-up: the acts a turn scores, found automatically from the showing values, and its score.

import { showingValue } from './dice';
import { scoreLineUp } from './scoring';
import type { Curio, DieId, RunState } from './state';
import type { ActKind } from './tuning';

// A die taking part in an act, with the value it counts as.
export interface ActDie {
  readonly die: DieId;
  readonly value: number;
}

export interface ScoredAct {
  readonly act: ActKind;
  readonly dice: readonly ActDie[];
  readonly applause: number;
  readonly encore: number;
  readonly level: number;
  // The preceding consecutive turns the act scored, each adding to its Encore.
  readonly streak: number;
}

export interface ScoredLineUp {
  // Highest Applause × Encore first.
  readonly acts: readonly ScoredAct[];
  // The position in acts of the Lead act, which receives the hand-wide bonuses; there is none without acts.
  readonly lead: number | undefined;
  // The number of acts, multiplying the score.
  readonly ensemble: number;
  // Starts at 1 and multiplies the score once Charms change it.
  readonly eclat: number;
  readonly score: number;
}

export interface Act {
  readonly act: ActKind;
  readonly dice: readonly Curio[];
}

const SAME_VALUE_ACTS: readonly ActKind[] = [
  'pair',
  'threeOfAKind',
  'fourOfAKind',
  'fiveOfAKind',
  'sixOfAKind',
  'sevenOfAKind',
  'eightOfAKind',
];

function sameValueAct(count: number): ActKind | undefined {
  return SAME_VALUE_ACTS[count - 2];
}

// Each value's dice form at most one n of a kind, highest value first.
// A die outside every act adds a High die when it alone shows the top value of the roll.
function findActs(pool: readonly Curio[]): Act[] {
  const byValue = new Map<number, Curio[]>();
  for (const die of pool) {
    const value = showingValue(die);
    byValue.set(value, [...(byValue.get(value) ?? []), die]);
  }
  const values = [...byValue.keys()].sort((a, b) => b - a);
  const acts: Act[] = [];
  for (const value of values) {
    const dice = byValue.get(value) ?? [];
    const act = sameValueAct(dice.length);
    if (act !== undefined) acts.push({ act, dice });
  }
  const top = byValue.get(values[0] ?? 0) ?? [];
  if (top.length === 1) acts.push({ act: 'highDie', dice: top });
  return acts;
}

// The line-up the showing dice would score if the turn were committed now.
export function previewLineUp(state: RunState): ScoredLineUp {
  return scoreLineUp(state, findActs(state.pool));
}
