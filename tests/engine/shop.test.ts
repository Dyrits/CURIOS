// The shop: wares and their prices, buying, selling, refreshing, reserving, Patronages, and leaving or skipping it.
import { describe, expect, it } from "vitest";
import {
  type Action,
  apply,
  defaultTuning,
  type RunState,
  refreshCost,
  type Shop,
  SPECTACLES,
  sellValue,
  skipPayout,
  startRun,
  type Tuning,
  type Ware,
  warePrice,
} from "../../src/engine";
import { charmCatalogue } from "../../src/engine/charm-catalogue";
import { newDie } from "../../src/engine/dice";
import { priceOf } from "../../src/engine/shop";
import { aClearedEncounter, applied, enteringAnEncounter } from "./fixture";

const typesOf = (events: readonly { readonly type: string }[]) => events.map((event) => event.type);
const toShop: Action = { type: "toShop" };

// The cleared screen after the first round's first offer, with these bouquets, and optionally another tuning.
function clearedWith(bouquets: number, tuning?: Tuning, seed = 1): RunState {
  const cleared = aClearedEncounter(enteringAnEncounter(startRun(seed, tuning).state).state);
  return { ...cleared, bouquets };
}

const shopOf = (state: RunState): Shop => {
  if (state.phase.kind !== "shop") throw new Error(`Expected the shop, found ${state.phase.kind}.`);
  return state.phase.shop;
};

// A shop the first round's clearing leads to, with these bouquets.
const inTheShop = (bouquets = 100, tuning?: Tuning, seed = 1): RunState => applied(apply(clearedWith(bouquets, tuning, seed), toShop)).state;

// The state in a shop of exactly these wares.
function withWares(state: RunState, wares: readonly Partial<Ware>[], shop: Partial<Shop> = {}): RunState {
  const filled = wares.map((ware): Ware => ({ kind: "charm", id: "loadedDie", price: 6, daily: false, sold: false, ...ware }));
  return { ...state, phase: { kind: "shop", shop: { ...shopOf(state), ...shop, wares: filled } } };
}

const buy = (ware: number, extra: Partial<Extract<Action, { type: "buy" }>> = {}): Action => ({ type: "buy", ware, ...extra });
const priceOfWare = (state: RunState, index: number) => warePrice(state, shopOf(state), shopOf(state).wares[index]!);
const held = (id: string, copies = 1) => ({ id, copies });

describe("prices", () => {
  const tuning = defaultTuning();

  it("snap a scaled base price to 4, 6, 8, 10, 12, 18, 24, 30 or 36, the nearest", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 40].map((base) => priceOf(tuning, base))).toEqual([4, 4, 6, 8, 10, 12, 12, 18, 18, 18, 24, 24, 30, 36]);
  });

  it("round a tie up", () => {
    // A scale of 3 makes 5 into 15, as far from 12 as from 18.
    expect(priceOf({ ...tuning, shop: { ...tuning.shop, priceScale: 3 } }, 5)).toBe(18);
  });

  it("follow the tuning table’s scale", () => {
    expect(priceOf({ ...tuning, shop: { ...tuning.shop, priceScale: 1 } }, 6)).toBe(6);
  });

  it("halve for the product of the day, snapping down to a price step", () => {
    const state = withWares(inTheShop(), [
      { price: 24, daily: true },
      { price: 18, daily: true },
      { price: 4, daily: true },
      { price: 36, daily: true },
    ]);

    expect([0, 1, 2, 3].map((index) => priceOfWare(state, index))).toEqual([12, 8, 2, 18]);
  });
});

describe("the shop", () => {
  it("holds a Charm, a Charm, an Alteration, an act level, a Spectacle and the cycle’s Patronage", () => {
    const { state, events } = applied(apply(clearedWith(50), toShop));

    expect(shopOf(state).wares.map((ware) => ware.kind)).toEqual(["charm", "charm", "alteration", "level", "spectacle", "patronage"]);
    expect(events).toEqual([{ type: "shopOpened", wares: shopOf(state).wares }]);
  });

  it("is entered from the cleared screen only, and is left to the next round", () => {
    const cleared = clearedWith(50);
    const inside = applied(apply(cleared, toShop)).state;

    expect(apply(inside, toShop)).toEqual({ kind: "rejected", reason: "outOfPhase" });
    expect(apply(enteringAnEncounter(startRun(1).state).state, toShop)).toEqual({ kind: "rejected", reason: "outOfPhase" });
    expect(apply(inside, { type: "skipShop" })).toEqual({ kind: "rejected", reason: "outOfPhase" });

    const { state, events } = applied(apply(inside, { type: "leaveShop" }));
    expect(state.phase.kind).toBe("roundChoice");
    expect(state.round).toBe(2);
    expect(typesOf(events)).toEqual(["shopLeft", "roundOffered"]);
  });

  it("offers two different Charms", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const [first, second] = shopOf(inTheShop(50, undefined, seed)).wares;
      expect(first?.id).not.toBe(second?.id);
    }
  });

  it("offers one act level of three different acts to choose from", () => {
    const level = shopOf(inTheShop()).wares.find((ware) => ware.kind === "level");

    expect(level?.options).toHaveLength(3);
    expect(new Set(level?.options).size).toBe(3);
  });

  it("makes exactly one ware other than the Patronage the product of the day", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const wares = shopOf(inTheShop(50, undefined, seed)).wares;
      expect(wares.filter((ware) => ware.daily)).toHaveLength(1);
      expect(wares.find((ware) => ware.kind === "patronage")?.daily).toBe(false);
    }
  });

  it("draws the same shop from the same seed", () => {
    expect(shopOf(inTheShop(50, undefined, 7))).toEqual(shopOf(inTheShop(50, undefined, 7)));
  });

  it("prices every ware at a price step", () => {
    for (let seed = 1; seed <= 30; seed++) {
      for (const ware of shopOf(inTheShop(50, undefined, seed)).wares) expect([4, 6, 8, 10, 12, 18, 24, 30, 36]).toContain(ware.price);
    }
  });

  it("draws Charm rarities by the tuning table’s weights", () => {
    const only = (weights: readonly [number, number, number]): Tuning => ({ ...defaultTuning(), shop: { ...defaultTuning().shop, rarityWeights: weights } });
    const rarities = (tuning: Tuning) =>
      new Set(
        Array.from({ length: 30 }, (_, seed) =>
          shopOf(inTheShop(50, tuning, seed + 1))
            .wares.slice(0, 2)
            .map((ware) => charmCatalogue.get(ware.id)?.rarity),
        ).flat(),
      );

    expect(rarities(only([1, 0, 0]))).toEqual(new Set(["common"]));
    expect(rarities(only([0, 1, 0]))).toEqual(new Set(["uncommon"]));
    expect(rarities(only([0, 0, 1]))).toEqual(new Set(["rare"]));
    expect(defaultTuning().shop.rarityWeights).toEqual([62, 30, 8]);
  });
});

describe("buying a Charm", () => {
  const loaded = { kind: "charm", id: "loadedDie", price: 6 } as const;

  it("pays its price and adds the Charm to the first free slot, then marks the ware sold", () => {
    const state = withWares(inTheShop(20), [loaded]);
    const { state: next, events } = applied(apply(state, buy(0)));

    expect(next.bouquets).toBe(14);
    expect(next.charms).toEqual([held("loadedDie")]);
    expect(shopOf(next).wares[0]?.sold).toBe(true);
    expect(events[0]).toEqual({ type: "wareBought", ware: 0, kind: "charm", id: "loadedDie", price: 6 });
  });

  it("is refused without enough bouquets, for a sold ware, or for a ware that is not there", () => {
    const state = withWares(inTheShop(5), [loaded]);
    const sold = withWares(inTheShop(20), [{ ...loaded, sold: true }]);

    expect(apply(state, buy(0))).toEqual({ kind: "rejected", reason: "notEnoughBouquets" });
    expect(apply(sold, buy(0))).toEqual({ kind: "rejected", reason: "wareSold" });
    expect(apply(state, buy(3))).toEqual({ kind: "rejected", reason: "noSuchWare" });
    expect(apply(state, buy(-1))).toEqual({ kind: "rejected", reason: "noSuchWare" });
  });

  it("costs its price times the stack a copy makes, when a copy of a held Charm is bought", () => {
    const at = (copies: number) => ({ ...withWares(inTheShop(100), [loaded]), charms: [held("loadedDie", copies)] });

    expect([0, 1, 2, 3].map((copies) => priceOfWare(at(copies), 0))).toEqual([6, 12, 18, 24]);
    const next = applied(apply(at(2), buy(0))).state;
    expect(next.bouquets).toBe(100 - 18);
    expect(next.charms).toEqual([held("loadedDie", 3)]);
  });

  it("halves that for the product of the day", () => {
    const state = { ...withWares(inTheShop(100), [{ ...loaded, daily: true }]), charms: [held("loadedDie", 1)] };

    expect(priceOfWare(state, 0)).toBe(6);
  });

  it("asks which stack to replace when every slot is full, and refuses without the answer", () => {
    const full = {
      ...withWares(inTheShop(100), [loaded]),
      charms: ["a", "b", "c", "d", "e", "f"]
        .map(() => held("bis"))
        .map((stack, index) => ({ ...stack, id: ["snakeEyes", "boxcars", "twinFlame", "pipCounter", "bis", "mirror"][index]! })),
    };

    expect(apply(full, buy(0))).toEqual({ kind: "rejected", reason: "choiceNeeded" });
    const { state, events } = applied(apply(full, buy(0, { replaceCharm: 2 })));
    expect(state.charms[2]).toEqual(held("loadedDie"));
    expect(typesOf(events)).toContain("charmReplaced");
    expect(apply(full, buy(0, { replaceCharm: 9 }))).toEqual({ kind: "rejected", reason: "noSuchCharm" });
  });

  it("stacks a copy with every slot full", () => {
    const full = { ...withWares(inTheShop(100), [loaded]), charms: ["loadedDie", "boxcars", "twinFlame", "pipCounter", "bis", "mirror"].map((id) => held(id)) };

    expect(applied(apply(full, buy(0))).state.charms[0]).toEqual(held("loadedDie", 2));
  });

  it("spends the free Charm of a Favour first, whatever the price, and then full price", () => {
    const state = withWares(inTheShop(20), [loaded, { ...loaded, id: "boxcars" }], { freeCharms: 1 });
    const first = applied(apply(state, buy(0))).state;

    expect(first.bouquets).toBe(20);
    expect(shopOf(first).freeCharms).toBe(0);
    expect(priceOfWare(first, 1)).toBe(6);
  });
});

describe("the Favours’ perks in the shop", () => {
  it("give the shop the free Charm and free refreshes, and spend them on it", () => {
    const cleared = { ...clearedWith(50), shopPerks: { freeCharms: 2, freeRefresh: true } };
    const state = applied(apply(cleared, toShop)).state;

    expect(shopOf(state)).toMatchObject({ freeCharms: 2, freeRefresh: true });
    expect(state.shopPerks).toEqual({ freeCharms: 0, freeRefresh: false });
  });

  it("make every refresh free", () => {
    const state = withWares(inTheShop(0), [{}], { freeRefresh: true });

    expect(refreshCost(state, shopOf(state))).toBe(0);
    expect(applied(apply(state, { type: "refresh" })).state.bouquets).toBe(0);
  });
});

describe("selling a Charm", () => {
  it("returns half the price of a copy, for each copy, and removes the stack", () => {
    const state = { ...inTheShop(10), charms: [held("loadedDie", 3), held("boxcars")] };
    const { state: next, events } = applied(apply(state, { type: "sell", slot: 0 }));

    // Loaded Die is 3 base: 6 after the scale, half is 3 for each of 3 copies.
    expect(next.bouquets).toBe(19);
    expect(next.charms).toEqual([held("boxcars")]);
    expect(events).toEqual([{ type: "charmSold", slot: 0, charm: "loadedDie", copies: 3, bouquets: 9 }]);
  });

  it("is worth at least 1 for each copy", () => {
    expect(sellValue(inTheShop(), "loadedDie", 1)).toBe(3);
    expect(
      sellValue({ ...inTheShop(), tuning: { ...defaultTuning(), shop: { ...defaultTuning().shop, priceScale: 0.01 } } }, "loadedDie", 2),
    ).toBeGreaterThanOrEqual(2);
  });

  it("is refused for an empty slot", () => {
    expect(apply(inTheShop(), { type: "sell", slot: 0 })).toEqual({ kind: "rejected", reason: "noSuchCharm" });
  });

  it("is possible in the shop only", () => {
    expect(apply({ ...clearedWith(10), charms: [held("loadedDie")] }, { type: "sell", slot: 0 })).toEqual({ kind: "rejected", reason: "outOfPhase" });
  });
});

describe("reordering Charms in the shop", () => {
  it("moves a stack, which changes the order they trigger in", () => {
    const state = { ...inTheShop(), charms: [held("loadedDie"), held("boxcars")] };
    const { state: next } = applied(apply(state, { type: "moveCharm", from: 0, to: 1 }));

    expect(next.charms.map((stack) => stack.id)).toEqual(["boxcars", "loadedDie"]);
    expect(next.phase.kind).toBe("shop");
  });
});

describe("refreshing", () => {
  it("costs 2, then 1 more each time in the same shop", () => {
    let state = inTheShop(100);
    const costs: number[] = [];
    for (let times = 0; times < 4; times++) {
      costs.push(refreshCost(state, shopOf(state)));
      state = applied(apply(state, { type: "refresh" })).state;
    }

    expect(costs).toEqual([2, 3, 4, 5]);
    expect(state.bouquets).toBe(100 - 14);
  });

  it("starts again at 2 in the next shop", () => {
    const refreshed = applied(apply(inTheShop(100), { type: "refresh" })).state;
    const round2 = applied(apply(refreshed, { type: "leaveShop" })).state;
    const cleared2 = { ...aClearedEncounter(enteringAnEncounter(round2).state), bouquets: 100 };
    const shop2 = applied(apply(cleared2, toShop)).state;

    expect(refreshCost(shop2, shopOf(shop2))).toBe(2);
  });

  it("is refused without the bouquets", () => {
    expect(apply(inTheShop(1), { type: "refresh" })).toEqual({ kind: "rejected", reason: "notEnoughBouquets" });
  });

  it("redraws the wares and the product of the day, never the Patronage", () => {
    const before = shopOf(inTheShop(100));
    const after = shopOf(applied(apply(inTheShop(100), { type: "refresh" })).state);

    expect(after.wares.find((ware) => ware.kind === "patronage")).toEqual(before.wares.find((ware) => ware.kind === "patronage"));
    expect(after.wares.slice(0, 5)).not.toEqual(before.wares.slice(0, 5));
    expect(after.wares.filter((ware) => ware.daily)).toHaveLength(1);
    expect(after.refreshes).toBe(1);
  });

  it("is told with its cost", () => {
    expect(applied(apply(inTheShop(100), { type: "refresh" })).events).toEqual([{ type: "shopRefreshed", cost: 2 }]);
  });
});

describe("Nest Egg", () => {
  const reserving = (index: number) => ({ type: "reserve", ware: index }) as const;

  it("keeps one reserved ware across refreshes", () => {
    const state = { ...inTheShop(100), charms: [held("nestEgg")] };
    const reserved = applied(apply(state, reserving(1))).state;
    const wareKept = shopOf(reserved).wares[1];

    const refreshed = shopOf(applied(apply(reserved, { type: "refresh" })).state);

    expect(refreshed.wares[1]).toMatchObject({ kind: wareKept?.kind, id: wareKept?.id });
    expect(refreshed.reserved).toBe(1);
  });

  it("lets the ware go when it is reserved again", () => {
    const state = { ...inTheShop(100), charms: [held("nestEgg")] };
    const once = applied(apply(state, reserving(0))).state;
    const twice = applied(apply(once, reserving(0))).state;

    expect(shopOf(once).reserved).toBe(0);
    expect(shopOf(twice).reserved).toBeNull();
  });

  it("moves the reservation to another ware, only one being kept", () => {
    const state = { ...inTheShop(100), charms: [held("nestEgg")] };
    const next = applied(apply(applied(apply(state, reserving(0))).state, reserving(2))).state;

    expect(shopOf(next).reserved).toBe(2);
  });

  it("cannot keep a Patronage, or work without the Charm", () => {
    const state = { ...inTheShop(100), charms: [held("nestEgg")] };

    expect(apply(state, reserving(5))).toEqual({ kind: "rejected", reason: "cannotReserve" });
    expect(apply(inTheShop(100), reserving(0))).toEqual({ kind: "rejected", reason: "cannotReserve" });
    expect(apply(state, reserving(9))).toEqual({ kind: "rejected", reason: "noSuchWare" });
  });

  it("forgets a reserved ware once it is bought", () => {
    const state = { ...withWares(inTheShop(100), [{}, {}], { reserved: 0 }), charms: [held("nestEgg")] };

    expect(shopOf(applied(apply(state, buy(0))).state).reserved).toBeNull();
  });
});

describe("an Alteration", () => {
  const ware = { kind: "alteration", id: "gilder", price: 6 } as const;

  it("goes into an empty Sleeve when bought", () => {
    const { state } = applied(apply(withWares(inTheShop(20), [ware]), buy(0)));

    expect(state.sleeves).toEqual(["gilder", null]);
    expect(state.bouquets).toBe(14);
  });

  it("is refused when every Sleeve is full, and nothing is paid", () => {
    const full = { ...withWares(inTheShop(20), [ware]), sleeves: ["claque", "gilder"] } as RunState;

    expect(apply(full, buy(0))).toEqual({ kind: "rejected", reason: "sleevesFull" });
  });
});

describe("an act level", () => {
  const ware = { kind: "level", id: "level", price: 8, options: ["pair", "threeOfAKind", "highDie"] } as const;

  it("raises the chosen act by a level, and counts as a level bought", () => {
    const { state, events } = applied(apply(withWares(inTheShop(20), [ware]), buy(0, { act: "pair" })));

    expect(state.actLevels).toEqual({ pair: 2 });
    expect(state.tally.levelsBought).toBe(1);
    expect(state.bouquets).toBe(12);
    expect(events).toContainEqual({ type: "actLeveled", act: "pair", level: 2 });
  });

  it("stacks levels of the same act", () => {
    const once = applied(apply(withWares(inTheShop(50), [ware, { ...ware }]), buy(0, { act: "pair" }))).state;
    const twice = applied(apply(once, buy(1, { act: "pair" }))).state;

    expect(twice.actLevels).toEqual({ pair: 3 });
  });

  it("needs the act chosen from those on offer", () => {
    const state = withWares(inTheShop(20), [ware]);

    expect(apply(state, buy(0))).toEqual({ kind: "rejected", reason: "choiceNeeded" });
    expect(apply(state, buy(0, { act: "fourOfAKind" }))).toEqual({ kind: "rejected", reason: "wrongAnswer" });
  });

  it("offers one more act with A critic’s circle", () => {
    const state = applied(apply({ ...clearedWith(50), patronages: ["levelChoice"] }, toShop)).state;

    expect(shopOf(state).wares.find((ware) => ware.kind === "level")?.options).toHaveLength(4);
  });
});

describe("a Spectacle", () => {
  const spectacle = (id: string) => withWares(inTheShop(100), [{ kind: "spectacle", id, price: 4 }]);

  it("The Hermit doubles the bouquets held, at most +24", () => {
    expect(applied(apply({ ...spectacle("hermit"), bouquets: 14 }, buy(0))).state.bouquets).toBe(20);
    expect(applied(apply({ ...spectacle("hermit"), bouquets: 54 }, buy(0))).state.bouquets).toBe(54 - 4 + 24);
    expect(applied(apply({ ...spectacle("hermit"), bouquets: 200 }, buy(0))).state.bouquets).toBe(200 - 4 + 24);
  });

  it("The Oracle raises two random acts a level, both counting as levels bought", () => {
    const { state } = applied(apply(spectacle("oracle"), buy(0)));

    expect(Object.values(state.actLevels)).toEqual([2, 2]);
    expect(state.tally.levelsBought).toBe(2);
  });

  it("The Wheel promises 3 rerolls to the next encounter", () => {
    const { state } = applied(apply(spectacle("wheel"), buy(0)));

    expect(state.nextEncounter.rerolls).toBe(3);
    expect(enteringAnEncounter(applied(apply(state, { type: "leaveShop" })).state).state.encounter.rerollsLeft).toBe(defaultTuning().rerolls + 3);
  });

  it("The Star adds 4 scorings to the act scored most", () => {
    const state = { ...spectacle("star"), scorings: { pair: 3, threeOfAKind: 9 } };
    const { state: next } = applied(apply(state, buy(0)));

    expect(next.scorings).toEqual({ pair: 3, threeOfAKind: 13 });
  });

  it("The Lovers grants two Parasols", () => {
    expect(applied(apply(spectacle("lovers"), buy(0))).state.parasols).toBe(2);
  });

  it("The Magician drops every Trick’s Strain to 0", () => {
    const state = {
      ...spectacle("magician"),
      tricks: [
        { id: "nudge", copies: 1, strain: 3 },
        { id: "echo", copies: 2, strain: 1 },
      ],
    } as RunState;

    expect(applied(apply(state, buy(0))).state.tricks).toEqual([
      { id: "nudge", copies: 1, strain: 0 },
      { id: "echo", copies: 2, strain: 0 },
    ]);
  });

  it("The Twins copies a chosen die exactly, with its size, faces and traits", () => {
    const state = spectacle("twins");
    const grown = { ...newDie(1, 8), traits: ["metronome" as const] };
    const traited = { ...grown, faces: grown.faces.map((face, index) => (index === 2 ? { ...face, traits: ["bright" as const] } : face)) };
    const withDie = { ...state, pool: [traited, ...state.pool.slice(1)] };

    const { state: next } = applied(apply(withDie, buy(0, { copy: 1 })));
    const copy = next.pool.at(-1)!;

    expect(next.pool).toHaveLength(withDie.pool.length + 1);
    expect(copy.id).not.toBe(1);
    expect(copy.traits).toEqual(["metronome"]);
    expect(copy.faces).toEqual(traited.faces);
    expect(copy.showing).toBe(traited.showing);
  });

  it("The Twins needs the die to copy, from the pool", () => {
    expect(apply(spectacle("twins"), buy(0))).toEqual({ kind: "rejected", reason: "choiceNeeded" });
    expect(apply(spectacle("twins"), buy(0, { copy: 99 }))).toEqual({ kind: "rejected", reason: "dieNotInPool" });
  });

  it("The Twins with a full pool needs a die to discard", () => {
    const state = spectacle("twins");
    const full = { ...state, pool: Array.from({ length: 8 }, (_, index) => newDie(index + 1, 6)), nextDieIdentifier: 9 };

    expect(apply(full, buy(0, { copy: 1 }))).toEqual({ kind: "rejected", reason: "choiceNeeded" });
    const { state: next, events } = applied(apply(full, buy(0, { copy: 1, discard: 8 })));
    expect(next.pool).toHaveLength(8);
    expect(next.pool.some((die) => die.id === 8)).toBe(false);
    expect(typesOf(events)).toContain("dieDiscarded");
    expect(apply(full, buy(0, { copy: 1, discard: 99 }))).toEqual({ kind: "rejected", reason: "dieNotInPool" });
  });

  it("ships V11’s seven as data, with their base prices", () => {
    expect(Object.values(SPECTACLES).map(({ id, price }) => [id, price])).toEqual([
      ["hermit", 4],
      ["oracle", 5],
      ["wheel", 4],
      ["star", 5],
      ["lovers", 5],
      ["magician", 4],
      ["twins", 12],
    ]);
  });
});

describe("a Patronage", () => {
  const offered = (state: RunState) => shopOf(state).wares.find((ware) => ware.kind === "patronage");
  const patronage = (id: string) => withWares(inTheShop(100), [{ kind: "patronage", id, price: 24, cycle: 0 }], {});

  it("costs 12 from the tuning table, 24 after the price scale", () => {
    expect(defaultTuning().shop.patronagePrice).toBe(12);
    expect(offered(inTheShop())?.price).toBe(24);
  });

  it("is the same one on offer in every shop of the cycle until it is bought", () => {
    const first = offered(inTheShop());
    const second = offered(applied(apply(applied(apply(clearedWith(50), toShop)).state, { type: "refresh" })).state);

    expect(second).toEqual(first);
  });

  it("is offered again in the next shop of the cycle when it was not bought", () => {
    const shop1 = applied(apply(clearedWith(50), toShop)).state;
    const round2 = applied(apply(shop1, { type: "leaveShop" })).state;
    const cleared2 = { ...aClearedEncounter(enteringAnEncounter(round2).state), bouquets: 50 };
    const shop2 = applied(apply(cleared2, toShop)).state;

    expect(offered(shop2)).toEqual(offered(shop1));
  });

  it("leaves the shops of its cycle once bought", () => {
    const shop1 = withWares(applied(apply(clearedWith(200), toShop)).state, [{ ...offered(applied(apply(clearedWith(200), toShop)).state)!, cycle: 0 }]);
    const bought = applied(apply({ ...shop1, patronageOffers: { 0: { id: offered(shop1)!.id as never, bought: false } } }, buy(0))).state;
    const round2 = applied(apply(bought, { type: "leaveShop" })).state;
    const cleared2 = { ...aClearedEncounter(enteringAnEncounter(round2).state), bouquets: 50 };

    expect(offered(applied(apply(cleared2, toShop)).state)).toBeUndefined();
  });

  it("is a new one in the next cycle", () => {
    const cleared = { ...aClearedEncounter(enteringAnEncounter({ ...startRun(1).state, round: 5 }).state), bouquets: 50 };
    const inCycle2 = applied(apply({ ...cleared, round: 6 }, toShop)).state;

    expect(offered(inCycle2)?.cycle).toBe(1);
  });

  it("A season ticket gives +1 reroll per encounter", () => {
    const { state } = applied(apply(patronage("rerolls"), buy(0)));

    expect(state.patronages).toEqual(["rerolls"]);
    expect(enteringAnEncounter(applied(apply(state, { type: "leaveShop" })).state).state.encounter.rerollsLeft).toBe(defaultTuning().rerolls + 1);
  });

  it("A tailor gives a third Sleeve", () => {
    expect(applied(apply(patronage("sleeve"), buy(0))).state.sleeves).toEqual([null, null, null]);
  });

  it("A velvet box gives a seventh Charm slot", () => {
    const { state } = applied(apply(patronage("charmSlot"), buy(0)));
    const six = { ...state, charms: ["loadedDie", "boxcars", "twinFlame", "pipCounter", "bis", "mirror"].map((id) => held(id)) };
    const shopped = withWares(six, [{ kind: "charm", id: "snakeEyes", price: 6 }]);

    expect(applied(apply(shopped, buy(0))).state.charms).toHaveLength(7);
  });

  it("The stage manager takes 1 off every refresh", () => {
    const { state } = applied(apply(patronage("refresh"), buy(0)));

    expect(refreshCost(state, shopOf(state))).toBe(1);
  });

  it("A savings book lets Skip the shop pay up to 20", () => {
    const rich = { ...clearedWith(200), patronages: ["skipCap" as const] };

    expect(applied(apply(rich, { type: "skipShop" })).state.bouquets).toBe(220);
  });

  it("is refused without the bouquets", () => {
    expect(apply({ ...patronage("rerolls"), bouquets: 23 }, buy(0))).toEqual({ kind: "rejected", reason: "notEnoughBouquets" });
  });
});

describe("Skip the shop", () => {
  it("pays 2 bouquets per full 6 held, at most 12", () => {
    expect([0, 5, 6, 11, 12, 35, 36, 200].map((bouquets) => applied(apply(clearedWith(bouquets), { type: "skipShop" })).state.bouquets - bouquets)).toEqual([
      0, 0, 2, 2, 4, 10, 12, 12,
    ]);
  });

  it("is told beforehand by skipPayout, which is what skipping then pays", () => {
    for (const bouquets of [0, 5, 6, 11, 35, 36, 200]) {
      const state = clearedWith(bouquets);
      expect(applied(apply(state, { type: "skipShop" })).state.bouquets - bouquets).toBe(skipPayout(state));
    }
    expect(skipPayout({ ...clearedWith(200), patronages: ["skipCap"] })).toBe(20);
  });

  it("opens the next round, telling what it paid", () => {
    const { state, events } = applied(apply(clearedWith(18), { type: "skipShop" }));

    expect(state.phase.kind).toBe("roundChoice");
    expect(events[0]).toEqual({ type: "bouquetsGained", source: "skipShop", bouquets: 6 });
  });

  it("is a decision made before looking: leaving a shop seen pays nothing", () => {
    const inside = applied(apply(clearedWith(60), toShop)).state;
    const { state } = applied(apply(inside, { type: "leaveShop" }));

    expect(state.bouquets).toBe(60);
  });
});
