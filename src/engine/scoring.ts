// Scoring a line-up: each act's Applause and Encore with the traits that build it, the Charms that act on them, the Lead act, the Ensemble and the Éclat, and the score they make.

import { shapeOf } from "./acts";
import { type ActInfo, type Bonus, copiesHeld, type DieContext, doubleTakeHeld, type LineUpInfo, triggersOf } from "./charms";
import { power, SMALLEST_SIZE, showingFace, size } from "./dice";
import type { CharmEvent } from "./events";
import type { ActDie, ScoredAct, ScoredLineUp } from "./line-up";
import type { Act, Counted } from "./line-up-search";
import { lineUpName } from "./naming";
import type { DieIdentifier, RunState } from "./state";
import { activeFaceTraits, carriesDieTrait, isMuted, type TraitEffect } from "./traits";

// What a die adds to its act's Applause each time it scores: the value it counts as times its power, doubled by Improvisation when a Trick targeted the die this turn, or nothing when its face is muted.
const facesOf = ({ encounter, ...state }: RunState, { die, value }: Counted): number => {
  if (isMuted(encounter, showingFace(die))) return 0;
  const improvised = (encounter.tricked ?? []).includes(die.id) && copiesHeld({ ...state, encounter }, "improvisation") > 0;
  return value * power(die) * (improvised ? 2 : 1);
};

// An act as the cascade builds it: its dice, the trait effects that built it, and the Applause and Encore it has so far.
interface Staged {
  readonly scored: ScoredAct;
  readonly dice: readonly { readonly counted: Counted; readonly told: ActDie }[];
  readonly info: ActInfo;
  readonly effects: readonly Omit<TraitEffect, "act">[];
  readonly muted: readonly DieIdentifier[];
  applause: number;
  encore: number;
}

// How many Pairs an act counts as: a Pair one, and with Double Take an even-sized n of a kind of four or more n ÷ 2.
function pairsOf(act: ScoredAct["act"], doubleTake: boolean): number {
  const shape = shapeOf(act);
  if (shape.shape !== "kind") return 0;
  if (shape.count === 2) return 1;
  return doubleTake && shape.count % 2 === 0 ? shape.count / 2 : 0;
}

// An act's Applause is its base times its level plus each die's face × power and the Applause its traits add.
// Its Encore is its base times its level plus a step per preceding turn it scored and the Encore its traits add, doubled by each Glass face.
// A muted die adds nothing and triggers no trait.
// This is the act before any Charm acts on it.
function stage(state: RunState, { act, dice }: Act, doubleTake: boolean): Staged {
  const { tuning, actLevels, encounter } = state;
  const traits = tuning.traits;
  const base = tuning.acts[act];
  const level = actLevels[act] ?? 1;
  const effects: Omit<TraitEffect, "act">[] = [];
  const muted: DieIdentifier[] = [];
  const metronome = (encounter.streaks[act] ?? 0) > 0 ? dice.find(({ die }) => carriesDieTrait(die, "metronome")) : undefined;
  const streak = (encounter.streaks[act] ?? 0) + (metronome === undefined ? 0 : traits.metronome);
  if (metronome !== undefined) effects.push({ trait: "metronome", die: metronome.die.id, effect: { streak: traits.metronome } });

  // The Flint halves the base Applause and Encore, rounding up, before the streak's step is added.
  const flint = encounter.rule === "flint" ? tuning.jury.flintBase : 1;
  let applause = Math.ceil(base.applause * level * flint);
  let encore = Math.ceil(base.encore * level * flint) + tuning.streakEncore * streak;
  let encoreTimes = 1;
  let scorings = 1;
  for (const counted of dice) {
    const { die } = counted;
    if (isMuted(encounter, showingFace(die))) {
      muted.push(die.id);
      continue;
    }
    applause += facesOf(state, counted);
    const trigger = (trait: TraitEffect["trait"], effect: TraitEffect["effect"]) => effects.push({ trait, die: die.id, effect });
    if (carriesDieTrait(die, "weathered") && size(die) === SMALLEST_SIZE) {
      applause += traits.weathered;
      trigger("weathered", { applause: traits.weathered });
    }
    const tricks = encounter.trickTargets?.[die.id] ?? 0;
    if (carriesDieTrait(die, "tempered") && tricks > 0) {
      applause += traits.tempered * tricks;
      trigger("tempered", { applause: traits.tempered * tricks });
    }
    for (const trait of activeFaceTraits(encounter, die)) {
      switch (trait) {
        case "bright":
          applause += traits.bright;
          trigger(trait, { applause: traits.bright });
          break;
        case "fervent":
          encore += traits.fervent;
          trigger(trait, { encore: traits.fervent });
          break;
        case "glass":
          encoreTimes *= traits.glass;
          trigger(trait, { encoreTimes: traits.glass });
          break;
        case "gilded":
          trigger(trait, { bouquets: traits.gilded });
          break;
        case "etched":
          scorings += 1;
          break;
        case "wild":
        case "steel":
        case "sheltering":
          break;
      }
    }
  }
  encore *= encoreTimes;

  const counted = dice.map((die) => ({ counted: die, told: { die: die.die.id, value: die.value } }));
  const told = counted.map((die) => die.told);
  return {
    scored: { act, dice: told, applause, encore, beforeCharms: { applause, encore }, level, streak, scorings },
    dice: counted,
    info: { act, dice: told, pairs: pairsOf(act, doubleTake) },
    effects,
    muted,
    applause,
    encore,
  };
}

// The Éclat never falls to nothing, however many Whispers.
const MIN_ECLAT = 0.1;

const worth = (act: { readonly applause: number; readonly encore: number }): number => act.applause * act.encore;

// The first act of the highest worth, before any Charm.
function leadOf(acts: readonly Staged[]): number | undefined {
  let lead: number | undefined;
  acts.forEach((act, index) => {
    const leading = lead === undefined ? undefined : acts[lead];
    if (leading === undefined || worth(act.scored) > worth(leading.scored)) lead = index;
  });
  return lead;
}

// The line-up these acts make with the state's levels, streaks, traits and Charms, its acts from the highest worth before Charms down.
// Each act is built with its traits; its dice then trigger their Charms in slot order, retriggers repeating them, then its act Charms; then the hand-wide Charms add to the Lead act and the Éclat.
// The Éclat starts at 1 less what Whispers took, the Charms add to it and multiply it in slot order, then each Steel face left out multiplies it.
// The traits that took part are told in the order the cascade replays them: those that build each act, Sheltering's Parasol, then the Steel faces and the Frugal dice left out.
export function scoreLineUp(state: RunState, acts: readonly Act[]): ScoredLineUp {
  const { pool, encounter, tuning } = state;
  const doubleTake = doubleTakeHeld(state);
  const staged = acts.map((act) => stage(state, act, doubleTake)).sort((a, b) => worth(b.scored) - worth(a.scored));
  const lead = leadOf(staged);
  const lineUp: LineUpInfo = {
    state,
    acts: staged.map(({ info }) => info),
    pairs: staged.reduce((sum, { info }) => sum + info.pairs, 0),
  };
  const triggers = triggersOf(state);
  const events: CharmEvent[] = [];

  // Adds a Charm's bonus to an act, telling each part of it.
  const credit = (index: number, slot: number, charm: string, bonus: Bonus | undefined, die?: number): void => {
    const target = staged[index];
    if (target === undefined || bonus === undefined) return;
    const told = { type: "charmTriggered", slot, charm, act: index, ...(die === undefined ? {} : { die }) } as const;
    if (bonus.applause) {
      target.applause += bonus.applause;
      events.push({ ...told, effect: "applause", count: bonus.applause });
    }
    if (bonus.encore) {
      target.encore += bonus.encore;
      events.push({ ...told, effect: "encore", count: bonus.encore });
    }
  };

  let position = 0;
  staged.forEach((act, index) => {
    for (const { counted, told } of act.dice) {
      if (act.muted.includes(told.die)) {
        position++;
        continue;
      }
      const context: DieContext = { lineUp, act: act.info, die: told, position };
      const triggerDie = (): void => {
        for (const { slot, charm, copies, memory } of triggers) credit(index, slot, charm.id, charm.die?.(context, copies, memory), told.die);
      };
      triggerDie();
      for (const { slot, charm, copies, memory } of triggers) {
        const again = charm.retrigger?.(context, copies, memory) ?? 0;
        if (again <= 0) continue;
        events.push({ type: "charmTriggered", slot, charm: charm.id, effect: "retrigger", count: again, act: index, die: told.die });
        const applause = facesOf(state, counted);
        for (let repeat = 0; repeat < again; repeat++) {
          act.applause += applause;
          events.push({ type: "dieScoredAgain", act: index, die: told.die, applause });
          triggerDie();
        }
      }
      position++;
    }
    for (const { slot, charm, copies, memory } of triggers) credit(index, slot, charm.id, charm.act?.({ lineUp, act: act.info }, copies, memory));
  });

  let eclat = Math.max(MIN_ECLAT, 1 - encounter.eclatPenalty);
  for (const { slot, charm, copies, memory } of triggers) {
    const effect = charm.hand?.(lineUp, copies, memory);
    if (effect === undefined) continue;
    if (lead !== undefined) credit(lead, slot, charm.id, effect);
    if (effect.eclat) {
      eclat += effect.eclat;
      events.push({ type: "charmTriggered", slot, charm: charm.id, effect: "eclatAdded", count: effect.eclat });
    }
    if (effect.eclatMultiplier !== undefined && effect.eclatMultiplier !== 1) {
      eclat *= effect.eclatMultiplier;
      events.push({ type: "charmTriggered", slot, charm: charm.id, effect: "eclatMultiplied", count: effect.eclatMultiplier });
    }
  }

  const effects: TraitEffect[] = staged.flatMap((act, index) => act.effects.map((effect) => ({ ...effect, act: index })));

  // The first Sheltering face that scores grants its Parasol, unless one did already this encounter.
  if (encounter.sheltered !== true) {
    for (const [index, { dice }] of staged.entries()) {
      const sheltering = dice.find(({ counted }) => activeFaceTraits(encounter, counted.die).includes("sheltering"));
      if (sheltering === undefined) continue;
      effects.push({ trait: "sheltering", die: sheltering.told.die, act: index, effect: { parasols: tuning.traits.sheltering } });
      break;
    }
  }

  const scoring = new Set(acts.flatMap(({ dice }) => dice.map(({ die }) => die.id)));
  const leftOut = pool.filter((die) => !scoring.has(die.id));
  for (const die of leftOut.filter((candidate) => activeFaceTraits(encounter, candidate).includes("steel"))) {
    eclat *= tuning.traits.steel;
    effects.push({ trait: "steel", die: die.id, effect: { eclatTimes: tuning.traits.steel } });
  }
  for (const die of leftOut.filter((candidate) => carriesDieTrait(candidate, "frugal"))) {
    effects.push({ trait: "frugal", die: die.id, effect: { bouquets: tuning.traits.frugal } });
  }

  const scored = staged.map(({ scored, applause, encore }): ScoredAct => ({ ...scored, applause, encore }));
  const ensemble = lineUp.acts.reduce((sum, { pairs }) => sum + Math.max(1, pairs), 0);
  const score = Math.floor(scored.reduce((sum, act) => sum + worth(act), 0) * ensemble * eclat);
  return {
    name: lineUpName(scored.map((act) => act.act)),
    acts: scored,
    lead,
    ensemble,
    eclat,
    score,
    charmEvents: events,
    traits: effects,
    muted: staged.flatMap((act, index) => act.muted.map((die) => ({ act: index, die }))),
  };
}
