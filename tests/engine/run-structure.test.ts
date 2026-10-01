import { describe, expect, it } from "vitest";
import { type Action, apply, defaultTuning, type EncounterKind, type Offer, type RunState, startRun } from "../../src/engine";
import { aClearedEncounter, anEncounter, applied, aRunAtRound, enteringAnEncounter } from "./fixture";

const commit = { type: "commit" } as const;
const skipShop = { type: "skipShop" } as const;

function offersOf(state: RunState): readonly Offer[] {
  if (state.phase.kind !== "roundChoice") throw new Error(`Expected a round choice, found ${state.phase.kind}.`);
  return state.phase.offers;
}
const kindsOf = (state: RunState): EncounterKind[] => offersOf(state).map((offer) => offer.kind);

describe("the layout of a run", () => {
  it("lasts 18 rounds: five regular rounds then a Jury, three times, the last Jury being the Academy", () => {
    const jury = [6, 12];
    for (let round = 1; round <= 18; round++) {
      const kinds = kindsOf(aRunAtRound(round));

      if (round === 18) expect(kinds).toEqual(["academy"]);
      else if (jury.includes(round)) expect(kinds).toEqual(["jury"]);
      else expect(kinds.every((kind) => ["matinee", "soiree", "gala"].includes(kind))).toBe(true);
    }
  });

  it("offers two or three of a Matinée, a Soirée and a Gala in a regular round, gentlest first", () => {
    const offered = Array.from({ length: 40 }, (_, seed) => kindsOf(startRun(seed).state));

    expect(new Set(offered.map((kinds) => kinds.length))).toEqual(new Set([2, 3]));
    const order = ["matinee", "soiree", "gala"];
    for (const kinds of offered) expect(kinds).toEqual(order.filter((kind) => kinds.includes(kind as EncounterKind)));
  });

  it("offers the Jury round a single encounter, the Academy in round 18", () => {
    expect(offersOf(aRunAtRound(6))).toHaveLength(1);
    expect(offersOf(aRunAtRound(12))).toHaveLength(1);
    expect(offersOf(aRunAtRound(18))).toHaveLength(1);
  });

  it("shows the cycle’s Jury from its first round", () => {
    expect(startRun(1).state.cycle).toMatchObject({ number: 1, juryRound: 6, jury: "jury" });
    expect(aRunAtRound(5).cycle).toMatchObject({ number: 1, juryRound: 6, jury: "jury" });
    expect(aRunAtRound(7).cycle).toMatchObject({ number: 2, juryRound: 12, jury: "jury" });
    expect(aRunAtRound(13).cycle).toMatchObject({ number: 3, juryRound: 18, jury: "academy", rule: "academy" });
  });

  it("goes on to the next round when a cleared encounter’s shop is skipped", () => {
    const cleared = aClearedEncounter(enteringAnEncounter(startRun(1).state).state);

    const { state, events } = applied(apply(cleared, skipShop));

    expect(state.round).toBe(2);
    expect(state.phase.kind).toBe("roundChoice");
    expect(events.at(-1)).toEqual({ type: "roundOffered", round: 2, offers: offersOf(state) });
  });
});

describe("the goals on offer", () => {
  it("follow one curve over the rounds, times the encounter kind and the goal scale", () => {
    const goalOf = (round: number, kind: EncounterKind) => offersOf(aRunAtRound(round)).find((o) => o.kind === kind)?.goal;

    expect(goalOf(6, "jury")).toBe(11_080);
    expect(goalOf(12, "jury")).toBe(78_280);
    expect(goalOf(18, "academy")).toBe(405_000);
  });

  it("are 600, 900 and 1200 for the round-1 Matinée, Soirée and Gala", () => {
    const goals = new Map<EncounterKind, number>();
    for (let seed = 0; seed < 40; seed++) for (const { kind, goal } of offersOf(startRun(seed).state)) goals.set(kind, goal);

    expect(Object.fromEntries(goals)).toEqual({ matinee: 600, soiree: 900, gala: 1200 });
  });

  it("come from the tuning table: the curve, the kind multipliers and the scale", () => {
    const base = defaultTuning();
    const tuning = {
      ...base,
      goal: { ante: [100, 100, 100, 100, 100, 100, 100, 400], scale: 2, kindMultiplier: { ...base.goal.kindMultiplier, gala: 10 } },
    };

    const gala = offersOf(startRun(3, { ...tuning, twoOffersChance: 0 }).state).find((offer) => offer.kind === "gala");

    expect(gala?.goal).toBe(2000);
  });
});

describe("the bounties on offer", () => {
  it("are 6 for a Matinée, 12 for a Soirée, 18 for a Gala and 24 for a Jury, shown before choosing", () => {
    const bounties = new Map<EncounterKind, number>();
    for (let seed = 0; seed < 40; seed++) for (const { kind, bounty } of offersOf(startRun(seed).state)) bounties.set(kind, bounty);
    bounties.set("jury", offersOf(aRunAtRound(6))[0]?.bounty ?? -1);

    expect(Object.fromEntries(bounties)).toEqual({ matinee: 6, soiree: 12, gala: 18, jury: 24 });
  });

  it("come from the tuning table", () => {
    const tuning = { ...defaultTuning(), bounty: { matinee: 1, soiree: 2, gala: 3, jury: 4, academy: 5 } };

    for (const { kind, bounty } of offersOf(startRun(1, tuning).state)) expect(bounty).toBe(tuning.bounty[kind]);
  });
});

describe("choosing an encounter", () => {
  it("starts the encounter at the offered position", () => {
    const state = startRun(4).state;
    const offers = offersOf(state);
    const last = offers.length - 1;

    const next = applied(apply(state, { type: "chooseEncounter", index: last })).state;

    expect(next.encounter).toMatchObject({ kind: offers[last]?.kind, goal: offers[last]?.goal, bounty: offers[last]?.bounty });
  });

  it("refuses a position that is not offered", () => {
    const state = startRun(4).state;

    for (const index of [-1, offersOf(state).length, 1.5]) {
      expect(apply(state, { type: "chooseEncounter", index })).toEqual({ kind: "rejected", reason: "noSuchOffer" });
    }
  });

  it("starts a fresh encounter: score, turn and rerolls begin again", () => {
    const played = anEncounter({ showing: [5, 5, 5, 5], turn: 2, rerollsLeft: 1, goal: 100 });
    const cleared = aClearedEncounter(played);
    expect(cleared.encounter.score).toBeGreaterThan(0);

    const nextRound = applied(apply(cleared, skipShop)).state;
    const { state } = enteringAnEncounter(nextRound);

    expect(state.encounter).toMatchObject({ score: 0, turn: 1, rerollsLeft: 6 });
  });

  it("lowers each Trick’s Strain by one, never below zero", () => {
    const state = startRun(1).state;
    const strained = { ...state, tricks: [{ id: "nudge", copies: 1, strain: 2 }, null] } as const;

    expect(enteringAnEncounter(strained).state.tricks[0]?.strain).toBe(1);
    expect(enteringAnEncounter(state).state.tricks[0]?.strain).toBe(0);
  });

  it("leaves the pool, the bouquets and the Trick stacks as they were", () => {
    const state = startRun(1).state;

    const next = enteringAnEncounter(state).state;

    expect(next.pool.map((die) => die.id)).toEqual(state.pool.map((die) => die.id));
    expect(next.bouquets).toBe(state.bouquets);
    expect(next.tricks[0]).toMatchObject({ id: "nudge", copies: 1 });
  });
});

describe("clearing an encounter", () => {
  it("pays the bounty and shows a cleared bill itemising it", () => {
    // The 1 left out of the Four of a kind keeps Momentum away.
    const state = anEncounter({ showing: [5, 5, 5, 5, 1], goal: 100, turn: 6 });
    const bounty = state.encounter.bounty;

    const { state: cleared, events } = applied(apply(state, commit));

    expect(cleared.bouquets).toBe(6 + bounty);
    expect(cleared.phase).toEqual({ kind: "cleared", bill: { lines: [{ source: "bounty", bouquets: bounty }], total: bounty } });
    expect(events.slice(-2)).toEqual([
      { type: "encounterWon", score: 272, goal: 100 },
      { type: "bouquetsGained", source: "bounty", bouquets: bounty },
    ]);
  });

  it("pays the bounty of the encounter’s kind", () => {
    // A seed whose first round offers a Soirée.
    const seed =
      Array.from({ length: 30 }, (_, index) => index + 1).find((candidate) => offersOf(startRun(candidate).state).some((offer) => offer.kind === "soiree")) ??
      1;
    const soiree = offersOf(startRun(seed).state).findIndex((offer) => offer.kind === "soiree");
    const chosen = applied(apply(startRun(seed).state, { type: "chooseEncounter", index: soiree })).state;

    expect(aClearedEncounter(chosen).bouquets).toBe(6 + 12);
  });

  it("goes straight from the winning commit to the cleared bill when no choice is left", () => {
    const state = anEncounter({ showing: [5, 5, 5, 5, 1], goal: 100, turn: 6 });

    expect(applied(apply(state, commit)).state.phase.kind).toBe("cleared");
  });

  it("holds the bill back until the choices the winning turn left are made", () => {
    // Every die scores, so Momentum asks for an upgrade before the encounter is cleared.
    const state = anEncounter({ showing: [5, 5, 5, 5], goal: 100, turn: 6 });
    const bounty = state.encounter.bounty;

    const won = applied(apply(state, commit));

    expect(won.state.phase.kind).toBe("pending");
    expect(won.state.bouquets).toBe(6);
    expect(won.events.map((event) => event.type)).not.toContain("encounterWon");

    const answered = applied(apply(won.state, { type: "answer", choice: { kind: "momentum", upgrade: 1 } }));

    expect(answered.state.phase).toEqual({ kind: "cleared", bill: { lines: [{ source: "bounty", bouquets: bounty }], total: bounty } });
    expect(answered.events.map((event) => event.type)).toEqual(["dieUpgraded", "encounterWon", "bouquetsGained"]);
  });
});

describe("skipping the shop from the cleared screen", () => {
  const clearedWith = (bouquets: number): RunState => ({
    ...aClearedEncounter(enteringAnEncounter(startRun(1).state).state),
    bouquets,
  });

  it("pays 2 bouquets for every full 6 held", () => {
    const { state, events } = applied(apply(clearedWith(17), skipShop));

    expect(state.bouquets).toBe(17 + 4);
    expect(events[0]).toEqual({ type: "bouquetsGained", source: "skipShop", bouquets: 4 });
  });

  it("pays at most 12", () => {
    expect(applied(apply(clearedWith(200), skipShop)).state.bouquets).toBe(212);
  });

  it("pays nothing below 6 held", () => {
    const { state, events } = applied(apply(clearedWith(5), skipShop));

    expect(state.bouquets).toBe(5);
    expect(events.map((event) => event.type)).toEqual(["roundOffered"]);
  });

  it("reads the pay from the tuning table", () => {
    const tuning = { ...defaultTuning(), skipShop: { gain: 5, per: 3, cap: 7 } };
    const cleared = { ...clearedWith(9), tuning };

    expect(applied(apply(cleared, skipShop)).state.bouquets).toBe(9 + 7);
  });
});

describe("the end of a run", () => {
  it("is a victory once the Academy of round 18 is cleared", () => {
    const academy = enteringAnEncounter(aRunAtRound(18)).state;

    const { state, events } = applied(apply({ ...academy, encounter: { ...academy.encounter, goal: 1, requests: [], turn: academy.encounter.turns } }, commit));

    expect(state.phase).toEqual({ kind: "victory" });
    expect(events.at(-1)).toEqual({ type: "runWon" });
  });

  it("is not a victory when a Jury before it is cleared", () => {
    const jury = enteringAnEncounter(aRunAtRound(12)).state;

    expect(aClearedEncounter(jury).phase.kind).toBe("cleared");
  });

  it("is a defeat, naming the goal missed, when the last turn ends short of the goal", () => {
    const state = anEncounter({ showing: [1, 6, 4, 2], goal: 100_000, turn: 6 });

    expect(applied(apply(state, commit)).state.phase).toEqual({ kind: "defeat", reason: "goalMissed" });
  });

  it("is a defeat, naming the empty pool, when no die is left", () => {
    const state = anEncounter({ showing: [], goal: 100_000 });

    const next = applied(apply(state, commit));

    expect(next.state.phase).toEqual({ kind: "defeat", reason: "emptyPool" });
    expect(next.events.at(-1)).toEqual({ type: "defeat", reason: "emptyPool" });
  });

  it("does not come while at least one die remains", () => {
    const state = anEncounter({ showing: [4], goal: 100_000 });

    // The lone die scores, so Momentum asks for its upgrade first.
    const scored = applied(apply(state, commit)).state;
    const next = applied(apply(scored, { type: "answer", choice: { kind: "momentum", upgrade: 1 } })).state;

    expect(next.phase.kind).toBe("encounter");
    expect(next.encounter.turn).toBe(2);
  });

  it("accepts no further action", () => {
    const academy = enteringAnEncounter(aRunAtRound(18)).state;
    const victory = applied(apply({ ...academy, encounter: { ...academy.encounter, goal: 1, requests: [] } }, commit)).state;
    const defeat = applied(apply(anEncounter({ showing: [1, 3, 4, 6], goal: 100_000, turn: 6 }), commit)).state;

    for (const over of [victory, defeat]) {
      for (const action of actionsOfEveryType(over)) {
        expect(apply(over, action)).toEqual({ kind: "rejected", reason: "outOfPhase" });
      }
    }
  });
});

function actionsOfEveryType(state: RunState): Action[] {
  return [
    { type: "chooseEncounter", index: 0 },
    { type: "reroll", dice: state.pool.slice(0, 1).map((die) => die.id) },
    commit,
    skipShop,
    { type: "answer", choice: { kind: "fullPool", decline: true } },
  ];
}

describe("actions outside their phase", () => {
  const inRoundChoice = startRun(1).state;
  const inEncounter = anEncounter({ goal: 100_000 });
  const inCleared = aClearedEncounter(anEncounter());

  it("are refused during the choice of a round, except choosing an encounter", () => {
    for (const action of actionsOfEveryType(inRoundChoice).filter((a) => a.type !== "chooseEncounter")) {
      expect(apply(inRoundChoice, action)).toEqual({ kind: "rejected", reason: "outOfPhase" });
    }
  });

  it("are refused during an encounter: choosing an encounter and skipping the shop", () => {
    for (const action of [actionsOfEveryType(inEncounter)[0]!, skipShop]) {
      expect(apply(inEncounter, action)).toEqual({ kind: "rejected", reason: "outOfPhase" });
    }
  });

  it("are refused on the cleared screen, except skipping the shop", () => {
    for (const action of actionsOfEveryType(inCleared).filter((a) => a.type !== "skipShop")) {
      expect(apply(inCleared, action)).toEqual({ kind: "rejected", reason: "outOfPhase" });
    }
  });

  it("leave the state unchanged", () => {
    const before = JSON.stringify(inRoundChoice);

    apply(inRoundChoice, commit);

    expect(JSON.stringify(inRoundChoice)).toBe(before);
  });
});
