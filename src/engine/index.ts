// The rules engine's public interface: start a run, apply an action, read the state and its events.

export type { Action, PendingAnswer, Rejection, TrickTargets } from "./actions";
export { alterationDice } from "./alterations";
export { charmCatalogue } from "./charm-catalogue";
export type { Charm, CharmRarity } from "./charms";
export { charmByIdentifier, charmSlotsOf, ransomOffer } from "./charms";
export type { Roll } from "./dice";
export { showingValue, size } from "./dice";
export type { CharmEffect, GameEvent } from "./events";
export type { Favour, FavourEffect, FavourIdentifier } from "./favours";
export { favourCatalogue } from "./favours";
export type { JuryRuleIdentifier, RuleIdentifier } from "./jury";
export { RULES } from "./jury";
export { CYCLE_LENGTH, ROUNDS } from "./layout";
export type { ActDie, Fit, ScoredAct, ScoredLineUp } from "./line-up";
export { answersRequest, previewFit, previewLineUp } from "./line-up";
export { masteryStars } from "./mastery";
export { ACT_NAMES } from "./naming";
export type { Generator } from "./random";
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
  ScandalIdentifier,
} from "./request";
export { currentRequest, diceBoxes } from "./request";
export { skipPayout } from "./round";
export { apply, startRun } from "./run";
export { refreshCost, sellValue, warePrice } from "./shop";
export type { PatronageIdentifier, SpectacleIdentifier } from "./shop-catalogue";
export { PATRONAGES, SPECTACLES } from "./shop-catalogue";
export type { AlterationIdentifier, SleeveItem } from "./sleeves";
export type {
  Bill,
  BillLine,
  CharmStack,
  Curio,
  Cycle,
  DefeatReason,
  DieIdentifier,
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
  Tally,
  TrickIdentifier,
  TrickStack,
  Ware,
  WareKind,
} from "./state";
export type { Applied, Rejected, Step } from "./step";
export type { DieTraitIdentifier, FaceTraitIdentifier, TraitEffect, TraitEffectValue, TraitIdentifier } from "./traits";
export { trickCatalogue, trickCost } from "./tricks";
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
} from "./tuning";
export { defaultTuning } from "./tuning";
