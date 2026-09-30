// Momentum: what a turn pays when every die scores.

import { LARGEST_SIZE, size } from './dice';
import type { GameEvent } from './events';
import type { ScoredLineUp } from './line-up';
import { openChoice } from './pool';
import type { RunState } from './state';
import { carriesDieTrait } from './traits';

// Momentum comes once per turn, after the turn is scored, when every die of the pool took part in an act; an Eager die counts as taking part when left out.
// It offers an upgrade or a revival, whichever is possible, and pays bouquets when neither is.
export function momentum(
  state: RunState,
  lineUp: ScoredLineUp,
): { readonly state: RunState; readonly events: readonly GameEvent[] } {
  const scoring = new Set(lineUp.acts.flatMap((act) => act.dice.map(({ die }) => die)));
  if (state.pool.length === 0 || !state.pool.every((die) => scoring.has(die.id) || carriesDieTrait(die, 'eager'))) return { state, events: [] };

  const canUpgrade = state.pool.some((die) => size(die) < LARGEST_SIZE);
  const canRevive = state.removed.length > 0;
  const triggered: GameEvent = { type: 'momentumTriggered' };
  if (canUpgrade || canRevive) {
    return { state: openChoice(state, { type: 'momentum', canUpgrade, canRevive }), events: [triggered] };
  }
  const bouquets = state.tuning.momentumBouquets;
  return {
    state: { ...state, bouquets: state.bouquets + bouquets },
    events: [triggered, { type: 'bouquetsGained', source: 'momentum', bouquets }],
  };
}
