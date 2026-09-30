// Answering pending choices: the only actions legal while one is open.

import type { PendingAnswer } from './actions';
import { conclude } from './encounter';
import { afterHeckle, payRansom, replaceCharm } from './charms';
import { applied, decayDie, grantDie, openChoice, placeDie, reviveDie, upgradeDie } from './pool';
import { fillSleeve } from './sleeves';
import { answerTrickSlot, gainTrick } from './tricks';
import { answerFavourChoice } from './taking-favours';
import type { PendingChoice, RunState } from './state';
import { rejected, type Step } from './step';

// Answers the first pending choice, then goes on to the next choice or, with none left, to the end of the turn.
export function answer(state: RunState, choices: readonly PendingChoice[], given: PendingAnswer): Step {
  const [choice, ...rest] = choices;
  if (choice === undefined) return rejected('outOfPhase');
  const { resume } = state.phase.kind === 'pending' ? state.phase : { resume: undefined };
  const waiting: RunState = { ...state, phase: { kind: 'pending', choices: rest, ...(resume === undefined ? {} : { resume }) } };
  const resolved = resolve(waiting, choice, given);
  if (resolved.kind === 'rejected') return resolved;
  const { phase } = resolved.state;
  if (phase.kind === 'defeat') return resolved;
  if (phase.kind === 'pending' && phase.choices.length > 0) return resolved;
  // A choice left at a round choice puts the run back there, and one left in an encounter goes on to the turn's end.
  if (resume !== undefined) return applied({ ...resolved.state, phase: resume }, resolved.events);
  return conclude(resolved.state, resolved.events);
}

// Resolves the choice on a state whose pending choices no longer include it, so that a new choice it opens comes first.
function resolve(state: RunState, choice: PendingChoice, given: PendingAnswer): Step {
  switch (choice.type) {
    case 'momentum':
      if (given.kind !== 'momentum') return rejected('wrongAnswer');
      return 'revive' in given ? reviveDie(state) : upgradeDie(state, given.upgrade);
    case 'heckle':
      if (given.kind !== 'heckle') return rejected('wrongAnswer');
      return afterHeckle('ransom' in given ? payRansom(state) : decayDie(state, given.die));
    case 'fullPool': {
      if (given.kind !== 'fullPool') return rejected('wrongAnswer');
      if ('decline' in given) return applied(state, [{ type: 'rewardDeclined' }]);
      const gone = state.pool.find((die) => die.id === given.discard);
      if (gone === undefined) return rejected('dieNotInPool');
      const room = { ...state, pool: state.pool.filter((die) => die.id !== gone.id) };
      const placed = placeDie(room, choice.reward);
      return applied(placed.state, [{ type: 'dieDiscarded', die: gone.id }, ...placed.events]);
    }
    case 'ovation':
      return given.kind === 'ovation' ? takeOvation(state, choice, given.take) : rejected('wrongAnswer');
    case 'trick':
      if (given.kind !== 'trick') return rejected('wrongAnswer');
      return choice.options.includes(given.take) ? gainTrick(state, given.take) : rejected('wrongAnswer');
    case 'trickSlot':
      if (given.kind !== 'trickSlot') return rejected('wrongAnswer');
      return answerTrickSlot(state, choice.trick, 'decline' in given ? undefined : given.replace);
    case 'alteration':
    case 'actLevel':
    case 'dieUpgrade':
      return answerFavourChoice(state, choice, given);
    case 'charmSlot':
      if (given.kind !== 'charmSlot') return rejected('wrongAnswer');
      if ('decline' in given) return applied(state, [{ type: 'charmLetGo', charm: choice.charm }]);
      return replaceCharm(state, given.replace, choice.charm);
    case 'fullSleeves':
      if (given.kind !== 'fullSleeves') return rejected('wrongAnswer');
      if ('letGo' in given) return applied(state, [{ type: 'rewardDeclined' }]);
      if (!Number.isInteger(given.replace) || given.replace < 0 || given.replace >= state.sleeves.length) {
        return rejected('noSuchSleeve');
      }
      return fillSleeve(state, given.replace, choice.item);
  }
}

// The Ovation's prize: bouquets go on the bill, a new D6 joins the pool (through the full-pool rule), or two die upgrades follow as choices.
function takeOvation(state: RunState, choice: Extract<PendingChoice, { type: 'ovation' }>, take: 'bouquets' | 'die' | 'upgrades'): Step {
  switch (take) {
    case 'bouquets': {
      const line = { source: 'ovation', bouquets: state.tuning.ovationBouquets } as const;
      const encounter = { ...state.encounter, earned: [...(state.encounter.earned ?? []), line] };
      return applied({ ...state, encounter }, []);
    }
    case 'die':
      return grantDie(state, 6);
    case 'upgrades':
      if (!choice.canUpgrade) return rejected('wrongAnswer');
      return applied(openChoice(openChoice(state, { type: 'dieUpgrade' }), { type: 'dieUpgrade' }), []);
  }
}
