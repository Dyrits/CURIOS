// Taking a Favour: skipping a round for it, its effects, and the answers to the choices some of them open.

import type { PendingAnswer } from './actions';
import { ALTERATION_IDS } from './alterations';
import { LARGEST_SIZE, size } from './dice';
import type { GameEvent } from './events';
import { favourCatalogue, type FavourIdentifier } from './favours';
import { drawJuryRule, type RuleIdentifier } from './jury';
import { applied, grantDie, openChoice, upgradeDie } from './pool';
import { drawFraction, type Generator } from './random';
import { goalOf, openRound } from './round';
import { withSleeveItem } from './sleeves';
import type { PendingChoice, RoundChoice, RunState } from './state';
import { rejected, type Applied, type Step } from './step';
import type { ActKind } from './tuning';

// Skips the round for its Favour: the round's encounters, bounty and shop are forgone, and the next round opens.
// Nothing the last encounter carried forward is touched, so Word of mouth survives a skip.
export function skipRound(state: RunState, phase: RoundChoice): Step {
  const { favour } = phase;
  if (favour === undefined) return rejected('unskippableRound');
  const next = openRound(state, state.round + 1);
  // An encore of favour doubles the next Favour taken; it does not double itself, and a doubling still waiting stays so.
  const times = state.favourDoubled && favour !== 'encore' ? 2 : 1;
  const skipped = {
    ...next.state,
    favourDoubled: state.favourDoubled && favour === 'encore',
    tally: { ...state.tally, roundsSkipped: state.tally.roundsSkipped + 1 },
  };
  let taken: Applied = applied(skipped, [{ type: 'roundSkipped', round: state.round, favour }]);
  for (let count = 0; count < times; count++) {
    const granted = grant(taken.state, favour);
    taken = applied(granted.state, [...taken.events, ...granted.events]);
  }
  // The offers may have changed since they were told, when the Favour redrew the Jury offered in the round just opened.
  const offered = taken.state.phase.kind === 'roundChoice' ? taken.state.phase.offers : undefined;
  const told = next.events.map((event) => (event.type === 'roundOffered' && offered !== undefined ? { ...event, offers: offered } : event));
  return applied(taken.state, [...taken.events, ...told]);
}

// When the round on offer is the Jury's own, its offer takes the rule just drawn, and the goal the rule sets (The Wall doubles it).
function withRuleOnOffer(state: RunState, rule: RuleIdentifier): RunState {
  const { phase, round, tuning } = state;
  if (phase.kind !== 'roundChoice' || round !== state.cycle.juryRound) return state;
  const offers = phase.offers.map((offer) => (offer.kind === 'jury' ? { ...offer, rule, goal: goalOf(round, offer.kind, tuning, rule) } : offer));
  return { ...state, phase: { ...phase, offers } };
}

// Draws distinct items at random, each remaining one equally likely.
function drawDistinct<T>(items: readonly T[], count: number, generator: Generator): { drawn: T[]; generator: Generator } {
  const left = [...items];
  const drawn: T[] = [];
  let next = generator;
  while (drawn.length < count && left.length > 0) {
    const draw = drawFraction(next);
    next = draw.generator;
    const [item] = left.splice(Math.floor(draw.fraction * left.length), 1);
    if (item !== undefined) drawn.push(item);
  }
  return { drawn, generator: next };
}

// Takes the Favour's effect once.
function grant(state: RunState, favour: FavourIdentifier): Applied {
  const { effect } = favourCatalogue[favour];
  const granted: readonly GameEvent[] = [{ type: 'favourGranted', favour }];
  const opened = (choice: PendingChoice, generator: Generator = state.generator): Applied =>
    applied(openChoice({ ...state, generator }, choice), granted);
  switch (effect.kind) {
    case 'alteration': {
      const { drawn, generator } = drawDistinct(ALTERATION_IDS, effect.options, state.generator);
      return opened({ type: 'alteration', options: drawn }, generator);
    }
    case 'actLevel': {
      const acts = Object.keys(state.tuning.acts) as ActKind[];
      const { drawn, generator } = drawDistinct(acts, effect.options, state.generator);
      return opened({ type: 'actLevel', options: drawn }, generator);
    }
    case 'rerolls':
      return applied({ ...state, nextEncounter: { rerolls: state.nextEncounter.rerolls + effect.rerolls } }, granted);
    case 'newDie': {
      const joined = grantDie(state, effect.size);
      return applied(joined.state, [...granted, ...joined.events]);
    }
    case 'dieUpgrade':
      // With no die left to upgrade there is nothing to choose.
      return state.pool.some((die) => size(die) < LARGEST_SIZE) ? opened({ type: 'dieUpgrade' }) : applied(state, granted);
    case 'claque':
      return opened({ type: 'alteration', options: ['claque'] });
    case 'freeCharm':
      return applied({ ...state, shopPerks: { ...state.shopPerks, freeCharms: state.shopPerks.freeCharms + 1 } }, granted);
    case 'freeRefresh':
      return applied({ ...state, shopPerks: { ...state.shopPerks, freeRefresh: true } }, granted);
    case 'juryRedraw': {
      // The Academy of the last cycle has no rule to draw again; the rule redrawn is never one drawn before.
      if (state.cycle.jury !== 'jury') return applied(state, granted);
      const { juryRound, rule: from } = state.cycle;
      const drawn = drawJuryRule(state, juryRound);
      const redrawn = { ...drawn.state, cycle: { ...state.cycle, rule: drawn.rule } };
      return applied(withRuleOnOffer(redrawn, drawn.rule), [
        ...granted,
        { type: 'juryRedrawn', round: juryRound, from, to: drawn.rule },
      ]);
    }
    case 'encore':
      return applied({ ...state, favourDoubled: true }, granted);
  }
}

// Answers a Favour's choice, on a state whose pending choices no longer include it.
export function answerFavourChoice(
  state: RunState,
  choice: Extract<PendingChoice, { type: 'alteration' | 'actLevel' | 'dieUpgrade' }>,
  given: PendingAnswer,
): Step {
  switch (choice.type) {
    case 'alteration': {
      if (given.kind !== 'alteration') return rejected('wrongAnswer');
      if ('decline' in given) return applied(state, [{ type: 'rewardDeclined' }]);
      const take = choice.options.find((option) => option === given.take);
      if (take === undefined) return rejected('wrongAnswer');
      // The answer names the Sleeve to replace when both are full, which is how this choice holds the full-Sleeves rule.
      const empty = state.sleeves.indexOf(null);
      const sleeve = given.replace ?? (empty < 0 ? undefined : empty);
      if (sleeve === undefined) return rejected('sleevesFull');
      if (!Number.isInteger(sleeve) || sleeve < 0 || sleeve >= state.sleeves.length) return rejected('noSuchSleeve');
      return applied(withSleeveItem(state, sleeve, take), [{ type: 'alterationTaken', alteration: take, sleeve }]);
    }
    case 'actLevel': {
      if (given.kind !== 'actLevel' || !choice.options.includes(given.act)) return rejected('wrongAnswer');
      const level = (state.actLevels[given.act] ?? 1) + 1;
      return applied({ ...state, actLevels: { ...state.actLevels, [given.act]: level } }, [
        { type: 'actLeveled', act: given.act, level },
      ]);
    }
    case 'dieUpgrade':
      if (given.kind !== 'dieUpgrade') return rejected('wrongAnswer');
      return 'decline' in given ? applied(state, [{ type: 'rewardDeclined' }]) : upgradeDie(state, given.die);
  }
}
