// One action per player decision.

import type { DieIdentifier, TrickIdentifier } from "./state";
import type { ActKind } from "./tuning";

// The answer to a pending choice, of the same kind as the choice.
export type PendingAnswer =
  | { readonly kind: "momentum"; readonly upgrade: DieIdentifier }
  | { readonly kind: "momentum"; readonly revive: true }
  | { readonly kind: "fullPool"; readonly discard: DieIdentifier }
  | { readonly kind: "fullPool"; readonly decline: true }
  // Takes an offered Alteration into an empty Sleeve, or into the Sleeve to replace when both are full.
  | { readonly kind: "alteration"; readonly take: string; readonly replace?: number }
  | { readonly kind: "alteration"; readonly decline: true }
  | { readonly kind: "actLevel"; readonly act: ActKind }
  | { readonly kind: "dieUpgrade"; readonly die: DieIdentifier }
  | { readonly kind: "dieUpgrade"; readonly decline: true }
  | { readonly kind: "charmSlot"; readonly replace: number }
  | { readonly kind: "charmSlot"; readonly decline: true }
  // The die a failed Heckle decays.
  | { readonly kind: "heckle"; readonly die: DieIdentifier }
  // The Trick a Jury gives, of the three on offer.
  | { readonly kind: "trick"; readonly take: TrickIdentifier }
  // Replaces the Trick of one slot with the Trick that arrived, or lets that Trick go.
  | { readonly kind: "trickSlot"; readonly replace: 0 | 1 }
  | { readonly kind: "trickSlot"; readonly decline: true }
  // The Ovation's prize: 6 bouquets, a new D6, or two die upgrades.
  | { readonly kind: "ovation"; readonly take: "bouquets" | "die" | "upgrades" }
  // Pays the ransom a Charm offers instead of the decay.
  | { readonly kind: "heckle"; readonly ransom: true }
  // Replaces the item of one Sleeve with the item that arrived, or lets that item go.
  | { readonly kind: "fullSleeves"; readonly replace: number }
  | { readonly kind: "fullSleeves"; readonly letGo: true };

// Which dice a Trick works on, and how; each copy in the stack adds a step or a target per use.
export type TrickTargets =
  // Moves a die's showing value to its next lower or higher active face, one more step for each copy.
  | { readonly trick: "nudge"; readonly die: DieIdentifier; readonly direction: "up" | "down"; readonly steps?: number }
  // Copies a source die's showing value onto other dice until the encounter ends, one more target for each copy.
  | { readonly trick: "echo"; readonly source: DieIdentifier; readonly targets: readonly DieIdentifier[] }
  // Swaps the showing values of pairs of dice until the encounter ends, one more swap for each copy.
  | { readonly trick: "exchange"; readonly swaps: readonly (readonly [DieIdentifier, DieIdentifier])[] }
  // Shifts the values this turn's request names, one more step for each copy.
  | { readonly trick: "whistle"; readonly direction: "up" | "down"; readonly steps?: number };

export type Action =
  // Picks one of the round's offered encounters, by its position in the offers, and starts it.
  | { readonly type: "chooseEncounter"; readonly index: number }
  // Rolls the chosen dice again, keeping the others, for one of the encounter's rerolls.
  | { readonly type: "reroll"; readonly dice: readonly DieIdentifier[] }
  // Skips the round for the Favour it shows, forgoing its encounters, bounty and shop.
  | { readonly type: "skipRound" }
  // Ends the turn's rerolls and scores its line-up.
  | { readonly type: "commit" }
  // Switches the line-up to the best arrangement answering the request, or back to the best score.
  | { readonly type: "fit"; readonly toRequest: boolean }
  // Moves the Charm stack in one slot to another slot, shifting the stacks between, which changes the order they trigger in.
  | { readonly type: "moveCharm"; readonly from: number; readonly to: number }
  // Uses the Trick in a slot, before committing: free at Strain 0, else 2^Strain bouquets, then the Trick's Strain rises.
  | { readonly type: "useTrick"; readonly slot: number; readonly targets: TrickTargets }
  // Uses the Alteration in a Sleeve, before committing, on the showing faces of the chosen dice.
  | { readonly type: "useAlteration"; readonly sleeve: number; readonly dice: readonly DieIdentifier[] }
  // Uses the Claque in a Sleeve, before committing: the turn's request counts as fulfilled whatever the line-up.
  | { readonly type: "useClaque"; readonly sleeve: number }
  // Ends the encounter at the goal, before the last turn, for the bounty, 2 bouquets per turn left and Word of mouth.
  | { readonly type: "bow" }
  // Commits to every request left, with full penalties; the encounter ends with the last request.
  | { readonly type: "curtainCall" }
  // Enters the shop from the cleared screen.
  | { readonly type: "toShop" }
  // Buys a ware of the shop by its position; a ware that needs a choice carries it: the act of an act level, the Charm stack to replace when every slot is full, the die The Twins copies (and the one it discards when the pool is full).
  | {
      readonly type: "buy";
      readonly ware: number;
      readonly act?: ActKind;
      readonly replaceCharm?: number;
      readonly copy?: DieIdentifier;
      readonly discard?: DieIdentifier;
    }
  // Sells the Charm stack in a slot for half the price of a copy each.
  | { readonly type: "sell"; readonly slot: number }
  // Redraws the shop's wares, never its Patronage.
  | { readonly type: "refresh" }
  // With Nest Egg, keeps a ware across refreshes; reserving it again lets it go.
  | { readonly type: "reserve"; readonly ware: number }
  // Leaves the shop for the next round, which pays nothing.
  | { readonly type: "leaveShop" }
  // Leaves the cleared screen for the next round without seeing the shop, for the pay Skip the shop gives.
  | { readonly type: "skipShop" }
  // Answers the first pending choice, the only action legal while one is open.
  | { readonly type: "answer"; readonly choice: PendingAnswer };

// Why an action was refused; a refused action leaves the state as it was.
export type Rejection =
  | "outOfPhase"
  | "choicePending"
  | "wrongAnswer"
  | "noRerollsLeft"
  | "noDiceChosen"
  | "dieNotInPool"
  | "dieChosenTwice"
  | "fitUnavailable"
  | "noSuchOffer"
  | "dieAtLargestSize"
  | "nothingToRevive"
  | "unskippableRound"
  | "sleevesFull"
  | "noSuchCharm"
  | "sleeveEmpty"
  | "noSuchSleeve"
  | "notAnAlteration"
  | "notAClaque"
  | "wrongDiceCount"
  | "noRequest"
  | "claqueSpent"
  | "requestCovered"
  | "curtainUnavailable"
  | "noSuchTrick"
  | "trickNeedsBouquets"
  | "wrongTargets"
  | "noFaceThatWay"
  | "requestNamesNoValues"
  | "noSuchWare"
  | "wareSold"
  | "notEnoughBouquets"
  | "choiceNeeded"
  | "cannotReserve"
  | "noRansom";
