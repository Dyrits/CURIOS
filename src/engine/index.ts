// The rules engine's public interface: start a run, apply an action, read the state and its events.

export { apply, startRun } from './run';
export { answersRequest, previewFit, previewLineUp } from './line-up';
export type { ActDie, Fit, ScoredAct, ScoredLineUp } from './line-up';
export { masteryStars } from './mastery';
export { refreshCost, sellValue, warePrice } from './shop';
export { skipPayout } from './round';
export { ACT_NAMES } from './naming';
export { RULES } from './jury';
export type { JuryRuleId, RuleId } from './jury';
export { PATRONAGES, SPECTACLES } from './shop-catalogue';
export type { PatronageId, SpectacleId } from './shop-catalogue';
export { currentRequest, diceBoxes } from './request';
export type {
  Depth,
  FulfilledBy,
  MasteryNeed,
  Need,
  Request,
  RequestBonus,
  RequestPart,
  RequestResult,
  RequestType,
  ScandalId,
} from './request';
export type { Action, PendingAnswer, Rejection, TrickTargets } from './actions';
export { trickCatalogue, trickCost } from './tricks';
export { alterationDice } from './alterations';
export { charmById, charmSlotsOf, ransomOffer } from './charms';
export { size, showingValue } from './dice';
export { CYCLE_LENGTH, ROUNDS } from './layout';
export { charmCatalogue } from './charm-catalogue';
export type { Charm, CharmRarity } from './charms';
export type { Roll } from './dice';
export type { AlterationId, SleeveItem } from './sleeves';
export type { DieTraitId, FaceTraitId, TraitEffect, TraitEffectValue, TraitId } from './traits';
export type { CharmEffect, GameEvent } from './events';
export type { Generator } from './random';
export type {
  Bill,
  BillLine,
  CharmStack,
  Curio,
  Cycle,
  DefeatReason,
  DieId,
  DieReward,
  Encounter,
  Face,
  IncomeSource,
  Offer,
  PendingChoice,
  Phase,
  RoundChoice,
  RunState,
  Shop,
  ShopPhase,
  Ware,
  WareKind,
  Tally,
  TrickId,
  TrickStack,
} from './state';
export type { Applied, Rejected, Step } from './step';
export { favourCatalogue } from './favours';
export type { Favour, FavourEffect, FavourId } from './favours';
export { defaultTuning } from './tuning';
export type {
  ActKind,
  ActValues,
  DepthWeights,
  EncounterKind,
  GoalTuning,
  RequestTuning,
  SkipShopTuning,
  TraitTuning,
  Tuning,
} from './tuning';
