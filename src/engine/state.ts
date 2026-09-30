// The state of a run: everything the rules need to continue it, as immutable data.

import type { Generator } from './random';
import type { Request } from './request';
import type { SleeveItem } from './sleeves';
import type { DieTraitId, FaceTraitId } from './traits';
import type { ActKind, EncounterKind, Tuning } from './tuning';

export type DieId = number;

// One physical face of a die.
export interface Face {
  // Between 1 and 12.
  readonly value: number;
  // Up to two face traits, dormant while the face is inactive.
  readonly traits: readonly FaceTraitId[];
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
  readonly traits: readonly DieTraitId[];
  // The index in faces of the face showing.
  readonly showing: number;
}

// A performance of several turns before a crowd, played toward a goal.
export interface Encounter {
  readonly kind: EncounterKind;
  readonly goal: number;
  // The bouquets clearing it pays, fixed when it was offered.
  readonly bounty: number;
  readonly score: number;
  // The current turn, counted from 1.
  readonly turn: number;
  readonly turns: number;
  // Rerolls are shared across the encounter's turns.
  readonly rerollsLeft: number;
  // For each act scored on the preceding turn, the consecutive turns it has scored so far; an act missing from it has no streak.
  readonly streaks: Readonly<Partial<Record<ActKind, number>>>;
  // What the crowd asks of this turn's line-up, if it asks anything.
  readonly request?: Request;
  // Whether the player chose Fit this turn, which lasts until the turn is committed.
  readonly fitted?: boolean;
  // Whether a Claque fulfils this turn's request, whatever the line-up; it lasts for the turn.
  readonly claqued?: boolean;
  // Whether Mastery already covers this turn's request, which a Claque cannot then be used on; set when the turn begins.
  readonly coveredByMastery?: boolean;
  // The face values a rule silences for the encounter: their dice add nothing to an act, trigger no trait and are never Wild.
  readonly mutedValues?: readonly number[];
  // For each die, the Tricks that targeted it this encounter, which Tempered dice count.
  readonly trickTargets?: Readonly<Partial<Record<DieId, number>>>;
  // Whether a Sheltering face already granted its Parasol this encounter.
  readonly sheltered?: boolean;
}

export type DefeatReason = 'goalMissed' | 'emptyPool';

// An encounter a round offers, with what the player sees before choosing it.
export interface Offer {
  readonly kind: EncounterKind;
  readonly goal: number;
  readonly bounty: number;
}

// Where bouquets came from: a line of a cleared bill, or a gain outside one, during a turn or between encounters.
export type IncomeSource = 'bounty' | 'momentum' | 'skipShop';

export interface BillLine {
  readonly source: IncomeSource;
  readonly bouquets: number;
}

// A cleared encounter's itemised income, final once every choice the encounter left is made.
export interface Bill {
  readonly lines: readonly BillLine[];
  readonly total: number;
}

// The cycle the current round belongs to; its Jury is known from the cycle's first round.
export interface Cycle {
  // 1, 2 or 3.
  readonly number: number;
  // The round that closes the cycle: 6, 12 or 18.
  readonly juryRound: number;
  // The final cycle closes on the Academy.
  readonly jury: 'jury' | 'academy';
}

// A Trick held in a Trick slot; copies of one Trick stack in a slot.
export interface TrickStack {
  readonly id: 'nudge';
  readonly copies: number;
  // The Trick's run-long usage level: a use costs nothing at 0 and 2^Strain bouquets otherwise.
  readonly strain: number;
}

// A Charm stack occupies one of the Charm slots; the Charm framework gives it its rules.
export interface CharmStack {
  readonly id: string;
  readonly copies: number;
}

// What a die reward gives, held by the choice that asks which die makes room for it.
export type DieReward =
  | { readonly kind: 'newDie'; readonly size: number }
  | { readonly kind: 'revival'; readonly die: DieId };

// A question the player must answer before anything else; each kind of choice has its own type and its own answers.
export type PendingChoice =
  // Every die scored: upgrade a die, or revive a removed die, whichever is possible.
  | { readonly type: 'momentum'; readonly canUpgrade: boolean; readonly canRevive: boolean }
  // A die reward with a full pool: discard a die for it, or decline.
  | { readonly type: 'fullPool'; readonly reward: DieReward }
  // An item arriving with both Sleeves full: replace the item of one Sleeve with it, or let it go.
  | { readonly type: 'fullSleeves'; readonly item: SleeveItem };

// Where the run stands, which decides the actions it accepts.
export type Phase =
  // The round's encounters are on offer, and the player picks one.
  | { readonly kind: 'roundChoice'; readonly offers: readonly Offer[] }
  // A turn of the encounter is under way: the dice show, and the player may reroll or commit.
  | { readonly kind: 'encounter' }
  // The player must answer the first choice, and only its answers are legal.
  | { readonly kind: 'pending'; readonly choices: readonly PendingChoice[] }
  // The encounter's goal was reached and its choices are made; its bill is paid.
  | { readonly kind: 'cleared'; readonly bill: Bill }
  // The run is over: the Academy of round 18 was cleared.
  | { readonly kind: 'victory' }
  // The run is over.
  | { readonly kind: 'defeat'; readonly reason: DefeatReason };

export interface RunState {
  readonly seed: number;
  readonly tuning: Tuning;
  readonly generator: Generator;
  readonly pool: readonly Curio[];
  // The level each act has reached over the run; an act missing from it is at level 1.
  readonly actLevels: Readonly<Partial<Record<ActKind, number>>>;
  readonly bouquets: number;
  // Two Trick slots, each empty or holding a stack.
  readonly tricks: readonly [TrickStack | null, TrickStack | null];
  readonly charms: readonly CharmStack[];
  // Two Sleeves, left and right, each empty or holding an Alteration or a Claque.
  readonly sleeves: readonly (SleeveItem | null)[];
  // Parasols held, each warding one failed Heckle or Snub until used.
  readonly parasols: number;
  // The current round, counted from 1 to 18.
  readonly round: number;
  readonly cycle: Cycle;
  // Dice a Heckle destroyed below D4, waiting for a revival; the latest removed is revived first.
  readonly removed: readonly Curio[];
  // The id the next new die takes, so that no die of the run shares an id with another.
  readonly nextDieId: DieId;
  readonly phase: Phase;
  // The encounter being played, or the last one played while between encounters.
  readonly encounter: Encounter;
}
