// One action per player decision.

import type { DieId } from './state';

// The answer to a pending choice, of the same kind as the choice.
export type PendingAnswer =
  | { readonly kind: 'momentum'; readonly upgrade: DieId }
  | { readonly kind: 'momentum'; readonly revive: true }
  | { readonly kind: 'fullPool'; readonly discard: DieId }
  | { readonly kind: 'fullPool'; readonly decline: true };

export type Action =
  // Rolls the chosen dice again, keeping the others, for one of the encounter's rerolls.
  | { readonly type: 'reroll'; readonly dice: readonly DieId[] }
  // Ends the turn's rerolls and scores its line-up.
  | { readonly type: 'commit' }
  // Answers the first pending choice, the only action legal while one is open.
  | { readonly type: 'answer'; readonly choice: PendingAnswer };

// Why an action was refused; a refused action leaves the state as it was.
export type Rejection =
  | 'outOfPhase'
  | 'choicePending'
  | 'wrongAnswer'
  | 'noRerollsLeft'
  | 'noDiceChosen'
  | 'dieNotInPool'
  | 'dieChosenTwice'
  | 'dieAtLargestSize'
  | 'nothingToRevive';
