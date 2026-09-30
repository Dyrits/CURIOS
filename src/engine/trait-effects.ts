// What a committed turn's traits change in the run, and how the cascade tells them.

import { changeShowingFace } from './dice';
import type { GameEvent } from './events';
import type { ScoredLineUp } from './line-up';
import { drawFraction } from './random';
import type { RunState } from './state';
import type { TraitEffect } from './traits';

const told = ({ trait, die, act, effect }: TraitEffect): GameEvent =>
  act === undefined ? { type: 'traitTriggered', trait, die, effect } : { type: 'traitTriggered', trait, die, act, effect };

// The trait events of a scored line-up, in the order the cascade replays them: those building an act before it, the Steel faces before the Éclat, and the Frugal dice after the score.
export function traitEvents({ traits }: ScoredLineUp): {
  readonly building: (position: number) => readonly GameEvent[];
  readonly beforeEclat: readonly GameEvent[];
  readonly afterScore: readonly GameEvent[];
} {
  return {
    building: (position) => traits.filter(({ act }) => act === position).map(told),
    beforeEclat: traits.filter(({ trait }) => trait === 'steel').map(told),
    afterScore: traits.filter(({ trait }) => trait === 'frugal').map(told),
  };
}

// Pays the bouquets and Parasols the traits earned, and lets each Glass face that scored shatter, losing the Glass trait, by the chance the tuning gives.
export function settleTraits(state: RunState, { traits }: ScoredLineUp): { state: RunState; events: readonly GameEvent[] } {
  const bouquets = traits.reduce((sum, { effect }) => sum + ('bouquets' in effect ? effect.bouquets : 0), 0);
  const parasols = traits.reduce((sum, { effect }) => sum + ('parasols' in effect ? effect.parasols : 0), 0);
  let { generator, pool } = state;
  const events: GameEvent[] = [];
  for (const { trait, die } of traits) {
    if (trait !== 'glass') continue;
    const draw = drawFraction(generator);
    generator = draw.generator;
    if (draw.fraction >= state.tuning.traits.glassShatterChance) continue;
    pool = pool.map((candidate) =>
      candidate.id === die
        ? changeShowingFace(candidate, (face) => ({ ...face, traits: face.traits.filter((held) => held !== 'glass') }))
        : candidate,
    );
    events.push({ type: 'glassShattered', die });
  }
  return {
    state: {
      ...state,
      pool,
      generator,
      bouquets: state.bouquets + bouquets,
      parasols: state.parasols + parasols,
      encounter: parasols > 0 ? { ...state.encounter, sheltered: true } : state.encounter,
    },
    events,
  };
}
