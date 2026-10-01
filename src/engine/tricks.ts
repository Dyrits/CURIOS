// Tricks: the four ways to bend a roll, what each use costs in Strain, and gaining a Trick.

import type { TrickTargets } from "./actions";
import { copiesHeld } from "./charms";
import { HIGHEST_VALUE, LOWEST_VALUE, showingValue } from "./dice";
import type { GameEvent } from "./events";
import { applied, openChoice } from "./pool";
import type { RequestPart } from "./request";
import { currentRequest, type Request } from "./request";
import type { Curio, DieIdentifier, RunState, TrickIdentifier, TrickStack } from "./state";
import { type Applied, rejected, type Step } from "./step";

export interface Trick {
  readonly id: TrickIdentifier;
  readonly name: string;
  readonly description: string;
  // What each further copy in a stack adds to one use.
  readonly perCopy: string;
}

export const trickCatalogue: Readonly<Record<TrickIdentifier, Trick>> = {
  nudge: {
    id: "nudge",
    name: "Nudge",
    description: "Move one die's showing value to its next lower or higher active face.",
    perCopy: "one more step",
  },
  echo: {
    id: "echo",
    name: "Echo",
    description: "Copy a source die's showing value onto a target die's showing face until the encounter ends.",
    perCopy: "one more target",
  },
  exchange: {
    id: "exchange",
    name: "Exchange",
    description: "Swap two dice's showing face values until the encounter ends.",
    perCopy: "one more swap",
  },
  whistle: {
    id: "whistle",
    name: "Whistle",
    description: "Shift the face values named by this turn's request one up or down.",
    perCopy: "one more step",
  },
};

// What a use costs now: nothing at Strain 0, else 2^Strain bouquets.
export const trickCost = ({ strain }: TrickStack): number => (strain === 0 ? 0 : 2 ** strain);

// The dice a use targets, each named by the position it shows.
interface Effect {
  readonly state: RunState;
  readonly events: readonly GameEvent[];
  readonly targeted: readonly DieIdentifier[];
}

const clamp = (value: number, low: number, high: number): number => Math.max(low, Math.min(high, value));

// A use's steps or targets are those of its copies, at least one.
const stepsOf = (asked: number | undefined, copies: number): number => clamp(asked ?? 1, 1, copies);

function withDie(state: RunState, id: DieIdentifier, change: (die: Curio) => Curio): RunState {
  return { ...state, pool: state.pool.map((die) => (die.id === id ? change(die) : die)) };
}

function lend(state: RunState, id: DieIdentifier, value: number): RunState {
  return withDie(state, id, (die) => ({
    ...die,
    faces: die.faces.map((face, index) => (index === die.showing ? { ...face, borrowed: value } : face)),
  }));
}

function nudge(state: RunState, targets: Extract<TrickTargets, { trick: "nudge" }>, copies: number): Step | Effect {
  const die = state.pool.find((candidate) => candidate.id === targets.die);
  if (die === undefined) return rejected("dieNotInPool");
  const current = showingValue(die);
  const up = targets.direction === "up";
  const faces = die.faces
    .flatMap((face, index) => (face.active && (up ? face.value > current : face.value < current) ? [{ face, index }] : []))
    .sort((left, right) => (up ? left.face.value - right.face.value : right.face.value - left.face.value));
  const steps = stepsOf(targets.steps, copies);
  const reached = faces[Math.min(steps, faces.length) - 1];
  if (reached === undefined) return rejected("noFaceThatWay");
  const next = withDie(state, die.id, (held) => ({ ...held, showing: reached.index }));
  return {
    state: { ...next, encounter: { ...next.encounter, hidden: next.encounter.hidden.filter((id) => id !== die.id) } },
    events: [{ type: "dieShowsValue", die: die.id, from: current, to: reached.face.value, cause: "nudge" }],
    targeted: [die.id],
  };
}

function echo(state: RunState, targets: Extract<TrickTargets, { trick: "echo" }>, copies: number): Step | Effect {
  const source = state.pool.find((candidate) => candidate.id === targets.source);
  const receivers = targets.targets
    .filter((id, index, all) => id !== targets.source && all.indexOf(id) === index)
    .slice(0, copies)
    .map((id) => state.pool.find((candidate) => candidate.id === id));
  if (source === undefined || receivers.length === 0 || receivers.some((die) => die === undefined)) return rejected("wrongTargets");
  const value = showingValue(source);
  let current = state;
  const events: GameEvent[] = [];
  for (const receiver of receivers) {
    if (receiver === undefined) continue;
    events.push({ type: "dieShowsValue", die: receiver.id, from: showingValue(receiver), to: value, cause: "echo" });
    current = lend(current, receiver.id, value);
  }
  return { state: current, events, targeted: receivers.flatMap((die) => (die === undefined ? [] : [die.id])) };
}

function exchange(state: RunState, targets: Extract<TrickTargets, { trick: "exchange" }>, copies: number): Step | Effect {
  const swaps = targets.swaps.slice(0, copies);
  const dice = swaps.map(([first, second]) => [
    state.pool.find((candidate) => candidate.id === first),
    state.pool.find((candidate) => candidate.id === second),
  ]);
  if (dice.length === 0 || dice.some(([first, second]) => first === undefined || second === undefined || first.id === second.id)) {
    return rejected("wrongTargets");
  }
  let current = state;
  const events: GameEvent[] = [];
  const targeted: DieIdentifier[] = [];
  for (const [first, second] of dice) {
    if (first === undefined || second === undefined) continue;
    // Each swap reads the values as the swaps before it left them.
    const left = current.pool.find((candidate) => candidate.id === first.id);
    const right = current.pool.find((candidate) => candidate.id === second.id);
    if (left === undefined || right === undefined) continue;
    const [leftValue, rightValue] = [showingValue(left), showingValue(right)];
    events.push(
      { type: "dieShowsValue", die: left.id, from: leftValue, to: rightValue, cause: "exchange" },
      { type: "dieShowsValue", die: right.id, from: rightValue, to: leftValue, cause: "exchange" },
    );
    current = lend(lend(current, left.id, rightValue), right.id, leftValue);
    targeted.push(left.id, right.id);
  }
  return { state: current, events, targeted };
}

// The values a request names are shifted, never past the lowest and the highest.
const shifted = (part: RequestPart, by: number): RequestPart => {
  switch (part.kind) {
    case "kind":
      return part.value === undefined ? part : { ...part, value: clamp(part.value + by, LOWEST_VALUE, HIGHEST_VALUE) };
    case "high":
      return part.value === undefined ? part : { ...part, value: clamp(part.value + by, LOWEST_VALUE, HIGHEST_VALUE) };
    case "straight":
      return part.from === undefined ? part : { ...part, from: clamp(part.from + by, LOWEST_VALUE, HIGHEST_VALUE) };
  }
};

const namesValues = (part: RequestPart): boolean => (part.kind === "straight" ? part.from !== undefined : part.value !== undefined);

function whistle(state: RunState, targets: Extract<TrickTargets, { trick: "whistle" }>, copies: number): Step | Effect {
  const request = currentRequest(state.encounter);
  if (request === undefined || request.need.kind !== "parts" || !request.need.parts.some(namesValues)) {
    return rejected("requestNamesNoValues");
  }
  const by = (targets.direction === "up" ? 1 : -1) * stepsOf(targets.steps, copies);
  const whistled: Request = { ...request, need: { kind: "parts", parts: request.need.parts.map((part) => shifted(part, by)) } };
  const requests = state.encounter.requests.map((held, index) => (index === state.encounter.turn - 1 ? whistled : held));
  return {
    state: { ...state, encounter: { ...state.encounter, requests } },
    events: [{ type: "requestWhistled", turn: state.encounter.turn, by }],
    targeted: [],
  };
}

// What one use of a Trick does, by which Trick it is: a new Trick fails to compile here until it is handled.
function work(state: RunState, targets: TrickTargets, copies: number): Step | Effect {
  switch (targets.trick) {
    case "nudge":
      return nudge(state, targets, copies);
    case "echo":
      return echo(state, targets, copies);
    case "exchange":
      return exchange(state, targets, copies);
    case "whistle":
      return whistle(state, targets, copies);
  }
}

// The Trick slots with each stack changed by the function; an empty slot stays empty.
export function mapTricks(tricks: RunState["tricks"], change: (stack: TrickStack, slot: number) => TrickStack): RunState["tricks"] {
  const [left, right] = tricks;
  return [left === null ? null : change(left, 0), right === null ? null : change(right, 1)];
}

// Uses the Trick in a slot. A use is free at Strain 0 and costs 2^Strain bouquets otherwise, then raises that Trick's Strain, unless a Sleight spares it.
export function useTrick(state: RunState, slot: number, targets: TrickTargets): Step {
  const stack = Number.isInteger(slot) ? state.tricks[slot] : undefined;
  if (stack === undefined || stack === null) return rejected("noSuchTrick");
  if (stack.id !== targets.trick) return rejected("wrongTargets");
  const cost = trickCost(stack);
  if (state.bouquets < cost) return rejected("trickNeedsBouquets");
  const worked = work(state, targets, stack.copies);
  if ("kind" in worked) return worked;

  // Sleight spares the Strain of the first use each encounter, one more for each copy.
  const spared = worked.state.encounter.strainSpared ?? 0;
  const sparing = spared < copiesHeld(worked.state, "sleight");
  const strain = sparing ? stack.strain : stack.strain + 1;
  const tricks = mapTricks(worked.state.tricks, (held, at) => (at === slot ? { ...held, strain } : held));
  const { encounter } = worked.state;
  const marks = { ...encounter.trickTargets };
  for (const die of worked.targeted) marks[die] = (marks[die] ?? 0) + 1;
  const tricked = [...(encounter.tricked ?? []), ...worked.targeted.filter((die) => !(encounter.tricked ?? []).includes(die))];
  const next: RunState = {
    ...worked.state,
    bouquets: worked.state.bouquets - cost,
    tricks,
    encounter: { ...encounter, trickTargets: marks, tricked, ...(sparing ? { strainSpared: spared + 1 } : {}) },
  };
  return applied(next, [{ type: "trickUsed", slot, trick: stack.id, cost, strain }, ...worked.events]);
}

// A Trick joins the stack that holds it, an empty slot, or, with both slots full, waits for a choice to replace a stack or let it go.
export function gainTrick(state: RunState, id: TrickIdentifier): Applied {
  const held = state.tricks.findIndex((stack) => stack !== null && stack.id === id);
  const stack = state.tricks[held];
  if (stack !== undefined && stack !== null) {
    const copies = stack.copies + 1;
    return applied(withStack(state, held, { ...stack, copies }), [{ type: "trickGained", trick: id, slot: held, copies }]);
  }
  const empty = state.tricks.indexOf(null);
  if (empty >= 0) return applied(withStack(state, empty, { id, copies: 1, strain: 0 }), [{ type: "trickGained", trick: id, slot: empty, copies: 1 }]);
  return applied(openChoice(state, { type: "trickSlot", trick: id }), []);
}

// Answers the choice of a Trick gained with both slots full.
export function answerTrickSlot(state: RunState, trick: TrickIdentifier, replace: number | undefined): Step {
  if (replace === undefined) return applied(state, [{ type: "rewardDeclined" }]);
  const discarded = Number.isInteger(replace) ? state.tricks[replace] : undefined;
  if (discarded === undefined || discarded === null) return rejected("noSuchTrick");
  return applied(withStack(state, replace, { id: trick, copies: 1, strain: 0 }), [
    { type: "trickReplaced", slot: replace, trick, discarded: discarded.id, discardedCopies: discarded.copies },
  ]);
}

function withStack(state: RunState, slot: number, stack: TrickStack): RunState {
  const [left, right] = state.tricks;
  return { ...state, tricks: slot === 0 ? [stack, right] : [left, stack] };
}
