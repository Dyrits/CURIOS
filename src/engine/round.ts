// The run around its encounters: the layout of rounds and cycles, the encounters a round offers, and the moves between rounds.

import { bowRewards } from './bow';
import { afterEncounter, afterRoll, encounterEndIncome, encounterShapeOf } from './charms';
import { rollDice } from './dice';
import type { GameEvent } from './events';
import { drawFavour, type FavourId } from './favours';
import { beginTurn } from './mastery';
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

export function cycleOf(round: number): Cycle {
  const number = Math.ceil(round / CYCLE_LENGTH);
  const juryRound = number * CYCLE_LENGTH;
  return { number, juryRound, jury: juryRound === ROUNDS ? 'academy' : 'jury' };
}

// The goal curve, interpolated geometrically between its anchor points over the run's rounds.
function baseGoal(round: number, ante: readonly number[]): number {
  const position = ((round - 1) * (ante.length - 1)) / (ROUNDS - 1);
  const anchor = Math.min(ante.length - 2, Math.floor(position));
  const from = ante[anchor] ?? 0;
  const to = ante[anchor + 1] ?? from;
  return from * Math.pow(to / from, position - anchor);
}

// Goals round to the nearest ten, never below ten.
function goalOf(round: number, kind: EncounterKind, tuning: Tuning): number {
  const { ante, scale, kindMultiplier } = tuning.goal;
  return Math.max(10, Math.round((baseGoal(round, ante) * kindMultiplier[kind] * scale) / 10) * 10);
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
export function openRound(state: RunState, round: number): Applied {
  const cycle = cycleOf(round);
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
    return { kind, goal: goalOf(round, kind, state.tuning), bounty: state.tuning.bounty[kind], requests: drawn.requests };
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
    events: [{ type: 'roundOffered', round, offers }],
  };
}

// Starts the offered encounter: the score Word of mouth carried in (else none), turns, rerolls (with those a Favour promised) and streaks, the offered requests, Scandals carried over from the last encounter, every die rolled, and each Trick's Strain one lower.
export function chooseEncounter(state: RunState, phase: RoundChoice, index: number): Step {
  const offer = Number.isInteger(index) ? phase.offers[index] : undefined;
  if (offer === undefined) return rejected('noSuchOffer');
  const shape = encounterShapeOf(state);
  const turns = state.tuning.turns + shape.turns;
  const startingRerolls = state.tuning.rerolls + shape.rerolls + state.nextEncounter.rerolls + (hasPatronage(state, 'rerolls') ? 1 : 0);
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
  };
  const [left, right] = state.tricks;
  const eased = (slot: TrickStack | null): TrickStack | null =>
    slot === null ? null : { ...slot, strain: Math.max(0, slot.strain - 1) };
  const begun = landCarried({ ...state, tricks: [eased(left), eased(right)], wordOfMouth: 0, nextEncounter: { rerolls: 0 }, phase: { kind: 'encounter' }, encounter });
  const roll = rollDice(begun.state.pool, new Set(begun.state.pool.map((die) => die.id)), begun.state.generator);
  const turned = afterRoll(begun.state, roll.pool, roll.rolls);
  const rolled = { ...begun.state, pool: turned.pool, generator: roll.generator };
  const frightened = hideIfFrightened(rolled);
  const covered = beginTurn(frightened.state);
  return {
    kind: 'applied',
    state: covered.state,
    events: [
      { type: 'encounterStarted', goal: encounter.goal, turns, rerolls: startingRerolls },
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

// Leaves the cleared screen for the next round without seeing the shop, for 2 bouquets per full 6 held, at most 12.
export function skipShop(state: RunState): Applied {
  const { gain, per } = state.tuning.skipShop;
  const bouquets = Math.min(skipCap(state), Math.floor(state.bouquets / per) * gain);
  const paid = { ...state, bouquets: state.bouquets + bouquets };
  const next = openRound(paid, state.round + 1);
  const gained: readonly GameEvent[] = bouquets > 0 ? [{ type: 'bouquetsGained', source: 'skipShop', bouquets }] : [];
  return { ...next, events: [...gained, ...next.events] };
}
