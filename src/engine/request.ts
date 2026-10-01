// The crowd's request: what it needs of a turn's line-up, what fulfilling it pays and what failing it costs.

import { MIN_STRAIGHT, sameValueAct, shapeOf, straightAct } from './acts';
import type { ActDie } from './line-up';
import type { TrickIdentifier } from './state';
import type { ActKind } from './tuning';

export type RequestType = 'wish' | 'heckle' | 'snub' | 'scandal';

// One thing a request needs, met by an act of its own.
export type RequestPart =
  // Several dice of one value, at least that many unless exactly is set, of a named value if one is given.
  | { readonly kind: 'kind'; readonly count: number; readonly value?: number; readonly exactly?: boolean }
  // A straight of at least this many values (4 by default), covering the run starting at from if one is given.
  | { readonly kind: 'straight'; readonly length?: number; readonly from?: number }
  // A High die, showing the named value if one is given.
  | { readonly kind: 'high'; readonly value?: number };

// What a request asks of the line-up: acts of certain shapes, or a count of acts or of scoring dice that names no shape.
export type Need =
  | { readonly kind: 'parts'; readonly parts: readonly RequestPart[] }
  // At least this many acts, the High die counting, with one of them not a High die.
  | { readonly kind: 'acts'; readonly count: number }
  // At least this many dice inside acts, with one act not a High die.
  | { readonly kind: 'dice'; readonly count: number };

// How demanding a request is, which sets the stars its printed Mastery needs: General 1, Qualified 2, Exact 3.
export type Depth = 1 | 2 | 3;

// The Mastery that fulfils a request without the roll: an act with the stars it needs.
export interface MasteryNeed {
  readonly act: ActKind;
  readonly stars: Depth;
}

// What fulfilling a request pays, for the rest of the encounter.
export type RequestBonus =
  | { readonly kind: 'rerolls'; readonly count: number }
  // One less Strain on the named Trick, if the player holds it.
  | { readonly kind: 'strain'; readonly trick: TrickIdentifier }
  | { readonly kind: 'parasol' }
  // An Alteration in a Sleeve, if one is empty.
  | { readonly kind: 'alteration' };

// What a failed Scandal does; the effects are placeholders the tuning table sizes.
export type ScandalIdentifier = 'grumble' | 'whispers' | 'withdrawn' | 'fright' | 'critics';

// How a played request went: its line-up fulfilled it, a Parasol absorbed the failure, or it failed with its penalty.
export type RequestResult = 'fulfilled' | 'warded' | 'failed';

// What fulfilled a request: the turn's line-up, the Mastery its acts had earned, or a Claque.
export type FulfilledBy = 'lineUp' | 'mastery' | 'claque';

export interface Request {
  readonly type: RequestType;
  readonly need: Need;
  readonly depth: Depth;
  readonly mastery: readonly MasteryNeed[];
  readonly bonus: RequestBonus;
  // Only a Scandal has an effect.
  readonly scandal?: ScandalIdentifier;
  // Set once the request's turn is scored.
  readonly result?: RequestResult;
  // Set with a fulfilled result.
  readonly via?: FulfilledBy;
}

// The part of a line-up a request reads: an act and the values of its dice.
interface Fulfilling {
  readonly act: ActKind;
  readonly dice: readonly ActDie[];
}

function meets(part: RequestPart, { act, dice }: Fulfilling): boolean {
  const shape = shapeOf(act);
  const values = dice.map((die) => die.value);
  switch (part.kind) {
    case 'kind':
      return (
        shape.shape === 'kind' &&
        (part.exactly === true ? shape.count === part.count : shape.count >= part.count) &&
        (part.value === undefined || values[0] === part.value)
      );
    case 'straight': {
      if (shape.shape !== 'straight') return false;
      const length = part.length ?? MIN_STRAIGHT;
      return (
        shape.length >= length &&
        (part.from === undefined ||
          (Math.min(...values) <= part.from && part.from + length - 1 <= Math.max(...values)))
      );
    }
    case 'high':
      return shape.shape === 'high' && (part.value === undefined || values[0] === part.value);
  }
}

// How many parts an act can answer: one, or with Double Take an even-sized n of a kind of four or more answers n ÷ 2 Pairs.
function capOf({ act }: Fulfilling, doubleTake: boolean): number {
  const shape = shapeOf(act);
  return doubleTake && shape.shape === 'kind' && shape.count >= 4 && shape.count % 2 === 0 ? shape.count / 2 : 1;
}

// Every part needs an act of its own, except that with Double Take one act may answer several open Pairs.
// An act that answered a part other than a Pair answers nothing more.
function fulfilsParts(parts: readonly RequestPart[], acts: readonly Fulfilling[], doubleTake: boolean): boolean {
  const caps = acts.map((act) => capOf(act, doubleTake));
  const used = acts.map(() => 0);
  const wide = acts.map(() => false);
  const answer = (index: number): boolean => {
    const part = parts[index];
    if (part === undefined) return true;
    const isPair = part.kind === 'kind' && part.count === 2 && part.exactly !== true;
    return acts.some((act, at) => {
      if (!meets(part, act)) return false;
      const fresh = used[at] === 0;
      if (!fresh && !((used[at] ?? 0) < (caps[at] ?? 1) && isPair && wide[at] !== true)) return false;
      const wasWide = wide[at] === true;
      used[at] = (used[at] ?? 0) + 1;
      if (!isPair) wide[at] = true;
      if (answer(index + 1)) return true;
      used[at] = (used[at] ?? 0) - 1;
      wide[at] = wasWide;
      return false;
    });
  };
  return answer(0);
}

// Whether the acts of a line-up answer a request; Double Take also makes an even-sized n of a kind count as n ÷ 2 acts for a need of acts.
export function fulfils({ need }: Request, acts: readonly Fulfilling[], doubleTake = false): boolean {
  const real = acts.filter(({ act }) => shapeOf(act).shape !== 'high');
  switch (need.kind) {
    case 'parts':
      return fulfilsParts(need.parts, acts, doubleTake);
    case 'acts':
      return real.length > 0 && acts.reduce((sum, act) => sum + capOf(act, doubleTake), 0) >= need.count;
    case 'dice':
      return real.length > 0 && acts.reduce((sum, { dice }) => sum + dice.length, 0) >= need.count;
  }
}

// A bare open act is General, an exact size or a longer act is Qualified, a named value is Exact.
function partDepth(part: RequestPart): Depth {
  switch (part.kind) {
    case 'kind':
      return part.value !== undefined ? 3 : part.exactly === true || part.count >= 4 ? 2 : 1;
    case 'straight':
      return part.from !== undefined ? 3 : (part.length ?? MIN_STRAIGHT) > MIN_STRAIGHT ? 2 : 1;
    case 'high':
      return part.value !== undefined ? 3 : 1;
  }
}

function partAct(part: RequestPart): ActKind {
  switch (part.kind) {
    case 'kind':
      return sameValueAct(part.count) ?? 'pair';
    case 'straight':
      return straightAct(part.length ?? MIN_STRAIGHT) ?? 'straightOf4';
    case 'high':
      return 'highDie';
  }
}

const starsOf = (stars: number): Depth => Math.min(3, Math.max(1, stars)) as Depth;

// The Mastery a need prints, whatever its wording.
// Several open parts of one kind are a count, such as two Pairs, which is Qualified; parts of one act ask for the hardest stars among them.
// A need naming no act prints a placeholder Mastery.
function printedMastery(need: Need): readonly MasteryNeed[] {
  switch (need.kind) {
    case 'acts':
      return [{ act: 'pair', stars: starsOf(need.count) }];
    case 'dice':
      return [{ act: 'threeOfAKind', stars: starsOf(need.count - 2) }];
    case 'parts': {
      const [first] = need.parts;
      const isCount =
        first?.kind === 'kind' &&
        need.parts.length > 1 &&
        need.parts.every(
          (part) =>
            part.kind === 'kind' &&
            part.count === first.count &&
            part.value === undefined &&
            (part.exactly === true) === (first.exactly === true),
        );
      if (isCount) return [{ act: partAct(first), stars: 2 }];
      const printed: MasteryNeed[] = [];
      for (const part of need.parts) {
        const act = partAct(part);
        const stars = partDepth(part);
        const known = printed.findIndex((mastery) => mastery.act === act);
        const before = printed[known];
        if (before === undefined) printed.push({ act, stars });
        else printed[known] = { act, stars: Math.max(before.stars, stars) as Depth };
      }
      return printed;
    }
  }
}

// A request with the depth and printed Mastery its need sets: a compound request takes the depth of its hardest part.
export function makeRequest(request: Pick<Request, 'type' | 'need' | 'bonus' | 'scandal'>): Request {
  const mastery = printedMastery(request.need);
  const depth = starsOf(Math.max(...mastery.map(({ stars }) => stars)));
  return { ...request, depth, mastery };
}

// The request the current turn faces, if the encounter asks anything of it.
export function currentRequest({
  requests,
  turn,
}: {
  readonly requests: readonly Request[];
  readonly turn: number;
}): Request | undefined {
  return requests[turn - 1];
}

const box = (label: string | number): string => `[${label}]`;

function partBoxes(part: RequestPart): string {
  switch (part.kind) {
    case 'high':
      return box(`${part.value ?? ''}↑`);
    case 'straight': {
      const length = part.length ?? MIN_STRAIGHT;
      const run = Array.from({ length }, (_, offset) => box(part.from === undefined ? '?' : part.from + offset));
      return [...run, box('+')].join('→');
    }
    case 'kind': {
      const dice = Array.from({ length: part.count }, () => box(part.value ?? '?'));
      return [...dice, ...(part.exactly === true ? [] : [box('+')])].join('');
    }
  }
}

// The request as dice boxes: a box per die, [?] for any value, [+] for "or more", [↑] for a High die, | between parts.
// Examples: [?][?] exactly a Pair, [?][?][+] a Pair or more, [5][5] exactly a Pair of 5s, [?][?][?][+]|[↑] a Three of a kind or more and a High die, [6↑] a High die of 6.
export function diceBoxes({ need }: Pick<Request, 'need'>): string {
  switch (need.kind) {
    case 'parts':
      return need.parts.map(partBoxes).join('|');
    case 'acts':
      return Array.from({ length: need.count }, () => box('ACT')).join('|');
    case 'dice':
      return [...Array.from({ length: need.count }, () => box('●')), box('+')].join('');
  }
}
