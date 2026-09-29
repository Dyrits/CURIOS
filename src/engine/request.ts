// The crowd's request as far as a line-up meets it: what it needs, and whether the acts fulfil it.

import { shapeOf } from './acts';
import type { ActDie } from './line-up';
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

export interface Request {
  readonly type: RequestType;
  readonly parts: readonly RequestPart[];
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
      const length = part.length ?? 4;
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

// Every part needs an act of its own.
export function fulfils(request: Request, acts: readonly Fulfilling[]): boolean {
  const assign = (parts: readonly RequestPart[], free: readonly Fulfilling[]): boolean => {
    const [part, ...rest] = parts;
    if (part === undefined) return true;
    return free.some((act, index) => meets(part, act) && assign(rest, free.filter((_, other) => other !== index)));
  };
  return assign(request.parts, acts);
}
