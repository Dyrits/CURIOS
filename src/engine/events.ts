// What happened, in the domain's words and in order, so an interface can replay it and a log can tell it.

import type { Roll } from './dice';
import type { ActDie } from './line-up';
import type { DefeatReason, DieId } from './state';
import type { ActKind } from './tuning';

export type GameEvent =
  | { readonly type: 'runStarted'; readonly seed: number }
  | { readonly type: 'encounterStarted'; readonly goal: number; readonly turns: number; readonly rerolls: number }
  | { readonly type: 'turnStarted'; readonly turn: number }
  | { readonly type: 'diceRolled'; readonly rolls: readonly Roll[] }
  | { readonly type: 'rerollSpent'; readonly rerollsLeft: number }
  // The cascade of a committed turn: each act, then the Ensemble, then the turn's score.
  | {
      readonly type: 'actScored';
      readonly act: ActKind;
      readonly dice: readonly ActDie[];
      readonly applause: number;
      readonly encore: number;
    }
  | { readonly type: 'ensembleCounted'; readonly ensemble: number }
  | { readonly type: 'turnScored'; readonly score: number; readonly encounterScore: number }
  // Every die scored in the line-up.
  | { readonly type: 'momentumTriggered' }
  | { readonly type: 'bouquetsGained'; readonly amount: number; readonly bouquets: number }
  // Sizes are the die's number of active faces, before and after.
  | { readonly type: 'dieUpgraded'; readonly die: DieId; readonly from: number; readonly to: number }
  | { readonly type: 'dieDecayed'; readonly die: DieId; readonly from: number; readonly to: number }
  | { readonly type: 'dieRemoved'; readonly die: DieId }
  | { readonly type: 'dieRevived'; readonly die: DieId }
  | { readonly type: 'dieGained'; readonly die: DieId; readonly size: number }
  | { readonly type: 'dieDiscarded'; readonly die: DieId }
  | { readonly type: 'rewardDeclined' }
  | { readonly type: 'encounterWon'; readonly score: number; readonly goal: number }
  | { readonly type: 'encounterLost'; readonly score: number; readonly goal: number }
  | { readonly type: 'defeat'; readonly reason: DefeatReason };
