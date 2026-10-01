// Mastery: stars an act earns every so many scorings, and the requests they cover before the roll or on the spot.
import { describe, expect, it } from "vitest";
import {
  type Action,
  type ActKind,
  apply,
  defaultTuning,
  masteryStars,
  previewFit,
  previewLineUp,
  type Request,
  type RunState,
  startRun,
} from "../../src/engine";
import { anEncounter, applied } from "./fixture";
import { aRoll } from "./line-up-fixture";
import { aRequest, pair, straight } from "./request-fixture";
import { aRollWith } from "./trait-fixture";

const commit: Action = { type: "commit" };
const typesOf = (events: readonly { readonly type: string }[]) => events.map((event) => event.type);
const withScorings = (state: RunState, scorings: Partial<Record<ActKind, number>>): RunState => ({ ...state, scorings });
const resultOf = (state: RunState, turn = 1) => state.encounter.requests[turn - 1];

// General, Qualified and Exact requests for a Pair, each printing Pair with one, two and three stars.
const general = aRequest("snub", [pair]);
const qualified = aRequest("snub", [{ kind: "kind", count: 2, exactly: true }]);
const exact = aRequest("snub", [{ kind: "kind", count: 2, value: 4 }]);
// Two acts is a request naming no act; it prints Pair with two stars.
const twoActs = aRequest("snub", { kind: "acts", count: 2 });

// The encounter the first round's first offer starts, whose first turn asks for these requests, with the run's Mastery as given.
function beginning(scorings: Partial<Record<ActKind, number>>, ...requests: Request[]): { state: RunState; events: readonly { readonly type: string }[] } {
  const run = startRun(1).state;
  if (run.phase.kind !== "roundChoice") throw new Error("The run did not open on a round choice.");
  const [offer] = run.phase.offers;
  if (offer === undefined) throw new Error("The round offers nothing.");
  const offered = { ...run.phase, offers: [{ ...offer, requests }] };
  const { state, events } = applied(apply({ ...withScorings(run, scorings), phase: offered }, { type: "chooseEncounter", index: 0 }));
  return { state, events };
}

describe("Mastery stars", () => {
  it("come every so many scorings of an act, from the tuning table", () => {
    const { starEvery } = defaultTuning();
    expect(starEvery).toEqual({
      highDie: 16,
      pair: 14,
      threeOfAKind: 12,
      fourOfAKind: 10,
      fiveOfAKind: 8,
      sixOfAKind: 6,
      sevenOfAKind: 4,
      eightOfAKind: 2,
      straightOf4: 12,
      straightOf5: 10,
      straightOf6: 8,
      straightOf7: 6,
      straightOf8: 4,
    });
  });

  it.each(Object.entries(defaultTuning().starEvery) as [ActKind, number][])("%s earns a star every %i scorings, up to three", (act, every) => {
    const stars = (scorings: number) => masteryStars(withScorings(startRun(1).state, { [act]: scorings }), act);

    expect([0, every - 1, every, 2 * every - 1, 2 * every, 3 * every, 10 * every].map(stars)).toEqual([0, 0, 1, 1, 2, 3, 3]);
  });

  it("follow a tuning table of the designer’s own", () => {
    const tuning = { ...defaultTuning(), starEvery: { ...defaultTuning().starEvery, pair: 3 } };

    expect(masteryStars(withScorings(startRun(1, tuning).state, { pair: 7 }), "pair")).toBe(2);
  });

  it("start at none for every act", () => {
    const { state } = startRun(1);
    expect(state.scorings).toEqual({});
    expect(masteryStars(state, "pair")).toBe(0);
  });
});

describe("scoring an act", () => {
  it("counts one scoring toward its Mastery for each act of the line-up, kept for the whole run", () => {
    // Two Pairs and a leftover die, then the same roll again on the next turn.
    const state = aRoll({ showing: [2, 2, 3, 3, 1], rolls: [2, 2, 3, 3, 1], goal: 100_000 });
    const first = applied(apply(state, commit)).state;

    expect(first.scorings).toEqual({ pair: 2 });

    const second = applied(apply(first, commit)).state;
    expect(second.scorings).toEqual({ pair: 4 });
  });

  it("counts a High die, a straight and a kind as acts of their own", () => {
    expect(applied(apply(aRollWith([1, 2, 3, 4, 2]), commit)).state.scorings).toEqual({ straightOf4: 1 });
    expect(applied(apply(aRollWith([6]), commit)).state.scorings).toEqual({ highDie: 1 });
    expect(applied(apply(aRollWith([3, 3, 3, 1]), commit)).state.scorings).toEqual({ threeOfAKind: 1 });
  });

  it("counts an Etched face twice, one more for each Etched face of the act", () => {
    const etched = (traits: Parameters<typeof aRollWith>[1]) => applied(apply(aRollWith([3, 3, 1], traits), commit)).state.scorings.pair;

    expect(etched({})).toBe(1);
    expect(etched({ 0: { face: ["etched"] } })).toBe(2);
    expect(etched({ 0: { face: ["etched"] }, 1: { face: ["etched"] } })).toBe(3);
  });

  it("counts even when a failed Snub voids the score", () => {
    const state = anEncounter({ showing: [3, 3, 1], requests: [aRequest("snub", [straight])], goal: 100_000 });
    const { state: next, events } = applied(apply(state, commit));

    expect(typesOf(events)).toContain("lineUpVoided");
    expect(next.scorings.pair).toBe(1);
  });

  it("tells each star it earns, after the request and before the turn scores", () => {
    const state = withScorings(aRollWith([3, 3, 1]), { pair: 13 });
    const { events, state: next } = applied(apply(state, commit));

    expect(events).toContainEqual({ type: "starEarned", act: "pair", stars: 1 });
    expect(typesOf(events).filter((type) => type === "starEarned")).toHaveLength(1);
    expect(typesOf(events).indexOf("starEarned")).toBeLessThan(typesOf(events).indexOf("turnScored"));
    expect(masteryStars(next, "pair")).toBe(1);
  });

  it("tells every star a jump earns, as an Etched face can make it", () => {
    const state = withScorings(aRollWith([3, 3, 1], { 0: { face: ["etched"] } }), { pair: 27 });
    const { events } = applied(apply(state, commit));

    expect(events.filter((event) => event.type === "starEarned")).toEqual([{ type: "starEarned", act: "pair", stars: 2 }]);
  });

  it("tells nothing when no star is earned", () => {
    const { events } = applied(apply(withScorings(aRollWith([3, 3, 1]), { pair: 5 }), commit));
    expect(typesOf(events)).not.toContain("starEarned");
  });
});

describe("a request Mastery covers", () => {
  it.each([
    ["General", general, 14, 13],
    ["Qualified", qualified, 28, 27],
    ["Exact", exact, 42, 41],
  ])("%s needs its stars: covered when its turn begins at %i scorings, not at %i", (_depth, request, enough, short) => {
    const covered = beginning({ pair: enough }, request);
    const uncovered = beginning({ pair: short }, request);

    expect(covered.state.encounter.coveredByMastery).toBe(true);
    expect(covered.events).toContainEqual({ type: "requestCovered", turn: 1, request: "snub" });
    expect(uncovered.state.encounter.coveredByMastery).toBe(false);
    expect(typesOf(uncovered.events)).not.toContain("requestCovered");
  });

  it("is told right after the turn begins, before the dice roll", () => {
    const order = typesOf(beginning({ pair: 14 }, general).events);

    expect(order.indexOf("turnStarted")).toBeLessThan(order.indexOf("requestCovered"));
    expect(order.indexOf("requestCovered")).toBeLessThan(order.indexOf("diceRolled"));
  });

  it("needs every act it prints to have its stars", () => {
    const both = aRequest("heckle", [straight, pair]);

    expect(beginning({ straightOf4: 12, pair: 14 }, both).state.encounter.coveredByMastery).toBe(true);
    expect(beginning({ straightOf4: 12 }, both).state.encounter.coveredByMastery).toBe(false);
    expect(beginning({ pair: 14 }, both).state.encounter.coveredByMastery).toBe(false);
  });

  it("is covered for a request naming no act by its placeholder Mastery", () => {
    expect(beginning({ pair: 28 }, twoActs).state.encounter.coveredByMastery).toBe(true);
    expect(beginning({ pair: 27 }, twoActs).state.encounter.coveredByMastery).toBe(false);
  });

  it("is not marked on a turn whose request the crowd does not ask", () => {
    expect(beginning({ pair: 500 }).state.encounter.coveredByMastery).toBe(false);
  });

  it("is fulfilled whatever the dice show, with no Parasol spent and the score kept", () => {
    // 1 3 5 has no Pair and no Straight: a Snub for a Pair would void the turn.
    const state = { ...withScorings(anEncounter({ showing: [1, 3, 5, 6], requests: [general], goal: 100_000, parasols: 1 }), { pair: 14 }) };
    const { state: next, events } = applied(apply(state, commit));

    expect(resultOf(next)?.result).toBe("fulfilled");
    expect(resultOf(next)?.via).toBe("mastery");
    expect(events).toContainEqual({ type: "requestFulfilled", turn: 1, request: "snub", via: "mastery" });
    expect(typesOf(events)).not.toContain("lineUpVoided");
    expect(typesOf(events)).not.toContain("parasolSpent");
    expect(next.parasols).toBe(1);
    expect(next.encounter.score).toBeGreaterThan(0);
  });

  it("is fulfilled by Mastery, not the line-up, when both could answer it", () => {
    const state = withScorings(anEncounter({ showing: [3, 3, 1], requests: [general], goal: 100_000 }), { pair: 14 });

    expect(resultOf(applied(apply(state, commit)).state)?.via).toBe("mastery");
  });

  it("pays the bonus it prints, as any fulfilled request does", () => {
    const wish = aRequest("wish", [pair], { bonus: { kind: "rerolls", count: 2 } });
    const state = withScorings(anEncounter({ showing: [1, 3, 5], requests: [wish], goal: 100_000, rerollsLeft: 3 }), { pair: 14 });
    const { state: next, events } = applied(apply(state, commit));

    expect(next.encounter.rerollsLeft).toBe(5);
    expect(events).toContainEqual({ type: "rerollsGained", count: 2, rerollsLeft: 5 });
  });

  it("stays on when the covered request is one a failed Heckle would have punished", () => {
    const state = withScorings(anEncounter({ showing: [1, 3, 5, 6], requests: [aRequest("heckle", [pair])], goal: 100_000 }), { pair: 14 });
    const { state: next } = applied(apply(state, commit));

    expect(next.phase.kind).toBe("encounter");
    expect(next.pool).toHaveLength(4);
  });

  it("is marked when the next turn begins, from the stars the turn before just earned", () => {
    // A Pair on turn 1 earns the first star, which covers turn 2's request.
    const base = anEncounter({ showing: [3, 3, 1], requests: [aRequest("wish", [pair]), general], goal: 100_000, rolls: [1, 3, 5] });
    const { state, events } = applied(apply(withScorings(base, { pair: 13 }), commit));

    expect(state.encounter.turn).toBe(2);
    expect(state.encounter.coveredByMastery).toBe(true);
    expect(events).toContainEqual({ type: "requestCovered", turn: 2, request: "snub" });
  });

  it("is cleared with the turn, so an uncovered turn after it is not marked", () => {
    const base = anEncounter({ showing: [3, 3, 1], requests: [general, aRequest("snub", [straight])], goal: 100_000, rolls: [1, 3, 5] });
    const covered = withScorings({ ...base, encounter: { ...base.encounter, coveredByMastery: true } }, { pair: 14 });
    const { state } = applied(apply(covered, commit));

    expect(state.encounter.turn).toBe(2);
    expect(state.encounter.coveredByMastery).toBe(false);
  });

  it("counts as fulfilled for a clean performance and leaves a Claque in its Sleeve", () => {
    const { state } = beginning({ pair: 14 }, general);
    const sleeved = { ...state, sleeves: ["claque", null] as const };

    expect(apply(sleeved, { type: "useClaque", sleeve: 0 })).toEqual({ kind: "rejected", reason: "requestCovered" });
    expect(sleeved.sleeves[0]).toBe("claque");
  });

  it("lets a Claque be used on a turn Mastery does not cover", () => {
    const { state } = beginning({ pair: 13 }, general);
    const sleeved = { ...state, sleeves: ["claque", null] as const };

    const { state: next } = applied(apply(sleeved, { type: "useClaque", sleeve: 0 }));

    expect(next.encounter.claqued).toBe(true);
    expect(resultOf(applied(apply(next, commit)).state)?.via).toBe("claque");
  });

  it("offers no Fit on a turn it covers, since the request is answered already", () => {
    // 1 2 3 4 4 4 plays a Straight of 4 and a Pair, and would answer a Three of a kind only through Fit.
    const roll = aRoll({ showing: [1, 2, 3, 4, 4, 4], goal: 100_000, request: aRequest("heckle", [{ kind: "kind", count: 3 }]) });
    expect(previewFit(roll)).toBeDefined();

    expect(previewFit(withScorings(roll, { threeOfAKind: 36 }))).toBeUndefined();
  });
});

describe("a request the scoring answers by earning a star", () => {
  // Two acts prints Pair with two stars; a lone Pair misses it by the roll.
  const roll = (pairs: number) => withScorings(anEncounter({ showing: [3, 3, 1], requests: [twoActs], goal: 100_000, parasols: 1 }), { pair: pairs });

  it("is fulfilled on the spot when the scoring brings the act to the needed star", () => {
    const before = roll(27);
    expect(before.encounter.coveredByMastery).not.toBe(true);

    const { state, events } = applied(apply(before, commit));

    expect(resultOf(state)?.result).toBe("fulfilled");
    expect(resultOf(state)?.via).toBe("mastery");
    expect(events).toContainEqual({ type: "requestFulfilled", turn: 1, request: "snub", via: "mastery" });
    expect(typesOf(events)).not.toContain("lineUpVoided");
    expect(state.parasols).toBe(1);
    expect(state.encounter.score).toBeGreaterThan(0);
  });

  it("is told before the star that answers it is announced", () => {
    const order = typesOf(applied(apply(roll(27), commit)).events);

    expect(order.indexOf("requestFulfilled")).toBeLessThan(order.indexOf("starEarned"));
  });

  it("counts an Etched face toward the star", () => {
    const state = withScorings(anEncounter({ showing: [3, 3, 1], requests: [twoActs], goal: 100_000 }), { pair: 26 });
    const etched = {
      ...state,
      pool: state.pool.map((die, index) =>
        index === 0 ? { ...die, faces: die.faces.map((face, at) => (at === die.showing ? { ...face, traits: ["etched" as const] } : face)) } : die,
      ),
    };

    expect(resultOf(applied(apply(etched, commit)).state)?.via).toBe("mastery");
  });

  it("fails as any request does when the scoring falls short of the star", () => {
    const { state, events } = applied(apply(withScorings(roll(26), {}), commit));

    expect(resultOf(state)?.result).toBe("warded");
    expect(typesOf(events)).toContain("requestWarded");
  });

  it("leaves a request the roll fulfils to the line-up", () => {
    const state = withScorings(anEncounter({ showing: [3, 3, 1], requests: [general], goal: 100_000 }), { pair: 5 });

    expect(resultOf(applied(apply(state, commit)).state)?.via).toBe("lineUp");
  });
});

describe("Mastery and act levels", () => {
  it("leave bought levels out of the stars", () => {
    const state = { ...startRun(1).state, actLevels: { pair: 9 } };

    expect(masteryStars(state, "pair")).toBe(0);
    expect(beginning({}, general).state.encounter.coveredByMastery).toBe(false);
  });

  it("do not raise levels: a starred act scores what it scored without the star", () => {
    const plain = anEncounter({ showing: [3, 3], goal: 100_000 });
    const starred = withScorings(plain, { pair: 42 });

    expect(previewLineUp(starred).score).toBe(previewLineUp(plain).score);
    const next = applied(apply(starred, commit)).state;
    expect(next.actLevels).toEqual({});
    expect(masteryStars(next, "pair")).toBe(3);
  });

  it("do not count a level bought after the scorings toward a star", () => {
    const state = { ...withScorings(startRun(1).state, { pair: 13 }), actLevels: { pair: 3 } };
    expect(masteryStars(state, "pair")).toBe(0);
  });
});
