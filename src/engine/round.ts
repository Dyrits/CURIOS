// The run around its encounters: the layout of rounds and cycles, the encounters a round offers, and the moves between rounds.

import { rollDice } from './dice';
import type { GameEvent } from './events';
import { drawFraction, type Generator } from './random';
import { drawRequests } from './request-draw';
import { carryOver, hideIfFrightened, landCarried } from './scandal';
import type { BillLine, Cycle, Encounter, Offer, RunState, TrickStack } from './state';
import { rejected, type Applied, type Step } from './step';
import type { EncounterKind, Tuning } from './tuning';

// A run has 18 rounds, in three cycles of five regular rounds followed by a Jury.
export const ROUNDS = 18;
const CYCLE_LENGTH = 6;

// What the encounter of a run that has not begun one holds.
export const noEncounterYet: Encounter = { kind: 'matinee', goal: 0, bounty: 0, score: 0, turn: 0, turns: 0, rerollsLeft: 0, streaks: {}, requests: [], eclatPenalty: 0, frightNext: false, hidden: [], carrying: [] };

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
// Each offer draws the crowd's requests for its turns from the dice pool the player holds now.
export function openRound(state: RunState, round: number): Applied {
  const cycle = cycleOf(round);
  let generator = state.generator;
  let kinds: readonly EncounterKind[];
  if (round === cycle.juryRound) {
    kinds = [cycle.jury];
  } else {
    ({ kinds, generator } = regularKinds(state.tuning, generator));
  }
  const offers = kinds.map((kind): Offer => {
    const drawn = drawRequests(state, kind, cycle.number, generator);
    generator = drawn.generator;
    return { kind, goal: goalOf(round, kind, state.tuning), bounty: state.tuning.bounty[kind], requests: drawn.requests };
  });
  return {
    kind: 'applied',
    state: { ...state, generator, round, cycle, phase: { kind: 'roundChoice', offers } },
    events: [{ type: 'roundOffered', round, offers }],
  };
}

// Starts the offered encounter: fresh score, turns, rerolls and streaks, the offered requests, Scandals carried over from the last encounter, every die rolled, and each Trick's Strain one lower.
export function chooseEncounter(state: RunState, phase: { readonly offers: readonly Offer[] }, index: number): Step {
  const offer = Number.isInteger(index) ? phase.offers[index] : undefined;
  if (offer === undefined) return rejected('noSuchOffer');
  const { turns, rerolls } = state.tuning;
  const encounter: Encounter = {
    ...offer,
    score: 0,
    turn: 1,
    turns,
    rerollsLeft: rerolls,
    streaks: {},
    eclatPenalty: 0,
    frightNext: false,
    hidden: [],
    carrying: [],
  };
  const [left, right] = state.tricks;
  const eased = (slot: TrickStack | null): TrickStack | null =>
    slot === null ? null : { ...slot, strain: Math.max(0, slot.strain - 1) };
  const begun = landCarried({ ...state, tricks: [eased(left), eased(right)], phase: { kind: 'encounter' }, encounter });
  const roll = rollDice(begun.state.pool, new Set(begun.state.pool.map((die) => die.id)), begun.state.generator);
  const rolled = { ...begun.state, pool: roll.pool, generator: roll.generator };
  const frightened = hideIfFrightened(rolled);
  return {
    kind: 'applied',
    state: frightened.state,
    events: [
      { type: 'encounterStarted', goal: encounter.goal, turns, rerolls },
      ...begun.events,
      { type: 'turnStarted', turn: 1 },
      { type: 'diceRolled', rolls: roll.rolls },
      ...frightened.events,
    ],
  };
}

// Pays a won encounter's bounty and shows its bill; clearing the Academy wins the run instead.
// Every choice the encounter leaves is made before this point, so the bill is final.
// A Scandal struck on the turn that ended the encounter carries over to the next one.
export function clearEncounter(cleared: RunState): { state: RunState; events: readonly GameEvent[] } {
  const carried = carryOver(cleared);
  const state = carried.state;
  const { bounty } = state.encounter;
  const lines: readonly BillLine[] = bounty > 0 ? [{ source: 'bounty', bouquets: bounty }] : [];
  const bill = { lines, total: lines.reduce((sum, line) => sum + line.bouquets, 0) };
  const paid = { ...state, bouquets: state.bouquets + bill.total };
  const events = [...carried.events, ...lines.map((line): GameEvent => ({ type: 'bouquetsGained', ...line }))];
  if (state.round >= ROUNDS) return { state: { ...paid, phase: { kind: 'victory' } }, events: [...events, { type: 'runWon' }] };
  return { state: { ...paid, phase: { kind: 'cleared', bill } }, events };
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
