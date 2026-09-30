// Charms: records with hooks by trigger point, the stacks that hold them in slot order, and gaining, replacing and moving them.

import type { GameEvent } from './events';
import type { ActDie } from './line-up';
import { charmCatalogue } from './charm-catalogue';
import { applied, openChoice } from './pool';
import type { BillLine, CharmStack, RunState } from './state';
import { rejected, type Applied, type Step } from './step';
import type { ActKind } from './tuning';

export type CharmRarity = 'common' | 'uncommon' | 'rare';

// An act of the turn's line-up as a Charm reads it.
export interface ActInfo {
  readonly act: ActKind;
  readonly dice: readonly ActDie[];
  // How many Pairs the act counts as: 1 for a Pair, more for an even-sized n of a kind while Double Take is held, else 0.
  readonly pairs: number;
}

// The turn's line-up as a Charm reads it, before any Charm has acted.
export interface LineUpInfo {
  readonly state: RunState;
  // Highest Applause × Encore first, as the cascade tells them.
  readonly acts: readonly ActInfo[];
  readonly pairs: number;
}

// A die scoring in an act.
export interface DieContext {
  readonly lineUp: LineUpInfo;
  readonly act: ActInfo;
  readonly die: ActDie;
  // Counted from 0 over the dice of the line-up, in the order the cascade tells them.
  readonly position: number;
}

export interface ActContext {
  readonly lineUp: LineUpInfo;
  readonly act: ActInfo;
}

// What a die-triggered or act-specific Charm adds to the act it acts on.
export interface Bonus {
  readonly applause?: number;
  readonly encore?: number;
}

// What a hand-wide Charm does: Applause and Encore for the Lead act, and Éclat added or multiplied.
export interface HandEffect {
  readonly applause?: number;
  readonly encore?: number;
  readonly eclat?: number;
  readonly eclatMultiplier?: number;
}

// A Charm is a record with optional hooks by trigger point.
// Each hook receives the number of copies in the stack and says what they do: a hook that ignores them makes a copy worth nothing.
// Hooks for a request and for the shop come with the tickets that build them.
export interface Charm {
  readonly id: string;
  readonly name: string;
  readonly rarity: CharmRarity;
  // The base price in bouquets, before the shop's scale.
  readonly price: number;
  readonly description: string;
  // On a die scoring: acts on the act the die belongs to.
  readonly die?: (context: DieContext, copies: number) => Bonus | undefined;
  // On an act: acts on that act.
  readonly act?: (context: ActContext, copies: number) => Bonus | undefined;
  // Hand-wide: Applause and Encore go to the Lead act, Éclat is added to or multiplied.
  readonly hand?: (lineUp: LineUpInfo, copies: number) => HandEffect | undefined;
  // On a die scoring: how many more times the die scores again, with every effect it triggers.
  readonly retrigger?: (context: DieContext, copies: number) => number;
  // When an encounter is won: the bouquets it pays.
  readonly encounterEnd?: (context: { readonly state: RunState }, copies: number) => { readonly bouquets: number } | undefined;
}

// The core knows two Charms by name, because the ledger makes each a rule: Mirror copies the Charm to its right, Double Take changes how Pairs count.
const MIRROR = 'mirror';
export const DOUBLE_TAKE = 'doubleTake';

export function charmById(id: string): Charm {
  const charm = charmCatalogue.get(id);
  if (charm === undefined) throw new Error(`There is no Charm called ${id}.`);
  return charm;
}

// A stack as it triggers: from its slot, with its copies, by the rules of a Charm that is its own or, for a Mirror, the one it copies.
export interface Trigger {
  readonly slot: number;
  readonly charm: Charm;
  readonly copies: number;
}

// The triggers in slot order.
// A Mirror triggers the first Charm to its right that is not a Mirror, as many times as it has copies; a Mirror with no such Charm does nothing.
export function triggersOf({ charms }: RunState): readonly Trigger[] {
  return charms.flatMap((stack, slot): Trigger[] => {
    if (stack.id !== MIRROR) return [{ slot, charm: charmById(stack.id), copies: stack.copies }];
    const copied = charms.slice(slot + 1).find((other) => other.id !== MIRROR);
    return copied === undefined ? [] : [{ slot, charm: charmById(copied.id), copies: stack.copies }];
  });
}

export const doubleTakeHeld = (state: RunState): boolean =>
  triggersOf(state).some(({ charm }) => charm.id === DOUBLE_TAKE);

// Adds a Charm: a copy joins the stack already held, a new stack takes the first free slot, and with every slot full the player must choose.
export function gainCharm(state: RunState, id: string): Applied {
  charmById(id);
  const slotHeld = state.charms.findIndex((stack) => stack.id === id);
  const stackHeld = state.charms[slotHeld];
  if (stackHeld !== undefined) {
    const copies = stackHeld.copies + 1;
    return applied(withStackAt(state, slotHeld, { id, copies }), [
      { type: 'charmGained', charm: id, slot: slotHeld, copies },
    ]);
  }
  if (state.charms.length < state.tuning.charmSlots) {
    const slot = state.charms.length;
    return applied({ ...state, charms: [...state.charms, { id, copies: 1 }] }, [
      { type: 'charmGained', charm: id, slot, copies: 1 },
    ]);
  }
  return applied(openChoice(state, { type: 'charmSlot', charm: id }), []);
}

const withStackAt = (state: RunState, slot: number, stack: CharmStack): RunState => ({
  ...state,
  charms: state.charms.map((other, index) => (index === slot ? stack : other)),
});

// Replaces the stack in a slot with a new Charm, discarding all the copies it held.
export function replaceCharm(state: RunState, slot: number, id: string): Step {
  const discarded = Number.isInteger(slot) ? state.charms[slot] : undefined;
  if (discarded === undefined) return rejected('noSuchCharm');
  return applied(withStackAt(state, slot, { id, copies: 1 }), [
    { type: 'charmReplaced', slot, charm: id, discarded: discarded.id, discardedCopies: discarded.copies },
  ]);
}

// Moves the stack in one slot to another, shifting the stacks between.
export function moveCharm(state: RunState, from: number, to: number): Step {
  const moved = Number.isInteger(from) ? state.charms[from] : undefined;
  if (moved === undefined || !Number.isInteger(to) || state.charms[to] === undefined) return rejected('noSuchCharm');
  const others = state.charms.filter((_, slot) => slot !== from);
  const charms = [...others.slice(0, to), moved, ...others.slice(to)];
  return applied({ ...state, charms }, [{ type: 'charmMoved', from, to }]);
}

// What the Charms pay when an encounter is won: a bill line for each, and the events that tell it.
export function encounterEndIncome(
  state: RunState,
): readonly { readonly line: BillLine; readonly events: readonly GameEvent[] }[] {
  return triggersOf(state).flatMap(({ slot, charm, copies }) => {
    const bouquets = charm.encounterEnd?.({ state }, copies)?.bouquets ?? 0;
    if (bouquets <= 0) return [];
    const line: BillLine = { source: 'charm', charm: charm.id, bouquets };
    const events: GameEvent[] = [
      { type: 'charmTriggered', slot, charm: charm.id, effect: 'bouquets', count: bouquets },
      { type: 'bouquetsGained', ...line },
    ];
    return [{ line, events }];
  });
}
