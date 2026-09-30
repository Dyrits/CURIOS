// The rules engine's public interface: start a run, apply an action, read the state and its events.

export { apply, startRun } from './run';
export { previewFit, previewLineUp } from './line-up';
export type { ActDie, Fit, ScoredAct, ScoredLineUp } from './line-up';
export type { Request, RequestPart, RequestType } from './request';
export type { Action, PendingAnswer, Rejection } from './actions';
export { charmById } from './charms';
export type { Charm, CharmRarity } from './charms';
export type { Roll } from './dice';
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
  Tally,
  TraitId,
  TrickStack,
} from './state';
export type { Applied, Rejected, Step } from './step';
export { favourCatalogue } from './favours';
export type { Favour, FavourEffect, FavourId } from './favours';
export { defaultTuning } from './tuning';
export type { ActKind, ActValues, EncounterKind, GoalTuning, SkipShopTuning, Tuning } from './tuning';
