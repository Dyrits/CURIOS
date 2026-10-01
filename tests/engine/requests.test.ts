// The crowd's requests: drawn with each offered encounter, by type, depth and need, and written as dice boxes.
import { describe, expect, it } from "vitest";
import {
  apply,
  type Curio,
  defaultTuning,
  diceBoxes,
  type Offer,
  type Request,
  type RequestPart,
  type RequestType,
  startRun,
  type Tuning,
} from "../../src/engine";
import { newDie } from "../../src/engine/dice";
import { openRound } from "../../src/engine/round";
import { applied } from "./fixture";
import { aRequest, high, pair, straight } from "./request-fixture";

const seeds = Array.from({ length: 60 }, (_, index) => index + 1);

function withRequests(changes: Partial<Tuning["requests"]>): Tuning {
  const tuning = defaultTuning();
  return { ...tuning, requests: { ...tuning.requests, ...changes } };
}

// The offers of a round opened with this pool, for one seed.
function offersOf(round: number, seed: number, options: { pool?: readonly Curio[]; tuning?: Tuning } = {}): readonly Offer[] {
  const started = startRun(seed, options.tuning).state;
  const ready = options.pool === undefined ? started : { ...started, pool: options.pool };
  const opened = openRound(ready, round).state;
  if (opened.phase.kind !== "roundChoice") throw new Error("The round did not open on its choice.");
  return opened.phase.offers;
}

const requestsOf = (offers: readonly Offer[]): Request[] => offers.flatMap((offer) => [...offer.requests]);
const typesOf = (requests: readonly Request[]): RequestType[] => requests.map((request) => request.type);
const count = (types: readonly RequestType[], type: RequestType) => types.filter((each) => each === type).length;
const partsOf = (request: Request): readonly RequestPart[] => (request.need.kind === "parts" ? request.need.parts : []);
const bigPool = [1, 2, 3, 4, 5, 6, 7, 8].map((id) => newDie(id, 12));

describe("the requests of an encounter", () => {
  it("are six, one per turn, drawn when the encounter is offered and unchanged when it is chosen", () => {
    const { state } = startRun(3);
    const offers = state.phase.kind === "roundChoice" ? state.phase.offers : [];
    expect(offers.length).toBeGreaterThan(0);
    for (const offer of offers) expect(offer.requests).toHaveLength(6);

    const chosen = applied(apply(state, { type: "chooseEncounter", index: 0 })).state;
    expect(chosen.encounter.requests).toEqual(offers[0]?.requests);
  });

  it.each([
    ["matinee", { wish: 2, heckle: 2, snub: 2, scandal: 0 }],
    ["soiree", { wish: 1, heckle: 2, snub: 2, scandal: 1 }],
    ["gala", { wish: 0, heckle: 2, snub: 2, scandal: 2 }],
  ] as const)("mix Wishes, Heckles, Snubs and Scandals as a %s should", (kind, mix) => {
    const offered = seeds.flatMap((seed) => offersOf(1, seed)).filter((offer) => offer.kind === kind);
    expect(offered.length).toBeGreaterThan(0);
    for (const offer of offered) {
      const types = typesOf(offer.requests);
      expect({
        wish: count(types, "wish"),
        heckle: count(types, "heckle"),
        snub: count(types, "snub"),
        scandal: count(types, "scandal"),
      }).toEqual(mix);
    }
  });

  it("mix a Jury like a Gala", () => {
    const [jury] = offersOf(6, 1);
    const types = typesOf(jury?.requests ?? []);
    expect(jury?.kind).toBe("jury");
    expect([count(types, "wish"), count(types, "heckle"), count(types, "snub"), count(types, "scandal")]).toEqual([0, 2, 2, 2]);
  });

  it("take their mix from the tuning table", () => {
    const tuning = withRequests({
      mix: { ...defaultTuning().requests.mix, matinee: { wish: 6, heckle: 0, snub: 0, scandal: 0 } },
    });
    const matinees = seeds.flatMap((seed) => offersOf(1, seed, { tuning })).filter((offer) => offer.kind === "matinee");

    for (const offer of matinees) expect(typesOf(offer.requests)).toEqual(Array(6).fill("wish"));
  });

  it("come in a shuffled order, not grouped by type", () => {
    const orders = new Set(seeds.flatMap((seed) => offersOf(1, seed)).map((offer) => typesOf(offer.requests).join()));
    expect(orders.size).toBeGreaterThan(5);
  });

  it("never need more dice than the pool held when they were drawn", () => {
    const hard = withRequests({
      compoundShare: 1,
      depthMix: [
        [0, 0, 1],
        [0, 0, 1],
        [0, 0, 1],
      ],
    });
    for (const dice of [1, 2, 3, 4]) {
      const pool = bigPool.slice(0, dice);
      for (const round of [1, 7, 13]) {
        for (const seed of seeds) {
          for (const request of requestsOf(offersOf(round, seed, { pool, tuning: hard }))) {
            expect(diceNeeded(request), `${diceBoxes(request)} against ${dice} dice`).toBeLessThanOrEqual(dice);
          }
        }
      }
    }
  });

  it("never name a value the pool cannot show", () => {
    const smallDice = [1, 2, 3, 4].map((id) => newDie(id, 4));
    const hard = withRequests({
      compoundShare: 0.5,
      depthMix: [
        [0, 0, 1],
        [0, 0, 1],
        [0, 0, 1],
      ],
    });
    for (const seed of seeds) {
      for (const request of requestsOf(offersOf(13, seed, { pool: smallDice, tuning: hard }))) {
        for (const part of partsOf(request)) {
          if (part.kind === "kind" || part.kind === "high") expect(part.value ?? 1).toBeLessThanOrEqual(4);
          if (part.kind === "straight") expect((part.from ?? 1) + (part.length ?? 4) - 1).toBeLessThanOrEqual(4);
        }
      }
    }
  });

  it("get deeper with the cycle: General in the first, no General in the last, and Exact only from the second", () => {
    const depths = (round: number) => seeds.flatMap((seed) => requestsOf(offersOf(round, seed, { pool: bigPool }))).map((request) => request.depth);

    expect(depths(1)).not.toContain(3);
    expect(depths(1)).toContain(1);
    expect(depths(7)).toEqual(expect.arrayContaining([1, 2, 3]));
    expect(depths(13)).not.toContain(1);
    expect(depths(13)).toContain(3);
  });

  it("lean harder in a Gala than in a Matinée", () => {
    const meanDepth = (kind: string) => {
      const depths = seeds
        .flatMap((seed) => offersOf(7, seed, { pool: bigPool }))
        .filter((offer) => offer.kind === kind)
        .flatMap((offer) => offer.requests.map((request) => request.depth));
      return depths.reduce((sum, depth) => sum + depth, 0) / depths.length;
    };

    expect(meanDepth("gala")).toBeGreaterThan(meanDepth("matinee") + 0.2);
  });

  it("are never compound in the first cycle, even when the tuning asks for it", () => {
    for (const seed of seeds) {
      const asked = offersOf(1, seed, { pool: bigPool, tuning: withRequests({ compoundShare: 1 }) });
      const never = offersOf(1, seed, { pool: bigPool, tuning: withRequests({ compoundShare: 0 }) });
      expect(asked).toEqual(never);
    }
  });

  it("are compound from the second cycle, and take the depth of their hardest part", () => {
    const compound = withRequests({ compoundShare: 1 });
    for (const round of [7, 13]) {
      for (const seed of seeds) {
        for (const request of requestsOf(offersOf(round, seed, { pool: bigPool, tuning: compound }))) {
          expect(partsOf(request).length).toBeGreaterThanOrEqual(2);
          expect(request.depth).toBe(Math.max(...request.mastery.map((need) => need.stars)));
        }
      }
    }
  });

  it("print their type, need, depth, Mastery and bonus, and a Scandal its effect", () => {
    for (const request of requestsOf(offersOf(7, 1, { pool: bigPool }))) {
      expect(request.mastery.length).toBeGreaterThan(0);
      expect(request.bonus.kind).toBeDefined();
      expect(request.scandal !== undefined).toBe(request.type === "scandal");
      expect(request.result).toBeUndefined();
    }
  });

  describe("bonuses", () => {
    it("give a Wish two rerolls, a Parasol or an Alteration", () => {
      const wishes = seeds.flatMap((seed) => requestsOf(offersOf(1, seed, { tuning: withRequests({ mix: allOf("wish") }) }))).map((request) => request.bonus);

      expect(wishes.every((bonus) => bonus.kind !== "strain")).toBe(true);
      expect(wishes.filter((bonus) => bonus.kind === "rerolls").every((bonus) => bonus.count === 2)).toBe(true);
      expect(new Set(wishes.map((bonus) => bonus.kind))).toEqual(new Set(["rerolls", "parasol", "alteration"]));
    });

    it("give the other requests a reroll, or one less Strain on a Trick the player holds", () => {
      const bonuses = seeds
        .flatMap((seed) => requestsOf(offersOf(1, seed, { tuning: withRequests({ mix: allOf("heckle") }) })))
        .map((request) => request.bonus);

      expect(new Set(bonuses.map((bonus) => bonus.kind))).toEqual(new Set(["rerolls", "strain"]));
      for (const bonus of bonuses) {
        if (bonus.kind === "rerolls") expect(bonus.count).toBe(1);
        if (bonus.kind === "strain") expect(bonus.trick).toBe("nudge");
      }
    });

    it("never ease the Strain of a Trick the player does not hold", () => {
      const started = startRun(1, withRequests({ mix: allOf("snub") })).state;
      const noTricks = { ...started, tricks: [null, null] as const };
      for (const seed of seeds) {
        const opened = openRound({ ...noTricks, seed }, 1).state;
        const offers = opened.phase.kind === "roundChoice" ? opened.phase.offers : [];
        for (const request of requestsOf(offers)) expect(request.bonus.kind).toBe("rerolls");
      }
    });
  });

  it("are the same for the same seed", () => {
    expect(offersOf(7, 5, { pool: bigPool })).toEqual(offersOf(7, 5, { pool: bigPool }));
  });
});

describe("a request", () => {
  it("takes the depth of its hardest part", () => {
    const namedPair: RequestPart = { kind: "kind", count: 2, value: 5 };
    expect(aRequest("heckle", [pair]).depth).toBe(1);
    expect(aRequest("heckle", [pair, straight]).depth).toBe(1);
    expect(aRequest("heckle", [{ kind: "kind", count: 2, exactly: true }, straight]).depth).toBe(2);
    expect(aRequest("heckle", [straight, namedPair]).depth).toBe(3);
  });

  it("prints the Mastery that fulfils it: General one star, Qualified two, Exact three", () => {
    expect(aRequest("wish", [pair]).mastery).toEqual([{ act: "pair", stars: 1 }]);
    expect(aRequest("wish", [{ kind: "kind", count: 3, exactly: true }]).mastery).toEqual([{ act: "threeOfAKind", stars: 2 }]);
    expect(aRequest("wish", [{ kind: "kind", count: 2, value: 4 }]).mastery).toEqual([{ act: "pair", stars: 3 }]);
    expect(aRequest("wish", [{ kind: "straight", length: 5 }]).mastery).toEqual([{ act: "straightOf5", stars: 2 }]);
    expect(aRequest("wish", [high]).mastery).toEqual([{ act: "highDie", stars: 1 }]);
  });

  it("prints one or two acts for a compound request, and counts of one act as Qualified", () => {
    expect(aRequest("wish", [straight, pair]).mastery).toEqual([
      { act: "straightOf4", stars: 1 },
      { act: "pair", stars: 1 },
    ]);
    expect(aRequest("wish", [pair, pair]).mastery).toEqual([{ act: "pair", stars: 2 }]);
  });

  it("prints a placeholder Mastery for a need naming no act", () => {
    expect(aRequest("wish", { kind: "acts", count: 2 }).mastery).toEqual([{ act: "pair", stars: 2 }]);
    expect(aRequest("wish", { kind: "dice", count: 5 }).mastery).toEqual([{ act: "threeOfAKind", stars: 3 }]);
  });

  it.each([
    [[pair], "[?][?][+]"],
    [[{ kind: "kind", count: 2, exactly: true }], "[?][?]"],
    [[{ kind: "kind", count: 2, value: 5, exactly: true }], "[5][5]"],
    [[{ kind: "kind", count: 3, value: 4 }], "[4][4][4][+]"],
    [[pair, pair], "[?][?][+]|[?][?][+]"],
    [[high], "[↑]"],
    [[{ kind: "high", value: 6 }], "[6↑]"],
    [[straight], "[?]→[?]→[?]→[?]→[+]"],
    [[{ kind: "straight", from: 2 }], "[2]→[3]→[4]→[5]→[+]"],
    [[straight, high], "[?]→[?]→[?]→[?]→[+]|[↑]"],
  ] as const)("reads as dice boxes: %j is %s", (parts, boxes) => {
    expect(diceBoxes(aRequest("heckle", parts))).toBe(boxes);
  });

  it("reads a need naming no act as boxes too", () => {
    expect(diceBoxes(aRequest("heckle", { kind: "acts", count: 2 }))).toBe("[ACT]|[ACT]");
    expect(diceBoxes(aRequest("heckle", { kind: "dice", count: 4 }))).toBe("[●][●][●][●][+]");
  });
});

// The dice a request needs at least, part by part.
function diceNeeded({ need }: Request): number {
  switch (need.kind) {
    case "acts":
      return need.count === 2 ? 3 : 5;
    case "dice":
      return need.count;
    case "parts":
      return need.parts.reduce((sum, part) => sum + (part.kind === "kind" ? part.count : part.kind === "straight" ? (part.length ?? 4) : 1), 0);
  }
}

// Six requests of this type in every kind of encounter.
function allOf(type: RequestType): Tuning["requests"]["mix"] {
  const mix = { wish: 0, heckle: 0, snub: 0, scandal: 0, [type]: 6 };
  return { matinee: mix, soiree: mix, gala: mix, jury: mix, academy: mix };
}
