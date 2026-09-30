// One action per player decision.

import type { DieId } from './state';
import type { ActKind } from './tuning';

// The answer to a pending choice, of the same kind as the choice.
export type PendingAnswer =
  | { readonly kind: 'momentum'; readonly upgrade: DieId }
  | { readonly kind: 'momentum'; readonly revive: true }
  | { readonly kind: 'fullPool'; readonly discard: DieId }
  | { readonly kind: 'fullPool'; readonly decline: true }
  // Takes an offered Alteration into an empty Sleeve, or into the Sleeve to replace when both are full.
  | { readonly kind: 'alteration'; readonly take: string; readonly replace?: 0 | 1 }
  | { readonly kind: 'alteration'; readonly decline: true }
  | { readonly kind: 'actLevel'; readonly act: ActKind }
  | { readonly kind: 'dieUpgrade'; readonly die: DieId }
  | { readonly kind: 'dieUpgrade'; readonly decline: true }
  | { readonly kind: 'charmSlot'; readonly replace: number }
  | { readonly kind: 'charmSlot'; readonly decline: true }
  // The die a failed Heckle decays.
  | { readonly kind: 'heckle'; readonly die: DieId };

export type Action =
  // Picks one of the round's offered encounters, by its position in the offers, and starts it.
  | { readonly type: 'chooseEncounter'; readonly index: number }
  // Rolls the chosen dice again, keeping the others, for one of the encounter's rerolls.
  | { readonly type: 'reroll'; readonly dice: readonly DieId[] }
  // Skips the round for the Favour it shows, forgoing its encounters, bounty and shop.
  | { readonly type: 'skipRound' }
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
  | 'unskippableRound'
  | 'sleevesFull'
  | 'noSuchCharm';
