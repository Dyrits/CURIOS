// The Sleeves: each holds one Alteration or a Claque until it is used, before commitment, during a turn of an encounter.

import { ALTERATIONS, type AlterationIdentifier } from './alterations';
import type { GameEvent } from './events';
import { applied, openChoice } from './pool';
import { currentRequest } from './request';
import type { Curio, RunState } from './state';
import { rejected, type Applied, type Step } from './step';

export type { AlterationIdentifier } from './alterations';

// What a Sleeve holds: an Alteration used on chosen dice, or a Claque that fulfils the turn's request.
export type SleeveItem = AlterationIdentifier | 'claque';

const emptied = (state: RunState, sleeve: number): readonly (SleeveItem | null)[] =>
  state.sleeves.map((held, index) => (index === sleeve ? null : held));

// Uses the Alteration in a Sleeve on the showing faces of the chosen dice.
export function useAlteration(state: RunState, sleeve: number, chosen: readonly number[]): Step {
  const item = state.sleeves[sleeve];
  if (item === undefined || item === null) return rejected('sleeveEmpty');
  if (item === 'claque') return rejected('notAnAlteration');
  const rule = ALTERATIONS[item];
  if (chosen.length < rule.dice.min || chosen.length > rule.dice.max) return rejected('wrongDiceCount');
  if (new Set(chosen).size < chosen.length) return rejected('dieChosenTwice');
  const dice: Curio[] = [];
  for (const id of chosen) {
    const die = state.pool.find((candidate) => candidate.id === id);
    if (die === undefined) return rejected('dieNotInPool');
    dice.push(die);
  }
  const changed = rule.change(dice);
  return applied(
    {
      ...state,
      pool: state.pool.map((die) => changed.find((candidate) => candidate.id === die.id) ?? die),
      sleeves: emptied(state, sleeve),
      tally: { ...state.tally, alterationsUsed: state.tally.alterationsUsed + 1 },
    },
    [{ type: 'alterationUsed', sleeve, alteration: item, dice: chosen }],
  );
}

// Uses the Claque in a Sleeve: the turn's request counts as fulfilled whatever the line-up, unless Mastery covers it already.
export function useClaque(state: RunState, sleeve: number): Step {
  const item = state.sleeves[sleeve];
  if (item === undefined || item === null) return rejected('sleeveEmpty');
  if (item !== 'claque') return rejected('notAClaque');
  const { encounter } = state;
  if (currentRequest(encounter) === undefined) return rejected('noRequest');
  if (encounter.claqued === true) return rejected('claqueSpent');
  if (encounter.coveredByMastery === true) return rejected('requestCovered');
  // V11 counts a Claque among the Alterations used, for Fortune Teller.
  const tally = { ...state.tally, alterationsUsed: state.tally.alterationsUsed + 1 };
  return applied({ ...state, tally, sleeves: emptied(state, sleeve), encounter: { ...encounter, claqued: true } }, [
    { type: 'claqueUsed', sleeve },
  ]);
}

// An item arriving goes into the first empty Sleeve, or asks which item to replace when both Sleeves are full.
export function receiveSleeveItem(state: RunState, item: SleeveItem): Applied {
  const sleeve = state.sleeves.indexOf(null);
  if (sleeve < 0) return applied(openChoice(state, { type: 'fullSleeves', item }), []);
  return fillSleeve(state, sleeve, item);
}

// The state with the item in the Sleeve, its former item, if any, gone.
export const withSleeveItem = (state: RunState, sleeve: number, item: SleeveItem): RunState => ({
  ...state,
  sleeves: state.sleeves.map((held, index) => (index === sleeve ? item : held)),
});

// Puts the item in the Sleeve, its former item, if any, gone, and tells it.
export function fillSleeve(state: RunState, sleeve: number, item: SleeveItem): Applied {
  const former = state.sleeves[sleeve];
  const events: GameEvent[] = [
    ...(former === undefined || former === null ? [] : [{ type: 'sleeveItemDiscarded', sleeve, item: former } as const]),
    { type: 'sleeveFilled', sleeve, item },
  ];
  return applied(withSleeveItem(state, sleeve, item), events);
}
