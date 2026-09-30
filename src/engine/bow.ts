// What reaching the goal early gives: the Bow's pay and Word of mouth, the last turn a Curtain call plays, and the Ovation a clean performance earns.

import type { Encounter, RunState } from './state';

// The last turn a Curtain call plays: the last request's, so that Another Hand's extra turn is not a free roll after the curtain.
export const curtainEnd = ({ requests, turns }: Encounter): number => Math.min(requests.length, turns);

export interface BowRewards {
  readonly turnsLeft: number;
  readonly pay: number;
  readonly wordOfMouth: number;
}

// What a Bow now would give: the pay for each turn left, and the score the next encounter played starts with, larger the closer the Bow is to the goal.
export function bowRewards({ encounter, tuning }: RunState): BowRewards {
  const turnsLeft = Math.max(0, encounter.turns - encounter.turn);
  return {
    turnsLeft,
    pay: turnsLeft * tuning.bowPerTurn,
    wordOfMouth: Math.floor((encounter.goal * encounter.goal) / (4 * Math.max(1, encounter.score))),
  };
}

// An Ovation needs every request of the encounter played and each fulfilled or warded, and never follows a Bow.
export function ovationEarned(encounter: Encounter): boolean {
  if (encounter.bowed === true) return false;
  const played = encounter.requests.slice(0, curtainEnd(encounter));
  return played.length > 0 && played.every((request) => request.result === 'fulfilled' || request.result === 'warded');
}
