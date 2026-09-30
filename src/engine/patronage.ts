// What the Patronages bought change in the rules the run reads.

import type { PatronageId } from './shop-catalogue';
import type { RunState } from './state';

export const hasPatronage = (state: RunState, id: PatronageId): boolean => state.patronages.includes(id);

// The most Skipping the shop pays.
export function skipCap(state: RunState): number {
  return hasPatronage(state, 'skipCap') ? state.tuning.shop.savingsBookCap : state.tuning.skipShop.cap;
}
