// What starting a run or applying an action returns.

import type { Rejection } from './actions';
import type { GameEvent } from './events';
import type { RunState } from './state';

// The next state and the events that led to it, in order.
export interface Applied {
  readonly kind: 'applied';
  readonly state: RunState;
  readonly events: readonly GameEvent[];
}

// The action was refused; the caller's state is unchanged.
export interface Rejected {
  readonly kind: 'rejected';
  readonly reason: Rejection;
}

export type Step = Applied | Rejected;

export const rejected = (reason: Rejection): Rejected => ({ kind: 'rejected', reason });
