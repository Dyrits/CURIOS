// The line-up: the acts a turn scores, found automatically from the showing values, and its score.

import { power, showingValue } from './dice';
import { arrangements, type Act, type Arrangement } from './line-up-search';
import { lineUpName } from './naming';
import { fulfils } from './request';
import type { DieId, RunState } from './state';
import type { ActKind, Tuning } from './tuning';

// A die taking part in an act, with the value it counts as.
export interface ActDie {
  readonly die: DieId;
  readonly value: number;
}

export interface ScoredAct {
  readonly act: ActKind;
  readonly dice: readonly ActDie[];
  readonly applause: number;
  readonly encore: number;
}

export interface ScoredLineUp {
  // Its common name, such as Full house, or else its acts' names.
  readonly name: string;
  // Highest Applause × Encore first.
  readonly acts: readonly ScoredAct[];
  // The number of acts, multiplying the score.
  readonly ensemble: number;
  readonly score: number;
}

function scoreAct(tuning: Tuning, { act, dice }: Act): ScoredAct {
  const base = tuning.acts[act];
  const faces = dice.reduce((sum, die) => sum + showingValue(die) * power(die), 0);
  return {
    act,
    dice: dice.map((die) => ({ die: die.id, value: showingValue(die) })),
    applause: base.applause + faces,
    encore: base.encore,
  };
}

const worth = (act: ScoredAct): number => act.applause * act.encore;

// An arrangement scored, with what ranks it against the others.
interface Candidate {
  readonly lineUp: ScoredLineUp;
  // The sum of Applause × Encore over its acts, before the Ensemble.
  readonly total: number;
  readonly fulfilsRequest: boolean;
}

function candidate(state: RunState, arrangement: Arrangement): Candidate {
  const acts = arrangement.map((act) => scoreAct(state.tuning, act)).sort((a, b) => worth(b) - worth(a));
  const total = acts.reduce((sum, act) => sum + worth(act), 0);
  const ensemble = acts.length;
  const { request } = state.encounter;
  return {
    lineUp: { name: lineUpName(acts.map((act) => act.act)), acts, ensemble, score: total * ensemble },
    total,
    fulfilsRequest: request !== undefined && fulfils(request, acts),
  };
}

const diceIn = (option: Candidate): number => option.lineUp.acts.reduce((sum, act) => sum + act.dice.length, 0);

// Every arrangement of the showing dice, best first: the highest sum of Applause × Encore, ties favouring the request, then more dice.
function ranked(state: RunState): Candidate[] {
  return arrangements(state.pool)
    .map((arrangement) => candidate(state, arrangement))
    .sort(
      (a, b) =>
        b.total - a.total || Number(b.fulfilsRequest) - Number(a.fulfilsRequest) || diceIn(b) - diceIn(a),
    );
}

// The line-up the showing dice would score if the turn were committed now: the best one, or the best answering the request once Fit was chosen.
export function previewLineUp(state: RunState): ScoredLineUp {
  const options = ranked(state);
  const chosen = state.encounter.fitted === true ? options.find((option) => option.fulfilsRequest) : undefined;
  const line = chosen ?? options[0];
  if (line === undefined) throw new Error('No dice show, so there is no line-up.');
  return line.lineUp;
}

// A switch on offer: to the best arrangement answering the request, or back to the best score.
export interface Fit {
  readonly toRequest: boolean;
  readonly lineUp: ScoredLineUp;
}

// What Fit would switch to, offered only when the best line-up misses the request and an arrangement answers it.
export function previewFit(state: RunState): Fit | undefined {
  const options = ranked(state);
  const best = options[0];
  const answering = options.find((option) => option.fulfilsRequest);
  if (best === undefined || answering === undefined || best.fulfilsRequest) return undefined;
  return state.encounter.fitted === true
    ? { toRequest: false, lineUp: best.lineUp }
    : { toRequest: true, lineUp: answering.lineUp };
}
