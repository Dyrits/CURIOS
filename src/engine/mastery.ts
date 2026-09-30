// Mastery: the stars an act earns every so many scorings in the run, and the requests they cover.

import type { GameEvent } from './events';
import type { ScoredLineUp } from './line-up';
import { currentRequest, type Request } from './request';
import type { RunState } from './state';
import type { ActKind } from './tuning';

const MOST_STARS = 3;

// The stars an act has earned: one every so many scorings, up to three.
// Bought act levels do not count, and stars add no levels.
export function masteryStars(state: RunState, act: ActKind): number {
  const scorings = state.scorings[act] ?? 0;
  return Math.min(MOST_STARS, Math.floor(scorings / state.tuning.starEvery[act]));
}

// Whether every act a request prints has the stars its depth needs.
export function covers(state: RunState, request: Request): boolean {
  return request.mastery.length > 0 && request.mastery.every(({ act, stars }) => masteryStars(state, act) >= stars);
}

// Counts the line-up's acts toward their Mastery, an Etched face making its act count again, and tells each star earned.
export function countScorings(state: RunState, lineUp: ScoredLineUp): { state: RunState; events: readonly GameEvent[] } {
  const counted = lineUp.acts.reduce<RunState['scorings']>(
    (scorings, { act, scorings: times }) => ({ ...scorings, [act]: (scorings[act] ?? 0) + times }),
    state.scorings,
  );
  const next = { ...state, scorings: counted };
  const events = lineUp.acts.flatMap(({ act }): GameEvent[] => {
    const before = masteryStars(state, act);
    const after = masteryStars(next, act);
    return Array.from({ length: after - before }, (_, step) => ({ type: 'starEarned', act, stars: before + step + 1 }));
  });
  return { state: next, events };
}

// Marks whether Mastery covers the turn that begins, and tells it before the dice roll.
export function beginTurn(state: RunState): { state: RunState; events: readonly GameEvent[] } {
  const request = currentRequest(state.encounter);
  const covered = request !== undefined && covers(state, request);
  return {
    state: { ...state, encounter: { ...state.encounter, coveredByMastery: covered } },
    events: covered ? [{ type: 'requestCovered', turn: state.encounter.turn, request: request.type }] : [],
  };
}
