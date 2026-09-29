// One action per player decision.

import type { DieId } from './state';

export type Action =
  // Rolls the chosen dice again, keeping the others, for one of the encounter's rerolls.
  | { readonly type: 'reroll'; readonly dice: readonly DieId[] }
  // Ends the turn's rerolls and scores its line-up.
  | { readonly type: 'commit' };

// Why an action was refused; a refused action leaves the state as it was.
export type Rejection = 'outOfPhase' | 'noRerollsLeft' | 'noDiceChosen' | 'dieNotInPool' | 'dieChosenTwice';
