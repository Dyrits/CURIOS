// The shapes acts take: a kind of several dice with one value, a straight of consecutive values, or a High die.

import type { ActKind } from './tuning';

export const SAME_VALUE_ACTS: readonly ActKind[] = [
  'pair',
  'threeOfAKind',
  'fourOfAKind',
  'fiveOfAKind',
  'sixOfAKind',
  'sevenOfAKind',
  'eightOfAKind',
];

export const STRAIGHT_ACTS: readonly ActKind[] = [
  'straightOf4',
  'straightOf5',
  'straightOf6',
  'straightOf7',
  'straightOf8',
];

export const MIN_STRAIGHT = 4;
export const MAX_STRAIGHT = 8;

// The act that this many dice of one value make, if they make one.
export function sameValueAct(count: number): ActKind | undefined {
  return SAME_VALUE_ACTS[count - 2];
}

export function straightAct(length: number): ActKind | undefined {
  return STRAIGHT_ACTS[length - MIN_STRAIGHT];
}

export type ActShape =
  | { readonly shape: 'kind'; readonly count: number }
  | { readonly shape: 'straight'; readonly length: number }
  | { readonly shape: 'high' };

export function shapeOf(act: ActKind): ActShape {
  if (act === 'highDie') return { shape: 'high' };
  const kind = SAME_VALUE_ACTS.indexOf(act);
  if (kind >= 0) return { shape: 'kind', count: kind + 2 };
  return { shape: 'straight', length: STRAIGHT_ACTS.indexOf(act) + MIN_STRAIGHT };
}
