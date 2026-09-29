// One action per player decision.

import type { DieId } from './state';

export type Action =
  // Picks one of the round's offered encounters, by its position in the offers, and starts it.
  | { readonly type: 'chooseEncounter'; readonly index: number }
  // Rolls the chosen dice again, keeping the others, for one of the encounter's rerolls.
  | { readonly type: 'reroll'; readonly dice: readonly DieId[] }
  // Ends the turn's rerolls and scores its line-up.
  | { readonly type: 'commit' }
  // Switches the line-up to the best arrangement answering the request, or back to the best score.
  | { readonly type: 'fit'; readonly toRequest: boolean }
  // Leaves the cleared screen for the next round without seeing the shop, for the pay Skip the shop gives.
  | { readonly type: 'skipShop' };

// Why an action was refused; a refused action leaves the state as it was.
export type Rejection =
  | 'outOfPhase'
  | 'noRerollsLeft'
  | 'noDiceChosen'
  | 'dieNotInPool'
  | 'dieChosenTwice'
  | 'fitUnavailable'
  | 'noSuchOffer';
