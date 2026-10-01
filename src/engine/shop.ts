// The shop after a cleared encounter: its wares and prices, buying, selling, refreshing, reserving and leaving.

import type { AlterationIdentifier } from "./alterations";
import { ALTERATION_IDS } from "./alterations";
import { charmCatalogue } from "./charm-catalogue";
import { charmSlotsOf, copiesHeld, gainCharm, replaceCharm } from "./charms";
import { unborrowed } from "./dice";
import type { GameEvent } from "./events";
import { CYCLE_LENGTH, ROUNDS } from "./layout";
import { hasPatronage } from "./patronage";
import { applied } from "./pool";
import { drawFraction, type Generator } from "./random";
import { openRound } from "./round";
import { PATRONAGE_IDS, type PatronageIdentifier, SPECTACLE_IDS, SPECTACLES, type SpectacleIdentifier } from "./shop-catalogue";
import { receiveSleeveItem } from "./sleeves";
import type { Curio, DieIdentifier, RunState, Shop, ShopPhase, Ware } from "./state";
import { type Applied, rejected, type Step } from "./step";
import { mapTricks } from "./tricks";
import type { ActKind, Tuning } from "./tuning";

// The wares in a shop: two Charms, an Alteration, an act level and a Spectacle, then the cycle's Patronage.
const SLOTS = ["charm", "charm", "alteration", "level", "spectacle"] as const;

// The price step nearest a scaled price, a tie going up.
export function priceOf(tuning: Tuning, base: number): number {
  const scaled = base * tuning.shop.priceScale;
  const [first = 0, ...rest] = tuning.shop.priceSteps;
  return rest.reduce((best, step) => (Math.abs(step - scaled) <= Math.abs(best - scaled) ? step : best), first);
}

// The product of the day's half price snaps down to a price step.
function halfPrice(tuning: Tuning, price: number): number {
  const down = tuning.shop.priceSteps.filter((step) => step <= price / 2);
  return down.at(-1) ?? Math.max(1, Math.floor(price / 2));
}

// What a Charm ware costs before the product of the day halves it: a copy of a held Charm costs its price times the stack it makes.
function listPrice(state: RunState, ware: Ware): number {
  const held = ware.kind === "charm" ? state.charms.find((stack) => stack.id === ware.id) : undefined;
  return held === undefined ? ware.price : ware.price * (held.copies + 1);
}

// What buying this ware costs now: a free Charm costs nothing, the product of the day half.
export function warePrice(state: RunState, shop: Shop, ware: Ware): number {
  if (ware.kind === "charm" && shop.freeCharms > 0) return 0;
  const list = listPrice(state, ware);
  return ware.daily ? halfPrice(state.tuning, list) : list;
}

// What a refresh costs now.
export function refreshCost(state: RunState, shop: Shop): number {
  if (shop.freeRefresh) return 0;
  const { refreshBase, refreshStep } = state.tuning.shop;
  return Math.max(0, refreshBase + refreshStep * shop.refreshes - (hasPatronage(state, "refresh") ? 1 : 0));
}

// What selling a Charm stack returns: half the price of one copy, at least 1, for each copy.
export function sellValue(state: RunState, charm: string, copies: number): number {
  const price = priceOf(state.tuning, charmCatalogue.get(charm)?.price ?? 0);
  return Math.max(1, Math.floor(price / 2)) * copies;
}

// Draws that carry the generator along.
class Draws {
  constructor(public generator: Generator) {}
  fraction(): number {
    const draw = drawFraction(this.generator);
    this.generator = draw.generator;
    return draw.fraction;
  }
  pick<T>(items: readonly T[]): T {
    const item = items[Math.floor(this.fraction() * items.length)];
    if (item === undefined) throw new Error("Nothing to pick from.");
    return item;
  }
  shuffle<T>(items: readonly T[]): T[] {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const other = Math.floor(this.fraction() * (index + 1));
      [shuffled[index], shuffled[other]] = [shuffled[other] as T, shuffled[index] as T];
    }
    return shuffled;
  }
}

// A Charm of the rarity the weights draw, other than those already in the shop.
function drawCharm(draws: Draws, tuning: Tuning, taken: readonly string[]): string {
  const [common, uncommon, rare] = tuning.shop.rarityWeights;
  const roll = draws.fraction() * (common + uncommon + rare);
  const rarity = roll < common ? "common" : roll < common + uncommon ? "uncommon" : "rare";
  const all = [...charmCatalogue.values()];
  const pool = all.filter((charm) => charm.rarity === rarity && !taken.includes(charm.id));
  return draws.pick(pool.length > 0 ? pool : all).id;
}

function drawWare(state: RunState, draws: Draws, kind: (typeof SLOTS)[number], taken: string[]): Ware {
  const { tuning } = state;
  switch (kind) {
    case "charm": {
      const id = drawCharm(draws, tuning, taken);
      taken.push(id);
      return { kind, id, price: priceOf(tuning, charmCatalogue.get(id)?.price ?? 0), daily: false, sold: false };
    }
    case "alteration":
      return { kind, id: draws.pick(ALTERATION_IDS), price: priceOf(tuning, tuning.shop.alterationPrice), daily: false, sold: false };
    case "level": {
      const options = tuning.shop.levelOptions + (hasPatronage(state, "levelChoice") ? 1 : 0);
      const acts = draws.shuffle(Object.keys(tuning.acts) as ActKind[]).slice(0, options);
      return { kind, id: "level", price: priceOf(tuning, tuning.shop.levelPrice), daily: false, sold: false, options: acts };
    }
    case "spectacle": {
      const id = draws.pick(SPECTACLE_IDS);
      return { kind, id, price: priceOf(tuning, SPECTACLES[id].price), daily: false, sold: false };
    }
  }
}

// The Patronage on offer after this round: its cycle's, drawn once and held until bought or until the Jury.
function patronageFor(state: RunState, draws: Draws): { ware: Ware | null; state: RunState } {
  const cycle = Math.floor(state.round / CYCLE_LENGTH);
  if (cycle >= ROUNDS / CYCLE_LENGTH) return { ware: null, state };
  let offers = state.patronageOffers;
  if (!(cycle in offers)) {
    const pool = PATRONAGE_IDS.filter((id) => !state.patronages.includes(id));
    offers = { ...offers, [cycle]: pool.length > 0 ? { id: draws.pick(pool), bought: false } : null };
  }
  const offer = offers[cycle];
  const next = { ...state, patronageOffers: offers };
  if (offer === null || offer === undefined || offer.bought) return { ware: null, state: next };
  return {
    ware: { kind: "patronage", id: offer.id, price: priceOf(state.tuning, state.tuning.shop.patronagePrice), daily: false, sold: false, cycle },
    state: next,
  };
}

// Fills the shop, keeping the wares given by position; one ware other than the Patronage is the product of the day.
function fillShop(state: RunState, keep: readonly (Ware | null)[]): { wares: readonly Ware[]; state: RunState } {
  const draws = new Draws(state.generator);
  const taken: string[] = [];
  const wares: Ware[] = SLOTS.map((kind, index) => {
    const kept = keep[index];
    if (kept !== null && kept !== undefined) {
      if (kept.kind === "charm") taken.push(kept.id);
      return kept;
    }
    return drawWare(state, draws, kind, taken);
  });
  const keptPatronage = keep[SLOTS.length];
  const drawn = keptPatronage === null || keptPatronage === undefined ? patronageFor(state, draws) : { ware: keptPatronage, state };
  if (drawn.ware !== null) wares.push(drawn.ware);
  const open = wares.flatMap((ware, index) => (ware.kind !== "patronage" && !ware.sold ? [index] : []));
  const daily = open.length > 0 ? draws.pick(open) : -1;
  const marked = wares.map((ware, index) => ({ ...ware, daily: index === daily }));
  return { wares: marked, state: { ...drawn.state, generator: draws.generator } };
}

// Enters the shop from the cleared screen: the Favours' free Charms and refreshes are spent on it.
export function toShop(state: RunState): Applied {
  const { freeCharms, freeRefresh } = state.shopPerks;
  const filled = fillShop({ ...state, shopPerks: { freeCharms: 0, freeRefresh: false } }, []);
  const shop: Shop = { wares: filled.wares, refreshes: 0, reserved: null, freeCharms, freeRefresh };
  return applied({ ...filled.state, phase: { kind: "shop", shop } }, [{ type: "shopOpened", wares: filled.wares }]);
}

const inShop = (state: RunState, shop: Shop, events: readonly GameEvent[]): Applied => applied({ ...state, phase: { kind: "shop", shop } }, events);

interface Purchase {
  readonly ware: number;
  // For an act level: the act to raise.
  readonly act?: ActKind;
  // For a Charm that needs a slot when every slot is full: the stack to replace.
  readonly replaceCharm?: number;
  // For The Twins: the die to copy, and the die to discard when the pool is full.
  readonly copy?: DieIdentifier;
  readonly discard?: DieIdentifier;
}

// Applies a Spectacle bought.
function applySpectacle(state: RunState, id: SpectacleIdentifier, purchase: Purchase): Step {
  switch (id) {
    case "hermit": {
      const gained = Math.min(24, state.bouquets);
      return applied({ ...state, bouquets: state.bouquets + gained }, [{ type: "bouquetsGained", source: "spectacle", bouquets: gained }]);
    }
    case "oracle": {
      const draws = new Draws(state.generator);
      const acts = draws.shuffle(Object.keys(state.tuning.acts) as ActKind[]).slice(0, 2);
      const levels = { ...state.actLevels };
      const events: GameEvent[] = [];
      for (const act of acts) {
        levels[act] = (levels[act] ?? 1) + 1;
        events.push({ type: "actLeveled", act, level: levels[act] ?? 1 });
      }
      const tally = { ...state.tally, levelsBought: state.tally.levelsBought + 2 };
      return applied({ ...state, generator: draws.generator, actLevels: levels, tally }, events);
    }
    case "wheel": {
      const rerolls = state.nextEncounter.rerolls + 3;
      return applied({ ...state, nextEncounter: { ...state.nextEncounter, rerolls } }, [{ type: "rerollsPromised", rerolls: 3 }]);
    }
    case "star": {
      const acts = Object.keys(state.tuning.acts) as ActKind[];
      const [most] = [...acts].sort((left, right) => (state.scorings[right] ?? 0) - (state.scorings[left] ?? 0));
      if (most === undefined) return applied(state, []);
      const scorings = { ...state.scorings, [most]: (state.scorings[most] ?? 0) + 4 };
      return applied({ ...state, scorings }, [{ type: "scoringsAdded", act: most, scorings: 4 }]);
    }
    case "lovers": {
      const parasols = state.parasols + 2;
      return applied({ ...state, parasols }, [{ type: "parasolGained", parasols }]);
    }
    case "magician": {
      const tricks = mapTricks(state.tricks, (stack) => ({ ...stack, strain: 0 }));
      return applied({ ...state, tricks }, [{ type: "strainCleared" }]);
    }
    case "twins": {
      const source = state.pool.find((die) => die.id === purchase.copy);
      if (source === undefined) return purchase.copy === undefined ? rejected("choiceNeeded") : rejected("dieNotInPool");
      let pool = state.pool;
      const events: GameEvent[] = [];
      if (pool.length >= state.tuning.poolLimit) {
        if (purchase.discard === undefined) return rejected("choiceNeeded");
        if (!pool.some((die) => die.id === purchase.discard)) return rejected("dieNotInPool");
        pool = pool.filter((die) => die.id !== purchase.discard);
        events.push({ type: "dieDiscarded", die: purchase.discard });
      }
      const copy: Curio = { ...source, id: state.nextDieIdentifier, faces: unborrowed(source).faces };
      events.push({ type: "dieGained", die: copy.id, size: copy.faces.filter((face) => face.active).length });
      return applied({ ...state, pool: [...pool, copy], nextDieIdentifier: state.nextDieIdentifier + 1 }, events);
    }
  }
}

// Applies a Patronage bought.
function applyPatronage(state: RunState, id: PatronageIdentifier): RunState {
  const next = { ...state, patronages: [...state.patronages, id] };
  return id === "sleeve" ? { ...next, sleeves: [...next.sleeves, null] } : next;
}

// Buys a ware: pays its price, applies it, and marks it sold.
// A ware that needs a choice of the player (an act, a Charm slot, a die) carries it in the purchase, and is refused without it.
export function buy(state: RunState, phase: ShopPhase, purchase: Purchase): Step {
  const { shop } = phase;
  const ware = Number.isInteger(purchase.ware) ? shop.wares[purchase.ware] : undefined;
  if (ware === undefined) return rejected("noSuchWare");
  if (ware.sold) return rejected("wareSold");
  const price = warePrice(state, shop, ware);
  if (state.bouquets < price) return rejected("notEnoughBouquets");
  const paid: RunState = { ...state, bouquets: state.bouquets - price };
  let result: Step;
  switch (ware.kind) {
    case "charm": {
      const held = paid.charms.some((stack) => stack.id === ware.id);
      if (!held && paid.charms.length >= charmSlotsOf(paid)) {
        if (purchase.replaceCharm === undefined) return rejected("choiceNeeded");
        result = replaceCharm(paid, purchase.replaceCharm, ware.id);
      } else {
        result = gainCharm(paid, ware.id);
      }
      break;
    }
    case "alteration":
      if (!paid.sleeves.includes(null)) return rejected("sleevesFull");
      result = receiveSleeveItem(paid, ware.id as AlterationIdentifier);
      break;
    case "level": {
      if (purchase.act === undefined) return rejected("choiceNeeded");
      if (!ware.options?.includes(purchase.act)) return rejected("wrongAnswer");
      const level = (paid.actLevels[purchase.act] ?? 1) + 1;
      result = applied(
        { ...paid, actLevels: { ...paid.actLevels, [purchase.act]: level }, tally: { ...paid.tally, levelsBought: paid.tally.levelsBought + 1 } },
        [{ type: "actLeveled", act: purchase.act, level }],
      );
      break;
    }
    case "spectacle":
      result = applySpectacle(paid, ware.id as SpectacleIdentifier, purchase);
      break;
    case "patronage": {
      const cycle = ware.cycle ?? 0;
      const offer = paid.patronageOffers[cycle];
      const offers = offer === null || offer === undefined ? paid.patronageOffers : { ...paid.patronageOffers, [cycle]: { ...offer, bought: true } };
      result = applied({ ...applyPatronage(paid, ware.id as PatronageIdentifier), patronageOffers: offers }, [
        { type: "patronageGained", patronage: ware.id as PatronageIdentifier },
      ]);
      break;
    }
  }
  if (result.kind === "rejected") return result;
  const wares = shop.wares.map((held, index) => (index === purchase.ware ? { ...held, sold: true } : held));
  const spentFree = ware.kind === "charm" && shop.freeCharms > 0;
  const next: Shop = {
    ...shop,
    wares,
    reserved: shop.reserved === purchase.ware ? null : shop.reserved,
    freeCharms: spentFree ? shop.freeCharms - 1 : shop.freeCharms,
  };
  return inShop(result.state, next, [{ type: "wareBought", ware: purchase.ware, kind: ware.kind, id: ware.id, price }, ...result.events]);
}

// Sells the Charm stack in a slot, all its copies, for half the price of one copy each.
export function sell(state: RunState, phase: ShopPhase, slot: number): Step {
  const stack = Number.isInteger(slot) ? state.charms[slot] : undefined;
  if (stack === undefined) return rejected("noSuchCharm");
  const bouquets = sellValue(state, stack.id, stack.copies);
  const charms = state.charms.filter((_, index) => index !== slot);
  return inShop({ ...state, charms, bouquets: state.bouquets + bouquets }, phase.shop, [
    { type: "charmSold", slot, charm: stack.id, copies: stack.copies, bouquets },
  ]);
}

// Redraws the wares and the product of the day, never the Patronage, for a cost that rises with each refresh; a reserved ware stays.
export function refresh(state: RunState, phase: ShopPhase): Step {
  const { shop } = phase;
  const cost = refreshCost(state, shop);
  if (state.bouquets < cost) return rejected("notEnoughBouquets");
  const keep = shop.wares.map((ware, index) => (ware.kind === "patronage" || (index === shop.reserved && !ware.sold) ? ware : null));
  const filled = fillShop({ ...state, bouquets: state.bouquets - cost }, keep);
  const next: Shop = {
    ...shop,
    wares: filled.wares,
    refreshes: shop.refreshes + 1,
    reserved: shop.reserved !== null && keep[shop.reserved] ? shop.reserved : null,
  };
  return inShop(filled.state, next, [{ type: "shopRefreshed", cost }]);
}

// Nest Egg keeps one ware other than the Patronage across refreshes; reserving it again lets it go.
export function reserve(state: RunState, phase: ShopPhase, wareIndex: number): Step {
  const ware = Number.isInteger(wareIndex) ? phase.shop.wares[wareIndex] : undefined;
  if (ware === undefined) return rejected("noSuchWare");
  if (copiesHeld(state, "nestEgg") === 0 || ware.kind === "patronage") return rejected("cannotReserve");
  const reserved = phase.shop.reserved === wareIndex ? null : wareIndex;
  return inShop(state, { ...phase.shop, reserved }, [{ type: "wareReserved", ware: reserved }]);
}

// Leaves the shop for the next round, which pays nothing.
export function leaveShop(state: RunState): Applied {
  const next = openRound(state, state.round + 1);
  return { ...next, events: [{ type: "shopLeft" }, ...next.events] };
}
