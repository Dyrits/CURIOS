// Scoring a line-up: each act's Applause and Encore, the Charms that act on them, the Lead act, the Ensemble and the Éclat, and the score they make.

import { shapeOf } from './acts';
import { doubleTakeHeld, triggersOf, type ActInfo, type Bonus, type DieContext, type LineUpInfo } from './charms';
import { power, showingValue } from './dice';
import type { CharmEvent } from './events';
import type { ActDie, ScoredAct, ScoredLineUp } from './line-up';
import type { Act } from './line-up-search';
import { lineUpName } from './naming';
import type { Curio, RunState } from './state';

const facesOf = (die: Curio): number => showingValue(die) * power(die);

// An act as the cascade builds it: its dice, and the Applause and Encore it has so far.
interface Staged {
  readonly scored: ScoredAct;
  readonly dice: readonly { readonly curio: Curio; readonly counted: ActDie }[];
  readonly info: ActInfo;
  applause: number;
  encore: number;
}

// How many Pairs an act counts as: a Pair one, and with Double Take an even-sized n of a kind of four or more n ÷ 2.
function pairsOf(act: ScoredAct['act'], doubleTake: boolean): number {
  const shape = shapeOf(act);
  if (shape.shape !== 'kind') return 0;
  if (shape.count === 2) return 1;
  return doubleTake && shape.count % 2 === 0 ? shape.count / 2 : 0;
}

// An act's Applause is its base times its level plus each die's face × power; its Encore is its base times its level plus a step per preceding turn it scored.
function stage({ tuning, actLevels, encounter }: RunState, { act, dice }: Act, doubleTake: boolean): Staged {
  const base = tuning.acts[act];
  const level = actLevels[act] ?? 1;
  const streak = encounter.streaks[act] ?? 0;
  const applause = base.applause * level + dice.reduce((sum, die) => sum + facesOf(die), 0);
  const encore = base.encore * level + tuning.streakEncore * streak;
  const counted = dice.map((curio) => ({ curio, counted: { die: curio.id, value: showingValue(curio) } }));
  const told = counted.map((die) => die.counted);
  return {
    scored: { act, dice: told, applause, encore, beforeCharms: { applause, encore }, level, streak },
    dice: counted,
    info: { act, dice: told, pairs: pairsOf(act, doubleTake) },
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

// The line-up these acts make with the state's levels, streaks and Charms, its acts from the highest worth before Charms down.
// Each act's dice trigger their Charms in slot order, retriggers repeating them, then its act Charms; then the hand-wide Charms add to the Lead act and the Éclat.
export function scoreLineUp(state: RunState, acts: readonly Act[]): ScoredLineUp {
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
    const told = { type: 'charmTriggered', slot, charm, act: index, ...(die === undefined ? {} : { die }) } as const;
    if (bonus.applause) {
      target.applause += bonus.applause;
      events.push({ ...told, effect: 'applause', count: bonus.applause });
    }
    if (bonus.encore) {
      target.encore += bonus.encore;
      events.push({ ...told, effect: 'encore', count: bonus.encore });
    }
  };

  let position = 0;
  staged.forEach((act, index) => {
    for (const { curio, counted } of act.dice) {
      const context: DieContext = { lineUp, act: act.info, die: counted, position };
      const triggerDie = (): void => {
        for (const { slot, charm, copies } of triggers) credit(index, slot, charm.id, charm.die?.(context, copies), counted.die);
      };
      triggerDie();
      for (const { slot, charm, copies } of triggers) {
        const again = charm.retrigger?.(context, copies) ?? 0;
        if (again <= 0) continue;
        events.push({ type: 'charmTriggered', slot, charm: charm.id, effect: 'retrigger', count: again, act: index, die: counted.die });
        for (let repeat = 0; repeat < again; repeat++) {
          act.applause += facesOf(curio);
          events.push({ type: 'dieScoredAgain', act: index, die: counted.die, applause: facesOf(curio) });
          triggerDie();
        }
      }
      position++;
    }
    for (const { slot, charm, copies } of triggers) credit(index, slot, charm.id, charm.act?.({ lineUp, act: act.info }, copies));
  });

  // The Éclat starts at 1, less what Whispers took, and the Charms then add to it and multiply it.
  let eclat = Math.max(MIN_ECLAT, 1 - state.encounter.eclatPenalty);
  for (const { slot, charm, copies } of triggers) {
    const effect = charm.hand?.(lineUp, copies);
    if (effect === undefined) continue;
    if (lead !== undefined) credit(lead, slot, charm.id, effect);
    if (effect.eclat) {
      eclat += effect.eclat;
      events.push({ type: 'charmTriggered', slot, charm: charm.id, effect: 'eclatAdded', count: effect.eclat });
    }
    if (effect.eclatMultiplier !== undefined && effect.eclatMultiplier !== 1) {
      eclat *= effect.eclatMultiplier;
      events.push({ type: 'charmTriggered', slot, charm: charm.id, effect: 'eclatMultiplied', count: effect.eclatMultiplier });
    }
  }

  const scored = staged.map(({ scored, applause, encore }): ScoredAct => ({ ...scored, applause, encore }));
  const ensemble = lineUp.acts.reduce((sum, { pairs }) => sum + Math.max(1, pairs), 0);
  const score = Math.floor(scored.reduce((sum, act) => sum + worth(act), 0) * ensemble * eclat);
  return { name: lineUpName(scored.map((act) => act.act)), acts: scored, lead, ensemble, eclat, score, charmEvents: events };
}
