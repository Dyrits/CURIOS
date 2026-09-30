// What happened, in the domain's words and in order, so an interface can replay it and a log can tell it.

import type { Roll } from './dice';
import type { FavourId } from './favours';
import type { ActDie } from './line-up';
import type { DefeatReason, DieId, IncomeSource, Offer } from './state';
import type { ActKind } from './tuning';

export type GameEvent =
  | { readonly type: 'runStarted'; readonly seed: number }
  | { readonly type: 'roundOffered'; readonly round: number; readonly offers: readonly Offer[] }
  | { readonly type: 'encounterStarted'; readonly goal: number; readonly turns: number; readonly rerolls: number }
  | { readonly type: 'turnStarted'; readonly turn: number }
  | { readonly type: 'diceRolled'; readonly rolls: readonly Roll[] }
  | { readonly type: 'rerollSpent'; readonly rerollsLeft: number }
  | { readonly type: 'fitChosen'; readonly toRequest: boolean }
  // The cascade of a committed turn: each act, the Lead act, the Ensemble, the Éclat, then the turn's score.
  | {
      readonly type: 'actScored';
      readonly act: ActKind;
      readonly dice: readonly ActDie[];
      readonly applause: number;
      readonly encore: number;
      readonly level: number;
      readonly streak: number;
    }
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
  // A round was skipped for the Favour it showed, before that Favour's effects.
  | { readonly type: 'roundSkipped'; readonly round: number; readonly favour: FavourId }
  // A Favour took effect; a doubled Favour takes effect twice.
  | { readonly type: 'favourGranted'; readonly favour: FavourId }
  // A Favour's redraw of the Jury of this round, for the Jury rules to answer.
  | { readonly type: 'juryRedrawn'; readonly round: number }
  | { readonly type: 'alterationTaken'; readonly alteration: string; readonly sleeve: 0 | 1 }
  | { readonly type: 'actLeveled'; readonly act: ActKind; readonly level: number }
  | { readonly type: 'encounterWon'; readonly score: number; readonly goal: number }
  | { readonly type: 'bouquetsGained'; readonly source: IncomeSource; readonly bouquets: number }
  | { readonly type: 'encounterLost'; readonly score: number; readonly goal: number }
  | { readonly type: 'runWon' }
  | { readonly type: 'defeat'; readonly reason: DefeatReason };
