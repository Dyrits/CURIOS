// Charms: records with hooks by trigger point, the stacks that hold them in slot order, and gaining, replacing and moving them.

import { showingValue, type Roll } from './dice';
import type { GameEvent } from './events';
import type { ActDie } from './line-up';
import { charmCatalogue } from './charm-catalogue';
import { applied, openChoice } from './pool';
import { drawFraction } from './random';
import type { BillLine, CharmStack, Curio, RunState } from './state';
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

interface ActContext {
  readonly lineUp: LineUpInfo;
  readonly act: ActInfo;
}

// What a die-triggered or act-specific Charm adds to the act it acts on.
export interface Bonus {
  readonly applause?: number;
  readonly encore?: number;
}

// What a hand-wide Charm does: Applause and Encore for the Lead act, and Éclat added or multiplied.
interface HandEffect {
  readonly applause?: number;
  readonly encore?: number;
  readonly eclat?: number;
  readonly eclatMultiplier?: number;
}

// What an encounter has beyond the tuning's turns and rerolls.
interface EncounterShape {
  readonly turns?: number;
  readonly rerolls?: number;
}

// The turn just scored, as a Charm that remembers reads it.
interface TurnRecord {
  // The acts the line-up scored.
  readonly acts: readonly ActKind[];
  // Whether any die was rerolled during the turn.
  readonly rerolledAny: boolean;
}

// What a Charm that remembers counts, in a number kept by its stack.
// A Mirror copying the Charm reads the copied stack's number and never changes it: only the stack itself remembers.
interface CharmMemory {
  readonly initial: number;
  // After a turn is scored: the new number.
  readonly afterTurn?: (turn: TurnRecord, memory: number) => number;
  // When dice are rerolled: the new number.
  readonly onReroll?: (memory: number) => number;
  // When an encounter is cleared: the new number.
  readonly afterEncounter?: (memory: number) => number;
}

// A Charm is a record with optional hooks by trigger point.
// Each hook receives the number of copies in the stack and says what they do: a hook that ignores them makes a copy worth nothing.
// A Charm that remembers declares a memory, which its scoring hooks read as their last argument.
export interface Charm {
  readonly id: string;
  readonly name: string;
  readonly rarity: CharmRarity;
  // The base price in bouquets, before the shop's scale.
  readonly price: number;
  readonly description: string;
  readonly memory?: CharmMemory;
  // On a die scoring: acts on the act the die belongs to.
  readonly die?: (context: DieContext, copies: number, memory: number) => Bonus | undefined;
  // On an act: acts on that act.
  readonly act?: (context: ActContext, copies: number, memory: number) => Bonus | undefined;
  // Hand-wide: Applause and Encore go to the Lead act, Éclat is added to or multiplied.
  readonly hand?: (lineUp: LineUpInfo, copies: number, memory: number) => HandEffect | undefined;
  // On a die scoring: how many more times the die scores again, with every effect it triggers.
  readonly retrigger?: (context: DieContext, copies: number, memory: number) => number;
  // When an encounter starts: the turns and rerolls it has beyond the tuning's, read from the copies alone.
  readonly encounterShape?: (copies: number) => EncounterShape;
  // After dice are rolled: the die as it now shows, when the Charm changes it.
  readonly afterRoll?: (die: Curio, copies: number) => Curio | undefined;
  // When an encounter is won: the bouquets it pays.
  readonly encounterEnd?: (context: { readonly state: RunState }, copies: number) => { readonly bouquets: number } | undefined;
  // After an encounter is cleared: the chance that each copy of the stack is destroyed.
  readonly breakChance?: number;
  // After the turn scores and before its request resolves, so that a Parasol it grants wards that turn: how many, once per encounter.
  readonly shelter?: (context: { readonly state: RunState; readonly acts: readonly ActKind[] }, copies: number) => number;
  // Once per encounter, the bouquets the player may pay instead of a Heckle's decay.
  readonly ransom?: number;
  // The Parasols granted after the first Heckle each encounter resolves.
  readonly afterHeckle?: { readonly parasols: number };
}

// The core knows two Charms by name, because the ledger makes each a rule: Mirror copies the Charm to its right, Double Take changes how Pairs count.
const MIRROR = 'mirror';
const DOUBLE_TAKE = 'doubleTake';

export function charmByIdentifier(id: string): Charm {
  const charm = charmCatalogue.get(id);
  if (charm === undefined) throw new Error(`There is no Charm called ${id}.`);
  return charm;
}

// A stack as it triggers: from its slot, with its copies, by the rules of a Charm that is its own or, for a Mirror, the one it copies.
interface Trigger {
  readonly slot: number;
  readonly charm: Charm;
  readonly copies: number;
  // What the stack whose Charm it is remembers, which is the copied stack's for a Mirror.
  readonly memory: number;
}

const memoryOf = (stack: CharmStack, charm: Charm): number => stack.memory ?? charm.memory?.initial ?? 0;

// The triggers in slot order.
// A Mirror triggers the first Charm to its right that is not a Mirror, as many times as it has copies; a Mirror with no such Charm does nothing.
export function triggersOf({ charms }: RunState): readonly Trigger[] {
  return charms.flatMap((stack, slot): Trigger[] => {
    const own = stack.id === MIRROR ? charms.slice(slot + 1).find((other) => other.id !== MIRROR) : stack;
    if (own === undefined) return [];
    const charm = charmByIdentifier(own.id);
    return [{ slot, charm, copies: stack.copies, memory: memoryOf(own, charm) }];
  });
}

export const doubleTakeHeld = (state: RunState): boolean =>
  triggersOf(state).some(({ charm }) => charm.id === DOUBLE_TAKE);

// The Charm slots the run has: the tuning's, and one more with the Patronage of a seventh slot.
export const charmSlotsOf = (state: RunState): number => state.tuning.charmSlots + (state.patronages.includes('charmSlot') ? 1 : 0);

// Adds a Charm: a copy joins the stack already held, a new stack takes the first free slot, and with every slot full the player must choose.
export function gainCharm(state: RunState, id: string): Applied {
  charmByIdentifier(id);
  const slotHeld = state.charms.findIndex((stack) => stack.id === id);
  const stackHeld = state.charms[slotHeld];
  if (stackHeld !== undefined) {
    const copies = stackHeld.copies + 1;
    return applied(withStackAt(state, slotHeld, { ...stackHeld, copies }), [
      { type: 'charmGained', charm: id, slot: slotHeld, copies },
    ]);
  }
  if (state.charms.length < charmSlotsOf(state)) {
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

// The turns and rerolls the Charms give an encounter about to start, on top of the tuning's.
export function encounterShapeOf(state: RunState): Required<EncounterShape> {
  return triggersOf(state).reduce(
    (shape, { charm, copies }) => {
      const given = charm.encounterShape?.(copies);
      return { turns: shape.turns + (given?.turns ?? 0), rerolls: shape.rerolls + (given?.rerolls ?? 0) };
    },
    { turns: 0, rerolls: 0 },
  );
}

// The stacks with each Charm that remembers given a new number; a Mirror remembers nothing, whatever it copies.
function remembering(state: RunState, next: (memory: CharmMemory, number: number) => number | undefined): RunState {
  const charms = state.charms.map((stack): CharmStack => {
    const memory = stack.id === MIRROR ? undefined : charmByIdentifier(stack.id).memory;
    if (memory === undefined) return stack;
    const changed = next(memory, stack.memory ?? memory.initial);
    return changed === undefined ? stack : { ...stack, memory: changed };
  });
  return { ...state, charms };
}

// Lets the Charms that remember count the turn just scored.
export const rememberTurn = (state: RunState, turn: TurnRecord): RunState =>
  remembering(state, (memory, number) => memory.afterTurn?.(turn, number));

// Lets the Charms that remember count a reroll.
export const rememberReroll = (state: RunState): RunState =>
  remembering(state, (memory, number) => memory.onReroll?.(number));

// What follows a cleared encounter for the Charms: those that remember count it, and each copy of a Charm that breaks may be destroyed.
export function afterEncounter(state: RunState): { readonly state: RunState; readonly events: readonly GameEvent[] } {
  const counted = remembering(state, (memory, number) => memory.afterEncounter?.(number));
  let generator = counted.generator;
  const events: GameEvent[] = [];
  const charms: CharmStack[] = [];
  for (const stack of counted.charms) {
    const chance = stack.id === MIRROR ? undefined : charmByIdentifier(stack.id).breakChance;
    if (chance === undefined) {
      charms.push(stack);
      continue;
    }
    let lost = 0;
    for (let copy = 0; copy < stack.copies; copy++) {
      const draw = drawFraction(generator);
      generator = draw.generator;
      if (draw.fraction < chance) lost++;
    }
    const copies = stack.copies - lost;
    if (lost > 0) events.push({ type: 'charmBroke', slot: charms.length, charm: stack.id, lost, copies });
    if (copies > 0) charms.push({ ...stack, copies });
  }
  return { state: { ...counted, charms, generator }, events };
}

// Lets the Charms that change dice after a roll do so to the dice just rolled, which the roll told as they landed.
export function afterRoll(
  state: RunState,
  pool: readonly Curio[],
  rolls: readonly Roll[],
): { readonly pool: readonly Curio[]; readonly events: readonly GameEvent[] } {
  const rolled = new Set(rolls.map(({ die }) => die));
  const events: GameEvent[] = [];
  const triggers = triggersOf(state);
  const changed = pool.map((die) => {
    if (!rolled.has(die.id)) return die;
    let current = die;
    for (const { slot, charm, copies } of triggers) {
      const next = charm.afterRoll?.(current, copies);
      if (next === undefined) continue;
      events.push({ type: 'dieTurned', slot, charm: charm.id, die: die.id, from: showingValue(current), to: showingValue(next) });
      current = next;
    }
    return current;
  });
  return { pool: changed, events };
}

const usedThisEncounter = (state: RunState, charm: string): boolean => state.encounter.charmsUsed?.includes(charm) ?? false;

const markedUsed = (state: RunState, charm: string): RunState => ({
  ...state,
  encounter: { ...state.encounter, charmsUsed: [...(state.encounter.charmsUsed ?? []), charm] },
});

const grantingParasols = (state: RunState, slot: number, charm: string, parasols: number): Applied =>
  applied({ ...markedUsed(state, charm), parasols: state.parasols + parasols }, [
    { type: 'charmTriggered', slot, charm, effect: 'parasols', count: parasols },
    { type: 'parasolGained', parasols: state.parasols + parasols },
  ]);

// Lets the Charms that shelter grant their Parasols for the turn just scored, once per encounter each.
export function settleCharms(state: RunState, acts: readonly ActKind[]): { state: RunState; events: readonly GameEvent[] } {
  let current = state;
  const events: GameEvent[] = [];
  for (const { slot, charm, copies } of triggersOf(state)) {
    if (charm.shelter === undefined || usedThisEncounter(current, charm.id)) continue;
    const parasols = charm.shelter({ state, acts }, copies);
    if (parasols <= 0) continue;
    const granted = grantingParasols(current, slot, charm.id, parasols);
    current = granted.state;
    events.push(...granted.events);
  }
  return { state: current, events };
}

// The ransom a Charm offers for a failed Heckle now, if the player can pay it: the Charm and its cost in bouquets.
export function ransomOffer(state: RunState): { readonly charm: string; readonly bouquets: number } | undefined {
  const trigger = triggersOf(state).find(({ charm }) => charm.ransom !== undefined && !usedThisEncounter(state, charm.id));
  const bouquets = trigger?.charm.ransom;
  return trigger === undefined || bouquets === undefined || state.bouquets < bouquets ? undefined : { charm: trigger.charm.id, bouquets };
}

// Pays the ransom of a Charm instead of a Heckle's decay, once per encounter.
export function payRansom(state: RunState): Step {
  const trigger = triggersOf(state).find(({ charm }) => charm.ransom !== undefined && !usedThisEncounter(state, charm.id));
  const bouquets = trigger?.charm.ransom;
  if (trigger === undefined || bouquets === undefined || state.bouquets < bouquets) return rejected('noRansom');
  return applied({ ...markedUsed(state, trigger.charm.id), bouquets: state.bouquets - bouquets }, [
    { type: 'ransomPaid', charm: trigger.charm.id, bouquets },
  ]);
}

// Lets the Charms that follow a Heckle grant their Parasols once it has resolved, the first one each encounter.
export function afterHeckle(step: Step): Step {
  if (step.kind !== 'applied' || step.state.phase.kind === 'defeat') return step;
  const { state } = step;
  const trigger = triggersOf(state).find(({ charm }) => charm.afterHeckle !== undefined && !usedThisEncounter(state, charm.id));
  const parasols = trigger?.charm.afterHeckle?.parasols;
  if (trigger === undefined || parasols === undefined) return step;
  const granted = grantingParasols(state, trigger.slot, trigger.charm.id, parasols);
  return applied(granted.state, [...step.events, ...granted.events]);
}

// The copies held of a Charm, a Mirror over it counting.
export const copiesHeld = (state: RunState, id: string): number =>
  triggersOf(state).reduce((sum, { charm, copies }) => sum + (charm.id === id ? copies : 0), 0);
