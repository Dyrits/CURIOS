// What happened, in the domain's words and in order, so an interface can replay it and a log can tell it.

import type { Roll } from './dice';
import type { ActDie } from './line-up';
import type { AlterationId, SleeveItem } from './sleeves';
import type { DefeatReason, DieId, IncomeSource, Offer } from './state';
import type { TraitEffectValue, TraitId } from './traits';
import type { ActKind } from './tuning';

export type GameEvent =
  | { readonly type: 'runStarted'; readonly seed: number }
  | { readonly type: 'roundOffered'; readonly round: number; readonly offers: readonly Offer[] }
  | { readonly type: 'encounterStarted'; readonly goal: number; readonly turns: number; readonly rerolls: number }
  | { readonly type: 'turnStarted'; readonly turn: number }
  | { readonly type: 'diceRolled'; readonly rolls: readonly Roll[] }
  | { readonly type: 'rerollSpent'; readonly rerollsLeft: number }
  | { readonly type: 'fitChosen'; readonly toRequest: boolean }
  // The cascade of a committed turn: each act preceded by the trait effects that built it, the Lead act, the Ensemble, the Steel effects and the Éclat, then the turn's score.
  | {
      readonly type: 'actScored';
      readonly act: ActKind;
      readonly dice: readonly ActDie[];
      readonly applause: number;
      readonly encore: number;
      readonly level: number;
      readonly streak: number;
    }
  // What a trait did, in its count; act is the position among the turn's acts of the act it built, when it built one.
  | { readonly type: 'traitTriggered'; readonly trait: TraitId; readonly die: DieId; readonly act?: number; readonly effect: TraitEffectValue }
  // A Glass face that scored broke and lost the Glass trait.
  | { readonly type: 'glassShattered'; readonly die: DieId }
  // The position among the acts told before it of the Lead act.
  | { readonly type: 'leadActFound'; readonly lead: number }
  | { readonly type: 'ensembleCounted'; readonly ensemble: number }
  | { readonly type: 'eclatCounted'; readonly eclat: number }
  | { readonly type: 'turnScored'; readonly score: number; readonly encounterScore: number }
  // Every die scored in the line-up.
  | { readonly type: 'momentumTriggered' }
  // Sizes are the die's number of active faces, before and after.
  | { readonly type: 'dieUpgraded'; readonly die: DieId; readonly from: number; readonly to: number }
  | { readonly type: 'dieDecayed'; readonly die: DieId; readonly from: number; readonly to: number }
  | { readonly type: 'dieRemoved'; readonly die: DieId }
  | { readonly type: 'dieRevived'; readonly die: DieId }
  | { readonly type: 'dieGained'; readonly die: DieId; readonly size: number }
  | { readonly type: 'dieDiscarded'; readonly die: DieId }
  | { readonly type: 'rewardDeclined' }
  // An Alteration was used before commitment on the showing faces of these dice, and its Sleeve is empty.
  | { readonly type: 'alterationUsed'; readonly sleeve: number; readonly alteration: AlterationId; readonly dice: readonly DieId[] }
  // A Claque fulfils the turn's request, whatever the line-up, and its Sleeve is empty.
  | { readonly type: 'claqueUsed'; readonly sleeve: number }
  | { readonly type: 'sleeveFilled'; readonly sleeve: number; readonly item: SleeveItem }
  | { readonly type: 'sleeveItemDiscarded'; readonly sleeve: number; readonly item: SleeveItem }
  | { readonly type: 'encounterWon'; readonly score: number; readonly goal: number }
  | { readonly type: 'bouquetsGained'; readonly source: IncomeSource; readonly bouquets: number }
  | { readonly type: 'encounterLost'; readonly score: number; readonly goal: number }
  | { readonly type: 'runWon' }
  | { readonly type: 'defeat'; readonly reason: DefeatReason };
