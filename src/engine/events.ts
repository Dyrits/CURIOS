// What happened, in the domain's words and in order, so an interface can replay it and a log can tell it.

import type { Roll } from './dice';
import type { ActDie } from './line-up';
import type { DefeatReason } from './state';
import type { ActKind } from './tuning';

export type GameEvent =
  | { readonly type: 'runStarted'; readonly seed: number }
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
  | { readonly type: 'encounterWon'; readonly score: number; readonly goal: number }
  | { readonly type: 'encounterLost'; readonly score: number; readonly goal: number }
  | { readonly type: 'defeat'; readonly reason: DefeatReason };
