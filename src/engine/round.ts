// The run around its encounters: the layout of rounds and cycles, the encounters a round offers, and the moves between rounds.

import { bowRewards } from './bow';
import { afterEncounter, afterRoll, encounterEndIncome, encounterShapeOf } from './charms';
import { rollDice } from './dice';
import type { GameEvent } from './events';
import { drawFavour, type FavourId } from './favours';
import { beginTurn } from './mastery';
import { withJuryRule, type RuleId } from './jury';
import { hasPatronage, skipCap } from './patronage';
import { drawFraction, type Generator } from './random';
import { drawRequests } from './request-draw';
import { carryOver, hideIfFrightened, landCarried } from './scandal';
import type { BillLine, Curio, Cycle, Encounter, Offer, RoundChoice, RunState, TrickStack } from './state';
import { rejected, type Applied, type Step } from './step';
import type { EncounterKind, Tuning } from './tuning';

// A run has 18 rounds, in three cycles of five regular rounds followed by a Jury.
export const ROUNDS = 18;
const CYCLE_LENGTH = 6;

// What the encounter of a run that has not begun one holds.
export const noEncounterYet: Encounter = { kind: 'matinee', goal: 0, bounty: 0, score: 0, turn: 0, turns: 0, rerollsLeft: 0, streaks: {}, requests: [], eclatPenalty: 0, frightNext: false, hidden: [], carrying: [], rerolled: [], lineUps: [] };

export function cycleOf(round: number, rule: RuleId): Cycle {
  const number = Math.ceil(round / CYCLE_LENGTH);
  const juryRound = number * CYCLE_LENGTH;
  return { number, juryRound, jury: juryRound === ROUNDS ? 'academy' : 'jury', rule };
}

// The round that closes the cycle a round belongs to.
const juryRoundOf = (round: number): number => Math.ceil(round / CYCLE_LENGTH) * CYCLE_LENGTH;

// The goal curve, interpolated geometrically between its anchor points over the run's rounds.
function baseGoal(round: number, ante: readonly number[]): number {
  const position = ((round - 1) * (ante.length - 1)) / (ROUNDS - 1);
  const anchor = Math.min(ante.length - 2, Math.floor(position));
  const from = ante[anchor] ?? 0;
  const to = ante[anchor + 1] ?? from;
  return from * Math.pow(to / from, position - anchor);
}

// Goals round to the nearest ten, never below ten.
function goalOf(round: number, kind: EncounterKind, tuning: Tuning, rule?: RuleId): number {
  const { ante, scale, kindMultiplier } = tuning.goal;
  const walled = rule === 'wall' ? tuning.jury.wallGoal : 1;
  return Math.max(10, Math.round((baseGoal(round, ante) * kindMultiplier[kind] * scale * walled) / 10) * 10);
}

const REGULAR_KINDS: readonly EncounterKind[] = ['matinee', 'soiree', 'gala'];

// A regular round offers all three encounters, or two of them when the draw says so, gentlest first.
function regularKinds(tuning: Tuning, generator: Generator): { kinds: readonly EncounterKind[]; generator: Generator } {
  const chance = drawFraction(generator);
  if (chance.fraction >= tuning.twoOffersChance) return { kinds: REGULAR_KINDS, generator: chance.generator };
  const left = drawFraction(chance.generator);
  const dropped = Math.floor(left.fraction * REGULAR_KINDS.length);
  return { kinds: REGULAR_KINDS.filter((_, index) => index !== dropped), generator: left.generator };
}

// Opens the choice of a round: a Jury round offers its single encounter, the last one being the Academy.
// A regular round also shows the Favour of skipping it, drawn among those its cycle has not shown yet.
// Each offer draws the crowd's requests for its turns from the dice pool the player holds now.
export function openRound(state: RunState, opened: number): Applied {
  const round = opened;
  // The cycle's Jury knows its rule from the cycle's start: drawn when the cycle opens, the last one being the Academy.
  const ruled = withJuryRule(state, juryRoundOf(round), juryRoundOf(round) === ROUNDS);
  const cycle = cycleOf(round, ruled.rule);
  return openRoundOf({ ...ruled.state, cycle }, round, cycle, ruled.events);
}

function openRoundOf(state: RunState, round: number, cycle: Cycle, drawnEvents: readonly GameEvent[]): Applied {
  let generator = state.generator;
  let kinds: readonly EncounterKind[];
  let favour: FavourId | undefined;
  const favoursSeen = (round - 1) % CYCLE_LENGTH === 0 ? [] : state.favoursSeen;
  if (round === cycle.juryRound) {
    kinds = [cycle.jury];
  } else {
    ({ kinds, generator } = regularKinds(state.tuning, generator));
    ({ favour, generator } = drawFavour(favoursSeen, cycle, generator));
  }
  const offers = kinds.map((kind): Offer => {
    const drawn = drawRequests(state, kind, cycle.number, generator);
    generator = drawn.generator;
    const rule = kind === 'jury' || kind === 'academy' ? cycle.rule : undefined;
    return {
      kind,
      goal: goalOf(round, kind, state.tuning, rule),
      bounty: state.tuning.bounty[kind],
      requests: drawn.requests,
      ...(rule === undefined ? {} : { rule }),
    };
  });
  return {
    kind: 'applied',
    state: {
      ...state,
      generator,
      round,
      cycle,
      favoursSeen: favour === undefined ? favoursSeen : [...favoursSeen, favour],
      phase: { kind: 'roundChoice', offers, ...(favour === undefined ? {} : { favour }) },
    },
    events: [...drawnEvents, { type: 'roundOffered', round, offers }],
  };
}

// Starts the offered encounter: the score Word of mouth carried in (else none), turns, rerolls (with those a Favour promised) and streaks, the offered requests, Scandals carried over from the last encounter, every die rolled, and each Trick's Strain one lower.
export function chooseEncounter(state: RunState, phase: RoundChoice, index: number): Step {
  const offer = Number.isInteger(index) ? phase.offers[index] : undefined;
  if (offer === undefined) return rejected('noSuchOffer');
  const shape = encounterShapeOf(state);
  const { rule } = offer;
  const { jury } = state.tuning;
  // The Needle leaves few turns, whatever Charms add.
  const turns = rule === 'needle' ? jury.needleTurns : state.tuning.turns + shape.turns;
  const startingRerolls = state.tuning.rerolls + shape.rerolls + state.nextEncounter.rerolls + (hasPatronage(state, 'rerolls') ? 1 : 0);
  // The Weight and the Crook silence faces for the encounter.
  const mutedValues =
    rule === 'weight'
      ? Array.from({ length: jury.weightUpTo }, (_, index) => index + 1)
      : rule === 'crook'
        ? Array.from({ length: 6 }, (_, index) => 2 * index + 1)
        : undefined;
  const encounter: Encounter = {
    ...offer,
    score: state.wordOfMouth,
    turn: 1,
    turns,
    rerollsLeft: startingRerolls,
    streaks: {},
    eclatPenalty: 0,
    frightNext: false,
    hidden: [],
    carrying: [],
    rerolled: [],
    lineUps: [],
    ...(mutedValues === undefined ? {} : { mutedValues }),
  };
  const [left, right] = state.tricks;
  const eased = (slot: TrickStack | null): TrickStack | null =>
    slot === null ? null : { ...slot, strain: Math.max(0, slot.strain - 1) };
  const landed = landCarried({ ...state, tricks: [eased(left), eased(right)], wordOfMouth: 0, nextEncounter: { rerolls: 0 }, phase: { kind: 'encounter' }, encounter });
  // The Miser and the Academy cut the rerolls once the Scandals carried over have landed.
  const rerollsLeft =
    rule === 'miser'
      ? Math.min(jury.miserRerolls, landed.state.encounter.rerollsLeft)
      : rule === 'academy'
        ? Math.floor(landed.state.encounter.rerollsLeft * jury.academyRerolls)
        : landed.state.encounter.rerollsLeft;
  const begun = { ...landed, state: { ...landed.state, encounter: { ...landed.state.encounter, rerollsLeft } } };
  const roll = rollDice(begun.state.pool, new Set(begun.state.pool.map((die) => die.id)), begun.state.generator);
  const turned = afterRoll(begun.state, roll.pool, roll.rolls);
  const rolled = { ...begun.state, pool: turned.pool, generator: roll.generator };
  const frightened = hideIfFrightened(rolled);
  const covered = beginTurn(frightened.state);
  return {
    kind: 'applied',
    state: covered.state,
    events: [
      { type: 'encounterStarted', goal: encounter.goal, turns, rerolls: rerollsLeft },
      ...begun.events,
      ...(state.wordOfMouth > 0 ? [{ type: 'wordOfMouthLanded', score: state.wordOfMouth } as const] : []),
      { type: 'turnStarted', turn: 1 },
      ...covered.events,
      { type: 'diceRolled', rolls: roll.rolls },
      ...turned.events,
      ...frightened.events,
    ],
  };
}

const unborrowed = (die: Curio): Curio => ({
  ...die,
  faces: die.faces.map(({ borrowed: _lent, ...face }) => face),
});

// Pays a won encounter's bounty and what its Charms pay, and shows the bill; clearing the Academy wins the run instead.
// Every choice the encounter leaves is made before this point, so the bill is final.
// A Scandal struck on the turn that ended the encounter carries over to the next one.
export function clearEncounter(cleared: RunState): { state: RunState; events: readonly GameEvent[] } {
  const carried = carryOver(cleared);
  const state = carried.state;
  const { bounty } = state.encounter;
  const bountyLines: readonly BillLine[] = bounty > 0 ? [{ source: 'bounty', bouquets: bounty }] : [];
  // A Bow pays for the turns left and carries Word of mouth into the next encounter played.
  const bowed = state.encounter.bowed === true;
  const rewards = bowRewards(state);
  const bowLines: readonly BillLine[] = bowed && rewards.pay > 0 ? [{ source: 'bow', bouquets: rewards.pay }] : [];
  const earnedLines = state.encounter.earned ?? [];
  const charmIncome = encounterEndIncome(state);
  const lines: readonly BillLine[] = [...bountyLines, ...bowLines, ...earnedLines, ...charmIncome.map(({ line }) => line)];
  const bill = { lines, total: lines.reduce((sum, line) => sum + line.bouquets, 0) };
  const after = afterEncounter({ ...state, bouquets: state.bouquets + bill.total, wordOfMouth: bowed ? rewards.wordOfMouth : state.wordOfMouth });
  // Values an Echo or an Exchange lent to faces last until the encounter ends.
  const paid = { ...after.state, pool: after.state.pool.map(unborrowed) };
  const gained: readonly GameEvent[] = [
    ...carried.events,
    ...[...bountyLines, ...bowLines, ...earnedLines].map((line): GameEvent => ({ type: 'bouquetsGained', ...line })),
    ...(bowed ? [{ type: 'wordOfMouthCarried', score: rewards.wordOfMouth } as const] : []),
    ...charmIncome.flatMap(({ events }) => events),
    ...after.events,
  ];
  if (state.round >= ROUNDS) return { state: { ...paid, phase: { kind: 'victory' } }, events: [...gained, { type: 'runWon' }] };
  return { state: { ...paid, phase: { kind: 'cleared', bill } }, events: gained };
}

// What skipping the shop unseen pays now: 2 bouquets per full 6 held, at most 12 (20 with a savings book).
export function skipPayout(state: RunState): number {
  const { gain, per } = state.tuning.skipShop;
  return Math.min(skipCap(state), Math.floor(state.bouquets / per) * gain);
}

// Leaves the cleared screen for the next round without seeing the shop, for the payout of `skipPayout`.
export function skipShop(state: RunState): Applied {
  const bouquets = skipPayout(state);
  const paid = { ...state, bouquets: state.bouquets + bouquets };
  const next = openRound(paid, state.round + 1);
  const gained: readonly GameEvent[] = bouquets > 0 ? [{ type: 'bouquetsGained', source: 'skipShop', bouquets }] : [];
  return { ...next, events: [...gained, ...next.events] };
}
