// The run around its encounters: the layout of rounds and cycles, the encounters a round offers, and the moves between rounds.

import { afterEncounter, afterRoll, encounterEndIncome, encounterShapeOf } from './charms';
import { rollDice } from './dice';
import type { GameEvent } from './events';
import { drawFavour, type FavourId } from './favours';
import { drawFraction, type Generator } from './random';
import type { BillLine, Cycle, Encounter, Offer, RoundChoice, RunState, TrickStack } from './state';
import { rejected, type Applied, type Step } from './step';
import type { EncounterKind, Tuning } from './tuning';

// A run has 18 rounds, in three cycles of five regular rounds followed by a Jury.
export const ROUNDS = 18;
const CYCLE_LENGTH = 6;

// What the encounter of a run that has not begun one holds.
export const noEncounterYet: Encounter = { kind: 'matinee', goal: 0, bounty: 0, score: 0, turn: 0, turns: 0, rerollsLeft: 0, streaks: {}, rerolled: [], lineUps: [] };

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
  const offers = kinds.map((kind): Offer => ({
    kind,
    goal: goalOf(round, kind, state.tuning),
    bounty: state.tuning.bounty[kind],
  }));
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

// Starts the offered encounter: fresh score, turns, rerolls (with those a Favour promised) and streaks, every die rolled, and each Trick's Strain one lower.
export function chooseEncounter(state: RunState, phase: RoundChoice, index: number): Step {
  const offer = Number.isInteger(index) ? phase.offers[index] : undefined;
  if (offer === undefined) return rejected('noSuchOffer');
  const shape = encounterShapeOf(state);
  const turns = state.tuning.turns + shape.turns;
  const startingRerolls = state.tuning.rerolls + shape.rerolls + state.nextEncounter.rerolls;
  const encounter: Encounter = {
    ...offer,
    score: 0,
    turn: 1,
    turns,
    rerollsLeft: startingRerolls,
    streaks: {},
    rerolled: [],
    lineUps: [],
  };
  const rolled = rollDice(state.pool, new Set(state.pool.map((die) => die.id)), state.generator);
  const turned = afterRoll(state, rolled.pool, rolled.rolls);
  const roll = { ...rolled, pool: turned.pool };
  const [left, right] = state.tricks;
  const eased = (slot: TrickStack | null): TrickStack | null =>
    slot === null ? null : { ...slot, strain: Math.max(0, slot.strain - 1) };
  return {
    kind: 'applied',
    state: {
      ...state,
      pool: roll.pool,
      generator: roll.generator,
      tricks: [eased(left), eased(right)],
      nextEncounter: { rerolls: 0 },
      phase: { kind: 'encounter' },
      encounter,
    },
    events: [
      { type: 'encounterStarted', goal: encounter.goal, turns, rerolls: startingRerolls },
      { type: 'turnStarted', turn: 1 },
      { type: 'diceRolled', rolls: roll.rolls },
      ...turned.events,
    ],
  };
}

// Pays a won encounter's bounty and what its Charms pay, and shows the bill; clearing the Academy wins the run instead.
// Every choice the encounter leaves is made before this point, so the bill is final.
export function clearEncounter(state: RunState): { state: RunState; events: readonly GameEvent[] } {
  const { bounty } = state.encounter;
  const bountyLines: readonly BillLine[] = bounty > 0 ? [{ source: 'bounty', bouquets: bounty }] : [];
  const charmIncome = encounterEndIncome(state);
  const lines: readonly BillLine[] = [...bountyLines, ...charmIncome.map(({ line }) => line)];
  const bill = { lines, total: lines.reduce((sum, line) => sum + line.bouquets, 0) };
  const after = afterEncounter({ ...state, bouquets: state.bouquets + bill.total });
  const paid = after.state;
  const gained: readonly GameEvent[] = [
    ...bountyLines.map((line): GameEvent => ({ type: 'bouquetsGained', ...line })),
    ...charmIncome.flatMap(({ events }) => events),
    ...after.events,
  ];
  if (state.round >= ROUNDS) return { state: { ...paid, phase: { kind: 'victory' } }, events: [...gained, { type: 'runWon' }] };
  return { state: { ...paid, phase: { kind: 'cleared', bill } }, events: gained };
}

// Leaves the cleared screen for the next round without seeing the shop, for 2 bouquets per full 6 held, at most 12.
export function skipShop(state: RunState): Applied {
  const { gain, per, cap } = state.tuning.skipShop;
  const bouquets = Math.min(cap, Math.floor(state.bouquets / per) * gain);
  const paid = { ...state, bouquets: state.bouquets + bouquets };
  const next = openRound(paid, state.round + 1);
  const gained: readonly GameEvent[] = bouquets > 0 ? [{ type: 'bouquetsGained', source: 'skipShop', bouquets }] : [];
  return { ...next, events: [...gained, ...next.events] };
}
