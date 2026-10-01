// What the Patronages bought change in the rules the run reads.

import type { PatronageIdentifier } from "./shop-catalogue";
import type { RunState } from "./state";

export const hasPatronage = (state: RunState, id: PatronageIdentifier): boolean => state.patronages.includes(id);

// The most Skipping the shop pays.
export function skipCap(state: RunState): number {
  return hasPatronage(state, "skipCap") ? state.tuning.shop.savingsBookCap : state.tuning.skipShop.cap;
}
