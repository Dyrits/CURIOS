// The line-up: the acts a turn scores, found automatically from the showing values, and its score.

import { doubleTakeHeld } from "./charms";
import type { CharmEvent } from "./events";
import { type Arrangement, arrangements } from "./line-up-search";
import { covers } from "./mastery";
import { currentRequest, fulfils } from "./request";
import { scoreLineUp } from "./scoring";
import type { DieIdentifier, RunState } from "./state";
import type { TraitEffect } from "./traits";
import type { ActKind } from "./tuning";
import { countings } from "./wild";

export type { Act, Arrangement } from "./line-up-search";

// A die taking part in an act, with the value it counts as.
export interface ActDie {
  readonly die: DieIdentifier;
  readonly value: number;
}

export interface ScoredAct {
  readonly act: ActKind;
  readonly dice: readonly ActDie[];
  // What the act is worth once the Charms have acted on it.
  readonly applause: number;
  readonly encore: number;
  // What it was worth before any Charm: its base and level, each die's face × power, its streak and its traits.
  readonly beforeCharms: { readonly applause: number; readonly encore: number };
  readonly level: number;
  // The preceding consecutive turns the act scored, each adding to its Encore; a Metronome die counts one more.
  readonly streak: number;
  // How many scorings this counts as toward the act's Mastery: one, and one more for each Etched face in it.
  readonly scorings: number;
}

export interface ScoredLineUp {
  // Its common name, such as Full house, or else its acts' names.
  readonly name: string;
  // Highest Applause × Encore first.
  readonly acts: readonly ScoredAct[];
  // The position in acts of the Lead act, which receives the hand-wide bonuses; there is none without acts.
  readonly lead: number | undefined;
  // The number of acts, multiplying the score.
  readonly ensemble: number;
  // Starts at 1 and multiplies the score once Charms change it.
  readonly eclat: number;
  readonly score: number;
  // What the Charms did, in the order the cascade tells it.
  readonly charmEvents: readonly CharmEvent[];
  // The trait effects that took part, in the order the cascade replays them.
  readonly traits: readonly TraitEffect[];
  // The dice a Jury rule muted, by the position in acts of the act they sit in.
  readonly muted: readonly { readonly act: number; readonly die: DieIdentifier }[];
}

// An arrangement scored with the state's levels, streaks and Charms, with what ranks it against the others.
interface Candidate {
  readonly lineUp: ScoredLineUp;
  // The sum of Applause × Encore over its acts, before the Ensemble.
  readonly total: number;
  readonly fulfilsRequest: boolean;
}

function candidate(state: RunState, arrangement: Arrangement): Candidate {
  const lineUp = scoreLineUp(state, arrangement);
  const request = currentRequest(state.encounter);
  return {
    lineUp,
    total: lineUp.acts.reduce((sum, act) => sum + act.applause * act.encore, 0),
    fulfilsRequest: request !== undefined && (state.encounter.claqued === true || fulfils(request, lineUp.acts, doubleTakeHeld(state))),
  };
}

const diceIn = (option: Candidate): number => option.lineUp.acts.reduce((sum, act) => sum + act.dice.length, 0);

// Every arrangement of the showing dice, best first: the highest sum of Applause × Encore with levels, streaks and Charms, ties favouring the request, then more dice.
function ranked(state: RunState): Candidate[] {
  return countings(state)
    .flatMap(arrangements)
    .map((arrangement) => candidate(state, arrangement))
    .sort((a, b) => b.total - a.total || Number(b.fulfilsRequest) - Number(a.fulfilsRequest) || diceIn(b) - diceIn(a));
}

// The line-up the showing dice would score if the turn were committed now: the best one, or the best answering the request once Fit was chosen.
export function previewLineUp(state: RunState): ScoredLineUp {
  const options = ranked(state);
  const chosen = state.encounter.fitted === true ? options.find((option) => option.fulfilsRequest) : undefined;
  const line = chosen ?? options[0];
  if (line === undefined) throw new Error("No dice show, so there is no line-up.");
  return line.lineUp;
}

// A switch on offer: to the best arrangement answering the request, or back to the best score.
export interface Fit {
  readonly toRequest: boolean;
  readonly lineUp: ScoredLineUp;
}

// Whether the line-up the dice would score now answers the turn's request: by the roll, by a Claque, or by Mastery held.
// A turn whose request the crowd does not ask is answered.
export function answersRequest(state: RunState): boolean {
  const request = currentRequest(state.encounter);
  if (request === undefined || state.encounter.claqued === true || covers(state, request)) return true;
  return fulfils(request, previewLineUp(state).acts, doubleTakeHeld(state));
}

// What Fit would switch to, offered only when the best line-up misses the request and an arrangement answers it.
// A request Mastery covers is answered already, so no Fit is offered.
export function previewFit(state: RunState): Fit | undefined {
  const request = currentRequest(state.encounter);
  if (request !== undefined && covers(state, request)) return undefined;
  const options = ranked(state);
  const best = options[0];
  const answering = options.find((option) => option.fulfilsRequest);
  if (best === undefined || answering === undefined || best.fulfilsRequest) return undefined;
  return state.encounter.fitted === true ? { toRequest: false, lineUp: best.lineUp } : { toRequest: true, lineUp: answering.lineUp };
}
