// One action per player decision.

import type { DieId } from './state';

// The answer to a pending choice, of the same kind as the choice.
export type PendingAnswer =
  | { readonly kind: 'momentum'; readonly upgrade: DieId }
  | { readonly kind: 'momentum'; readonly revive: true }
  | { readonly kind: 'fullPool'; readonly discard: DieId }
  | { readonly kind: 'fullPool'; readonly decline: true }
  | { readonly kind: 'charmSlot'; readonly replace: number }
  | { readonly kind: 'charmSlot'; readonly decline: true };

export type Action =
  // Picks one of the round's offered encounters, by its position in the offers, and starts it.
  | { readonly type: 'chooseEncounter'; readonly index: number }
  // Rolls the chosen dice again, keeping the others, for one of the encounter's rerolls.
  | { readonly type: 'reroll'; readonly dice: readonly DieId[] }
  // Ends the turn's rerolls and scores its line-up.
  | { readonly type: 'commit' }
  // Switches the line-up to the best arrangement answering the request, or back to the best score.
  | { readonly type: 'fit'; readonly toRequest: boolean }
  // Moves the Charm stack in one slot to another slot, shifting the stacks between, which changes the order they trigger in.
  | { readonly type: 'moveCharm'; readonly from: number; readonly to: number }
  // Leaves the cleared screen for the next round without seeing the shop, for the pay Skip the shop gives.
  | { readonly type: 'skipShop' }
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
  | 'fitUnavailable'
  | 'noSuchOffer'
  | 'dieAtLargestSize'
  | 'nothingToRevive'
  | 'noSuchCharm';
