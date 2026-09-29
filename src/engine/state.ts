// The state of a run: everything the rules need to continue it, as immutable data.

import type { Generator } from './random';
import type { Tuning } from './tuning';

export type DieId = number;

// Names a die trait or a face trait; the traits themselves come with the trait catalogue.
export type TraitId = string;

// One physical face of a die.
export interface Face {
  // Between 1 and 12.
  readonly value: number;
  // Up to two face traits, dormant while the face is inactive.
  readonly traits: readonly TraitId[];
  // A face that a downgrade deactivated is kept, inactive, until an upgrade reactivates it.
  readonly active: boolean;
  // The die size at which the face joined the die, which decides which upgrades reactivate it.
  readonly appearedAt: number;
}

// A Curio: a playable die, with its face set and the face it shows.
export interface Curio {
  readonly id: DieId;
  // Every physical face the die has ever had, active or not; the active ones make its size.
  readonly faces: readonly Face[];
  // Up to two die traits.
  readonly traits: readonly TraitId[];
  // The index in faces of the face showing.
  readonly showing: number;
}

// A performance of several turns before a crowd, played toward a goal.
export interface Encounter {
  readonly goal: number;
  readonly score: number;
  // The current turn, counted from 1.
  readonly turn: number;
  readonly turns: number;
  // Rerolls are shared across the encounter's turns.
  readonly rerollsLeft: number;
}

export type DefeatReason = 'goalMissed' | 'poolEmpty';

// What a die reward gives, held by the choice that asks which die makes room for it.
export type DieReward =
  | { readonly kind: 'newDie'; readonly size: number }
  | { readonly kind: 'revival'; readonly die: DieId };

// A question the player must answer before anything else; each kind of choice has its own type and its own answers.
export type PendingChoice =
  // Every die scored: upgrade a die, or revive a removed die, whichever is possible.
  | { readonly type: 'momentum'; readonly canUpgrade: boolean; readonly canRevive: boolean }
  // A die reward with a full pool: discard a die for it, or decline.
  | { readonly type: 'fullPool'; readonly reward: DieReward };

// Where the run stands, which decides the actions it accepts.
export type Phase =
  // A turn of the encounter is under way: the dice show, and the player may reroll or commit.
  | { readonly kind: 'encounter' }
  // The player must answer the first choice, and only its answers are legal.
  | { readonly kind: 'pending'; readonly choices: readonly PendingChoice[] }
  // The encounter's goal was reached.
  | { readonly kind: 'cleared' }
  // The run is over.
  | { readonly kind: 'defeat'; readonly reason: DefeatReason };

export interface RunState {
  readonly seed: number;
  readonly tuning: Tuning;
  readonly generator: Generator;
  readonly pool: readonly Curio[];
  // Dice a Heckle destroyed below D4, waiting for a revival; the latest removed is revived first.
  readonly removed: readonly Curio[];
  // The id the next new die takes, so that no die of the run shares an id with another.
  readonly nextDieId: DieId;
  readonly bouquets: number;
  readonly phase: Phase;
  readonly encounter: Encounter;
}
