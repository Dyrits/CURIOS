// What happened, in the domain's words and in order, so an interface can replay it and a log can tell it.

import type { Roll } from './dice';
import type { ActDie } from './line-up';
import type { RequestType, ScandalId } from './request';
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
  // How the turn's request went, told after the cascade and before the turn's score.
  | { readonly type: 'requestFulfilled'; readonly turn: number; readonly request: RequestType }
  // A Parasol absorbed the failure of a Heckle or a Snub.
  | { readonly type: 'requestWarded'; readonly turn: number; readonly request: RequestType }
  | { readonly type: 'requestFailed'; readonly turn: number; readonly request: RequestType }
  | { readonly type: 'parasolGained'; readonly parasols: number }
  | { readonly type: 'parasolSpent'; readonly parasols: number }
  // What a fulfilled request paid; the counts are those the player holds afterwards.
  | { readonly type: 'rerollsGained'; readonly count: number; readonly rerollsLeft: number }
  | { readonly type: 'strainEased'; readonly trick: string; readonly strain: number }
  | { readonly type: 'alterationGained'; readonly sleeve: number; readonly alteration: string }
  // A failed Snub: the turn's line-up scores nothing.
  | { readonly type: 'lineUpVoided' }
  | { readonly type: 'scandalStruck'; readonly scandal: ScandalId }
  | { readonly type: 'rerollsLost'; readonly count: number; readonly rerollsLeft: number }
  | { readonly type: 'eclatDimmed'; readonly amount: number; readonly penalty: number }
  | { readonly type: 'bouquetsLost'; readonly bouquets: number }
  | { readonly type: 'goalRaised'; readonly goal: number }
  | { readonly type: 'dieHidden'; readonly die: DieId }
  // A Scandal that only touches later turns struck on the turn the encounter ended, so it lands on the next encounter played.
  | { readonly type: 'scandalCarried'; readonly scandal: ScandalId }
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
  | { readonly type: 'encounterWon'; readonly score: number; readonly goal: number }
  | { readonly type: 'bouquetsGained'; readonly source: IncomeSource; readonly bouquets: number }
  | { readonly type: 'encounterLost'; readonly score: number; readonly goal: number }
  | { readonly type: 'runWon' }
  | { readonly type: 'defeat'; readonly reason: DefeatReason };
