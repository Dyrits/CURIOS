// Scoring a line-up: each act's Applause and Encore, the Lead act, the Ensemble and the Éclat, and the score they make.

import { SMALLEST_SIZE, power, showingFace, size } from './dice';
import type { ScoredAct, ScoredLineUp } from './line-up';
import type { Act } from './line-up-search';
import { lineUpName } from './naming';
import type { RunState } from './state';
import { activeFaceTraits, carriesDieTrait, isMuted, type TraitEffect } from './traits';

interface ScoredWithEffects {
  readonly scored: ScoredAct;
  readonly effects: readonly Omit<TraitEffect, 'act'>[];
}

// An act's Applause is its base times its level plus each die's face × power and the Applause its traits add.
// Its Encore is its base times its level plus a step per preceding turn it scored and the Encore its traits add, doubled by each Glass face.
// A muted die adds nothing and triggers no trait.
function scoreAct({ tuning, actLevels, encounter }: RunState, { act, dice }: Act): ScoredWithEffects {
  const traits = tuning.traits;
  const base = tuning.acts[act];
  const level = actLevels[act] ?? 1;
  const effects: Omit<TraitEffect, 'act'>[] = [];
  const metronome = (encounter.streaks[act] ?? 0) > 0 ? dice.find(({ die }) => carriesDieTrait(die, 'metronome')) : undefined;
  const streak = (encounter.streaks[act] ?? 0) + (metronome === undefined ? 0 : traits.metronome);
  if (metronome !== undefined) effects.push({ trait: 'metronome', die: metronome.die.id, effect: { streak: traits.metronome } });

  let applause = base.applause * level;
  let encore = base.encore * level + tuning.streakEncore * streak;
  let encoreTimes = 1;
  let scorings = 1;
  for (const { die, value } of dice) {
    if (isMuted(encounter, showingFace(die))) continue;
    applause += value * power(die);
    const trigger = (trait: TraitEffect['trait'], effect: TraitEffect['effect']) => effects.push({ trait, die: die.id, effect });
    if (carriesDieTrait(die, 'weathered') && size(die) === SMALLEST_SIZE) {
      applause += traits.weathered;
      trigger('weathered', { applause: traits.weathered });
    }
    const tricks = encounter.trickTargets?.[die.id] ?? 0;
    if (carriesDieTrait(die, 'tempered') && tricks > 0) {
      applause += traits.tempered * tricks;
      trigger('tempered', { applause: traits.tempered * tricks });
    }
    for (const trait of activeFaceTraits(encounter, die)) {
      switch (trait) {
        case 'bright':
          applause += traits.bright;
          trigger(trait, { applause: traits.bright });
          break;
        case 'fervent':
          encore += traits.fervent;
          trigger(trait, { encore: traits.fervent });
          break;
        case 'glass':
          encoreTimes *= traits.glass;
          trigger(trait, { encoreTimes: traits.glass });
          break;
        case 'gilded':
          trigger(trait, { bouquets: traits.gilded });
          break;
        case 'etched':
          scorings += 1;
          break;
        case 'wild':
        case 'steel':
        case 'sheltering':
          break;
      }
    }
  }
  const scored: ScoredAct = {
    act,
    dice: dice.map(({ die, value }) => ({ die: die.id, value })),
    applause,
    encore: encore * encoreTimes,
    level,
    streak,
    scorings,
  };
  return { scored, effects };
}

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
// The traits that took part are told in the order the cascade replays them: those that build each act, Sheltering's Parasol, then the Steel faces of dice left out and the Frugal dice left out.
export function scoreLineUp(state: RunState, acts: readonly Act[]): ScoredLineUp {
  const { pool, encounter, tuning } = state;
  const results = acts
    .map((act) => ({ dice: act.dice, ...scoreAct(state, act) }))
    .sort((a, b) => worth(b.scored) - worth(a.scored));
  const scored = results.map((result) => result.scored);
  const effects: TraitEffect[] = results.flatMap((result, act) => result.effects.map((effect) => ({ ...effect, act })));

  // The first Sheltering face that scores grants its Parasol, unless one did already this encounter.
  if (encounter.sheltered !== true) {
    for (const [act, { dice }] of results.entries()) {
      const sheltering = dice.find(({ die }) => activeFaceTraits(encounter, die).includes('sheltering'));
      if (sheltering === undefined) continue;
      effects.push({ trait: 'sheltering', die: sheltering.die.id, act, effect: { parasols: tuning.traits.sheltering } });
      break;
    }
  }

  const scoring = new Set(acts.flatMap(({ dice }) => dice.map(({ die }) => die.id)));
  const leftOut = pool.filter((die) => !scoring.has(die.id));
  let eclat = 1;
  for (const die of leftOut.filter((candidate) => activeFaceTraits(encounter, candidate).includes('steel'))) {
    eclat *= tuning.traits.steel;
    effects.push({ trait: 'steel', die: die.id, effect: { eclatTimes: tuning.traits.steel } });
  }
  for (const die of leftOut.filter((candidate) => carriesDieTrait(candidate, 'frugal'))) {
    effects.push({ trait: 'frugal', die: die.id, effect: { bouquets: tuning.traits.frugal } });
  }

  const ensemble = scored.length;
  const score = Math.floor(scored.reduce((sum, act) => sum + worth(act), 0) * ensemble * eclat);
  return {
    name: lineUpName(scored.map((act) => act.act)),
    acts: scored,
    lead: leadOf(scored),
    ensemble,
    eclat,
    score,
    traits: effects,
  };
}
