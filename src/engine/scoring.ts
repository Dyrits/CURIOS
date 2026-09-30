// Scoring a line-up: each act's Applause and Encore, the Lead act, the Ensemble and the Éclat, and the score they make.

import { power, showingValue } from './dice';
import type { ScoredAct, ScoredLineUp } from './line-up';
import type { Act } from './line-up-search';
import { lineUpName } from './naming';
import type { RunState } from './state';

// An act's Applause is its base times its level plus each die's face × power; its Encore is its base times its level plus a step per preceding turn it scored.
function scoreAct({ tuning, actLevels, encounter }: RunState, { act, dice }: Act): ScoredAct {
  const base = tuning.acts[act];
  const level = actLevels[act] ?? 1;
  const streak = encounter.streaks[act] ?? 0;
  const faces = dice.reduce((sum, die) => sum + showingValue(die) * power(die), 0);
  return {
    act,
    dice: dice.map((die) => ({ die: die.id, value: showingValue(die) })),
    applause: base.applause * level + faces,
    encore: base.encore * level + tuning.streakEncore * streak,
    level,
    streak,
  };
}

// The Éclat never falls to nothing, however many Whispers.
const MIN_ECLAT = 0.1;

const worth = (act: ScoredAct): number => act.applause * act.encore;

// The first act of the highest worth, before any Charm.
function leadOf(acts: readonly ScoredAct[]): number | undefined {
  let lead: number | undefined;
  acts.forEach((act, index) => {
    const leading = lead === undefined ? undefined : acts[lead];
    if (leading === undefined || worth(act) > worth(leading)) lead = index;
  });
  return lead;
}

// The line-up these acts make with the state's levels and streaks, its acts from the highest worth down.
export function scoreLineUp(state: RunState, acts: readonly Act[]): ScoredLineUp {
  const scored = acts.map((act) => scoreAct(state, act)).sort((a, b) => worth(b) - worth(a));
  const ensemble = scored.length;
  // The Éclat starts at 1, less what Whispers took.
  const eclat = Math.max(MIN_ECLAT, 1 - state.encounter.eclatPenalty);
  const score = Math.floor(scored.reduce((sum, act) => sum + worth(act), 0) * ensemble * eclat);
  return { name: lineUpName(scored.map((act) => act.act)), acts: scored, lead: leadOf(scored), ensemble, eclat, score };
}
