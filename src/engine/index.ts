// The rules engine's public interface: start a run, apply an action, read the state and its events.

export { apply, startRun } from './run';
export { previewLineUp } from './line-up';
export type { ActDie, ScoredAct, ScoredLineUp } from './line-up';
export type { Action, Rejection } from './actions';
export type { Roll } from './dice';
export type { GameEvent } from './events';
export type { Generator } from './random';
export type { Curio, DefeatReason, DieId, Encounter, Face, Phase, RunState } from './state';
export type { Applied, Rejected, Step } from './step';
export { defaultTuning } from './tuning';
export type { ActKind, ActValues, EncounterKind, GoalTuning, Tuning } from './tuning';
