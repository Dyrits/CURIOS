// The state of a run: everything the rules need to continue it, as immutable data.

import type { FavourIdentifier } from './favours';
import type { Generator } from './random';
import type { Request, ScandalIdentifier } from './request';
import type { JuryRuleIdentifier, RuleIdentifier } from './jury';
import type { PatronageIdentifier } from './shop-catalogue';
import type { SleeveItem } from './sleeves';
import type { DieTraitIdentifier, FaceTraitIdentifier } from './traits';
import type { ActKind, EncounterKind, Tuning } from './tuning';

export type DieIdentifier = number;

// One physical face of a die.
export interface Face {
  // Between 1 and 12.
  readonly value: number;
  // Up to two face traits, dormant while the face is inactive.
  readonly traits: readonly FaceTraitIdentifier[];
  // A face that a downgrade deactivated is kept, inactive, until an upgrade reactivates it.
  readonly active: boolean;
  // The die size at which the face joined the die, which decides which upgrades reactivate it.
  readonly appearedAt: number;
  // A value an Echo or an Exchange lent the face until the encounter ends, which it shows in place of its own.
  readonly borrowed?: number;
}

// A Curio: a playable die, with its face set and the face it shows.
export interface Curio {
  readonly id: DieIdentifier;
  // Every physical face the die has ever had, active or not; the active ones make its size.
  readonly faces: readonly Face[];
  // Up to two die traits.
  readonly traits: readonly DieTraitIdentifier[];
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
  // What the crowd asks of each turn's line-up, in turn order, drawn when the encounter was offered; the turn's request is requests[turn - 1], if the crowd asks anything of it.
  readonly requests: readonly Request[];
  // What Whispers took off the Éclat, until the encounter ends.
  readonly eclatPenalty: number;
  // Stage fright: a die lands hidden on the next roll.
  readonly frightNext: boolean;
  // The dice that landed hidden this turn, until it is committed; the interface hides their values.
  readonly hidden: readonly DieIdentifier[];
  // The Scandals struck on this turn whose effect only touches later turns; if the encounter ends on it, they carry over.
  readonly carrying: readonly ScandalIdentifier[];
  // Whether the player chose Fit this turn, which lasts until the turn is committed.
  readonly fitted?: boolean;
  // Whether the player took a Curtain call: every request left is played, and the encounter ends with the last one.
  readonly curtain?: boolean;
  // Whether the player bowed: the encounter ended early, and pays for the turns left.
  readonly bowed?: boolean;
  // Whether the encounter is won and only the choices it leaves remain before its bill.
  readonly won?: boolean;
  // Income the encounter has earned beyond its bounty, itemised on the bill.
  readonly earned?: readonly BillLine[];
  // The dice rerolled this turn, forgotten when the next turn starts.
  readonly rerolled: readonly DieIdentifier[];
  // The names of the distinct line-ups the encounter has scored so far.
  readonly lineUps: readonly string[];
  // The dice a Trick targeted this turn, forgotten when the next turn starts.
  readonly tricked?: readonly DieIdentifier[];
  // How many Trick uses this encounter did not raise Strain, by Sleight.
  readonly strainSpared?: number;
  // The rule a Jury or the Academy sits under, for the encounter's whole length.
  readonly rule?: RuleIdentifier;
  // Whether a Claque fulfils this turn's request, whatever the line-up; it lasts for the turn.
  readonly claqued?: boolean;
  // Whether Mastery already covers this turn's request, which a Claque cannot then be used on; set when the turn begins.
  readonly coveredByMastery?: boolean;
  // The face values a rule silences for the encounter: their dice add nothing to an act, trigger no trait and are never Wild.
  readonly mutedValues?: readonly number[];
  // For each die, the Tricks that targeted it this encounter, which Tempered dice count.
  readonly trickTargets?: Readonly<Partial<Record<DieIdentifier, number>>>;
  // Whether a Sheltering face already granted its Parasol this encounter.
  readonly sheltered?: boolean;
  // The Charms with a use once per encounter that have spent it this encounter, by id.
  readonly charmsUsed?: readonly string[];
}

// What the run has done so far, which some Charms count.
export interface Tally {
  // The rounds skipped for their Favour.
  readonly roundsSkipped: number;
  // The Alterations used from a Sleeve.
  readonly alterationsUsed: number;
  // The act levels bought in the shop.
  readonly levelsBought: number;
}

export type DefeatReason = 'goalMissed' | 'emptyPool';

// An encounter a round offers, with what the player sees before choosing it.
export interface Offer {
  readonly kind: EncounterKind;
  readonly goal: number;
  readonly bounty: number;
  // The crowd's requests for the encounter's turns, in order.
  readonly requests: readonly Request[];
  // The rule a Jury or the Academy sits under.
  readonly rule?: RuleIdentifier;
}

// Where bouquets came from: a line of a cleared bill, or a gain outside one, during a turn or between encounters.
export type IncomeSource = 'bounty' | 'bow' | 'ovation' | 'momentum' | 'skipShop' | 'charm' | 'spectacle' | 'sale';

export interface BillLine {
  readonly source: IncomeSource;
  // The Charm that paid, for a line whose source is a Charm.
  readonly charm?: string;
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
  // The rule its Jury sits under, known from the cycle's start.
  readonly rule: RuleIdentifier;
}

// A Trick held in a Trick slot; copies of one Trick stack in a slot.
export type TrickIdentifier = 'nudge' | 'echo' | 'exchange' | 'whistle';

export interface TrickStack {
  readonly id: TrickIdentifier;
  readonly copies: number;
  // The Trick's run-long usage level: a use costs nothing at 0 and 2^Strain bouquets otherwise.
  readonly strain: number;
}

// A Charm stack occupies one of the Charm slots; the Charm's own record gives it its rules, and the stack's position in the slots its trigger order.
export interface CharmStack {
  readonly id: string;
  readonly copies: number;
  // What a Charm that remembers has counted, kept by the stack and kept when a copy joins it; absent until the Charm first changes it, when it stands at the Charm's initial value.
  readonly memory?: number;
}

// What a die reward gives, held by the choice that asks which die makes room for it.
export type DieReward =
  | { readonly kind: 'newDie'; readonly size: number }
  | { readonly kind: 'revival'; readonly die: DieIdentifier };

// A question the player must answer before anything else; each kind of choice has its own type and its own answers.
export type PendingChoice =
  // Every die scored: upgrade a die, or revive a removed die, whichever is possible.
  | { readonly type: 'momentum'; readonly canUpgrade: boolean; readonly canRevive: boolean }
  // A die reward with a full pool: discard a die for it, or decline.
  | { readonly type: 'fullPool'; readonly reward: DieReward }
  // A Favour's Alteration: take one of these into a Sleeve, or let it go.
  | { readonly type: 'alteration'; readonly options: readonly SleeveItem[] }
  // A Favour's act level: raise one of these acts by a level.
  | { readonly type: 'actLevel'; readonly options: readonly ActKind[] }
  // A Favour's die upgrade: upgrade a die of the pool, or let it go.
  | { readonly type: 'dieUpgrade' }
  // A Charm gained with every slot full: replace a stack, discarding its copies, or let the Charm go.
  | { readonly type: 'charmSlot'; readonly charm: string }
  // A failed Heckle: a die of the player's choice decays, or is destroyed at D4.
  | { readonly type: 'heckle' }
  // Clearing a Jury: take one of three Tricks.
  | { readonly type: 'trick'; readonly options: readonly TrickIdentifier[] }
  // A Trick gained with both Trick slots full: replace a stack, discarding its copies, or let the Trick go.
  | { readonly type: 'trickSlot'; readonly trick: TrickIdentifier }
  // A clean performance: take 6 bouquets, a new D6, or two die upgrades (when a die can grow).
  | { readonly type: 'ovation'; readonly canUpgrade: boolean }
  // An item arriving with both Sleeves full: replace the item of one Sleeve with it, or let it go.
  | { readonly type: 'fullSleeves'; readonly item: SleeveItem };

// The round's encounters are on offer, and the player picks one, or skips the round for its Favour.
export interface RoundChoice {
  readonly kind: 'roundChoice';
  readonly offers: readonly Offer[];
  // The Favour skipping the round grants; a Jury round shows none and cannot be skipped.
  readonly favour?: FavourIdentifier;
}

// The goal was reached before the last turn: bow, ending the encounter with its pay, or call a Curtain call over every request left.
// A Curtain call is offered only while a request remains; the pay and Word of mouth are those a Bow would give.
export interface BowChoice {
  readonly kind: 'bowChoice';
  readonly canCurtain: boolean;
  readonly pay: number;
  readonly wordOfMouth: number;
}

// What a shop ware is: a Charm, an Alteration, an act level, a Spectacle or a Patronage.
export type WareKind = 'charm' | 'alteration' | 'level' | 'spectacle' | 'patronage';

export interface Ware {
  readonly kind: WareKind;
  // The Charm, Alteration, Spectacle or Patronage; 'level' for an act level.
  readonly id: string;
  // The base price after the price scale, before any stack, product of the day or free Charm.
  readonly price: number;
  // Whether this is the product of the day, at half price.
  readonly daily: boolean;
  readonly sold: boolean;
  // The acts an act level offers to raise one of.
  readonly options?: readonly ActKind[];
  // The cycle a Patronage belongs to.
  readonly cycle?: number;
}

export interface Shop {
  readonly wares: readonly Ware[];
  // The refreshes made in this shop, which raise the next one's cost.
  readonly refreshes: number;
  // The ware Nest Egg keeps across refreshes, by position.
  readonly reserved: number | null;
  // How many Charms are free of charge in this shop, from Favours.
  readonly freeCharms: number;
  readonly freeRefresh: boolean;
}

// The player is in the shop after a cleared encounter.
export interface ShopPhase {
  readonly kind: 'shop';
  readonly shop: Shop;
}

// Where the run stands, which decides the actions it accepts.
export type Phase =
  | RoundChoice
  // A turn of the encounter is under way: the dice show, and the player may reroll or commit.
  | { readonly kind: 'encounter' }
  // The player must answer the first choice, and only its answers are legal.
  // Once the last is answered, the run goes on to `resume` when there is one, and to the end of the turn otherwise.
  | { readonly kind: 'pending'; readonly choices: readonly PendingChoice[]; readonly resume?: RoundChoice }
  | BowChoice
  | ShopPhase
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
  // How many times each act has scored over the run, which earns its Mastery stars; an act missing from it has scored none.
  readonly scorings: Readonly<Partial<Record<ActKind, number>>>;
  readonly bouquets: number;
  // Parasols held: each wards one failed Heckle or Snub, is spent automatically and lasts until used.
  readonly parasols: number;
  // Scandals that struck at the end of an encounter and land on the next one played.
  readonly carried: readonly ScandalIdentifier[];
  // Two Trick slots, each empty or holding a stack.
  readonly tricks: readonly [TrickStack | null, TrickStack | null];
  readonly charms: readonly CharmStack[];
  readonly tally: Tally;
  // Two Sleeves, left and right, each empty or holding an Alteration or a Claque.
  readonly sleeves: readonly (SleeveItem | null)[];
  // The current round, counted from 1 to 18.
  readonly round: number;
  readonly cycle: Cycle;
  // Dice a Heckle destroyed below D4, waiting for a revival; the latest removed is revived first.
  readonly removed: readonly Curio[];
  // The Favours the current cycle's rounds have shown, none of which a later round of the cycle shows again.
  readonly favoursSeen: readonly FavourIdentifier[];
  // Whether "An encore of favour" doubles the next Favour taken, however many rounds are played before.
  readonly favourDoubled: boolean;
  // The Patronages bought, each a permanent upgrade of the run.
  readonly patronages: readonly PatronageIdentifier[];
  // The Patronage on offer in each cycle's shops, by cycle counted from 0: drawn once, on offer until bought or until the Jury.
  readonly patronageOffers: Readonly<Partial<Record<number, { readonly id: PatronageIdentifier; readonly bought: boolean } | null>>>;
  // The rule of each Jury drawn so far, by the round it closes, and those drawn this run, which no later Jury draws again.
  readonly juryRules: Readonly<Partial<Record<number, RuleIdentifier>>>;
  readonly juryUsed: readonly JuryRuleIdentifier[];
  // The score a Bow carries into the next encounter played, kept through skipped rounds and spent when that encounter starts.
  readonly wordOfMouth: number;
  // What the next encounter played starts with beyond the tuning, spent when it starts.
  readonly nextEncounter: { readonly rerolls: number };
  // What the next shop entered gives, spent when it opens: Charms free of charge, and whether refreshes cost nothing.
  readonly shopPerks: { readonly freeCharms: number; readonly freeRefresh: boolean };
  // The id the next new die takes, so that no die of the run shares an id with another.
  readonly nextDieIdentifier: DieIdentifier;
  readonly phase: Phase;
  // The encounter being played, or the last one played while between encounters.
  readonly encounter: Encounter;
}
