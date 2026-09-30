// Answering pending choices: the only actions legal while one is open.

import type { PendingAnswer } from './actions';
import { conclude } from './encounter';
import { applied, placeDie, reviveDie, upgradeDie } from './pool';
import { fillSleeve } from './sleeves';
import type { PendingChoice, RunState } from './state';
import { rejected, type Step } from './step';

// Answers the first pending choice, then goes on to the next choice or, with none left, to the end of the turn.
export function answer(state: RunState, choices: readonly PendingChoice[], given: PendingAnswer): Step {
  const [choice, ...rest] = choices;
  if (choice === undefined) return rejected('outOfPhase');
  const resolved = resolve({ ...state, phase: { kind: 'pending', choices: rest } }, choice, given);
  if (resolved.kind === 'rejected') return resolved;
  const { phase } = resolved.state;
  if (phase.kind === 'pending' && phase.choices.length > 0) return resolved;
  return conclude(resolved.state, resolved.events);
}

// Resolves the choice on a state whose pending choices no longer include it, so that a new choice it opens comes first.
function resolve(state: RunState, choice: PendingChoice, given: PendingAnswer): Step {
  switch (choice.type) {
    case 'momentum':
      if (given.kind !== 'momentum') return rejected('wrongAnswer');
      return 'revive' in given ? reviveDie(state) : upgradeDie(state, given.upgrade);
    case 'fullPool': {
      if (given.kind !== 'fullPool') return rejected('wrongAnswer');
      if ('decline' in given) return applied(state, [{ type: 'rewardDeclined' }]);
      const gone = state.pool.find((die) => die.id === given.discard);
      if (gone === undefined) return rejected('dieNotInPool');
      const room = { ...state, pool: state.pool.filter((die) => die.id !== gone.id) };
      const placed = placeDie(room, choice.reward);
      return applied(placed.state, [{ type: 'dieDiscarded', die: gone.id }, ...placed.events]);
    }
    case 'fullSleeves':
      if (given.kind !== 'fullSleeves') return rejected('wrongAnswer');
      if ('letGo' in given) return applied(state, [{ type: 'rewardDeclined' }]);
      if (!Number.isInteger(given.replace) || given.replace < 0 || given.replace >= state.sleeves.length) {
        return rejected('noSuchSleeve');
      }
      return fillSleeve(state, given.replace, choice.item);
  }
}
