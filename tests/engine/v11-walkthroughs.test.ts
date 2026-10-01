// V11's 22 scripted walkthroughs as engine scenarios: a fixture, then actions, then what the prototype's notebook says happens.
// The numbers are those of V11's rules model, run headlessly, which is the authority when a walkthrough's own text is out of date:
// the text of walkthrough 1 says 326 for the Full house where the model, like the engine, says 298.
// Scenarios that earlier tickets already cover in depth are named here and linked to their test file.
import { describe, expect, it } from "vitest";
import {
  type Action,
  apply,
  type Curio,
  defaultTuning,
  type GameEvent,
  masteryStars,
  previewFit,
  previewLineUp,
  type Request,
  type RunState,
  startRun,
} from "../../src/engine";
import { newDie, power, showingValue } from "../../src/engine/dice";
import { aClearedEncounter, anEncounter, answerTo, applied, aRunAtRound, enteringAnEncounter, showingValues } from "./fixture";
import { aRoll, type DieSpec } from "./line-up-fixture";
import { aRequest, high, pair, straight } from "./request-fixture";

const commit: Action = { type: "commit" };
const typesOf = (events: readonly { readonly type: string }[]) => events.map((event) => event.type);
const held = (...charms: (string | readonly [string, number])[]) =>
  charms.map((charm) => (typeof charm === "string" ? { id: charm, copies: 1 } : { id: charm[0], copies: charm[1] }));
const wishForPair = () => aRequest("wish", [pair], { bonus: { kind: "rerolls", count: 2 } });
// The crowd's requests as V11's fixture built them: those given, then Wishes for a Pair up to six.
const crowd = (...first: Request[]): Request[] => [...first, ...Array.from({ length: 6 - first.length }, wishForPair)];
const turnScore = (events: readonly GameEvent[]) => events.find((event) => event.type === "turnScored");
const resultOf = (state: RunState, turn: number) => state.encounter.requests[turn - 1];

// A run in an encounter whose dice show these values, holding these Charms, with the crowd asking these requests.
function scene(
  showing: readonly DieSpec[],
  overrides: Partial<RunState> = {},
  options: { requests?: Request[]; goal?: number; turn?: number; rolls?: number[] } = {},
): RunState {
  const state = aRoll({ showing, goal: options.goal ?? 100_000, requests: options.requests ?? crowd(), turn: options.turn ?? 1, rolls: options.rolls ?? [] });
  return { ...state, ...overrides };
}

describe("V11 walkthrough 1: Full house", () => {
  it("scores three 5s and a Pair of 2s at 298, the number V11’s model gives, and Momentum follows because every die scores", () => {
    // Three: (24 + 15) × 3 = 117. Pair: (12 + 4) × 2 = 32. (117 + 32) × 2 acts × Éclat 1 = 298.
    const state = scene([5, 5, 5, 2, 2]);
    const preview = previewLineUp(state);

    expect(preview).toMatchObject({ name: "Full house", ensemble: 2, eclat: 1, score: 298 });
    const { state: next, events } = applied(apply(state, commit));

    expect(turnScore(events)).toMatchObject({ score: 298 });
    expect(next.phase).toMatchObject({ kind: "pending", choices: [{ type: "momentum" }] });
  });

  it("lets Momentum upgrade a die showing 2 to a D8", () => {
    const { state } = applied(apply(scene([5, 5, 5, 2, 2]), commit));
    const upgraded = applied(apply(state, { type: "answer", choice: { kind: "momentum", upgrade: 4 } })).state;

    expect(upgraded.pool[3]!.faces.filter((face) => face.active)).toHaveLength(8);
    expect(upgraded.pool[4]!.faces.filter((face) => face.active)).toHaveLength(6);
  });
});

describe("V11 walkthrough 2: Dice by size", () => {
  const sizes = [4, 6, 8, 10, 12];
  const pool = (values: number[]): Curio[] =>
    sizes.map((size, index) => {
      const die = newDie(index + 1, size);
      return { ...die, showing: die.faces.findIndex((face) => face.value === values[index]) };
    });

  it("gives each size its faces 1 to its size and its power 0 to 4", () => {
    const dice = pool([3, 5, 7, 9, 11]);

    expect(dice.map((die) => die.faces.filter((face) => face.active).length)).toEqual(sizes);
    expect(dice.map(power)).toEqual([0, 1, 2, 3, 4]);
    expect(dice.map(showingValue)).toEqual([3, 5, 7, 9, 11]);
  });

  it("rerolls every die at random from its own faces", () => {
    const state = anEncounter({ dice: pool([3, 5, 7, 9, 11]), goal: 100_000, rerollsLeft: 3 });
    const { state: next } = applied(apply(state, { type: "reroll", dice: [1, 2, 3, 4, 5] }));

    expect(next.pool.map((die, index) => showingValue(die) <= sizes[index]!)).toEqual([true, true, true, true, true]);
  });
  // The solids and the flat shapes are drawn by the interface (ticket 19), not the engine.
});

describe("V11 walkthrough 3: Heckle, decay, upgrade", () => {
  const heckled = () => scene([1, 1, 3, 6], {}, { requests: crowd(aRequest("heckle", [straight])) });

  it("fails a Heckle for a Straight on 1 1 3 6 with no Parasol, and asks which die decays", () => {
    const { state } = applied(apply(heckled(), commit));

    expect(state.phase).toMatchObject({ kind: "pending", choices: [{ type: "heckle" }] });
    expect(resultOf(state, 1)?.result).toBe("failed");
  });

  it("decays the die showing 3 to a tetrahedron reading 1 2 3 4, its two highest faces dormant, not discarded", () => {
    const { state } = applied(apply(heckled(), commit));
    const { state: decayed } = applied(apply(state, { type: "answer", choice: { kind: "heckle", die: 3 } }));
    const die = decayed.pool.find((candidate) => candidate.id === 3)!;

    expect(die.faces.filter((face) => face.active).map((face) => face.value)).toEqual([1, 2, 3, 4]);
    expect(die.faces).toHaveLength(6);
    expect(die.faces.filter((face) => !face.active).map((face) => face.value)).toEqual([5, 6]);
  });

  it("reactivates those exact faces on an upgrade", () => {
    const { state } = applied(apply(heckled(), commit));
    const decayed = applied(apply(state, { type: "answer", choice: { kind: "heckle", die: 3 } })).state;
    const before = decayed.pool.find((candidate) => candidate.id === 3)!;
    const upgrade = { ...decayed, phase: { kind: "pending", choices: [{ type: "dieUpgrade" }] } } as RunState;
    const after = applied(apply(upgrade, { type: "answer", choice: { kind: "dieUpgrade", die: 3 } })).state.pool.find((candidate) => candidate.id === 3)!;

    expect(after.faces.filter((face) => face.active).map((face) => face.value)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(after.faces.map((face) => face.value)).toEqual(before.faces.map((face) => face.value));
  });
  // The same rules are tested at length in dice-growth-and-loss.test.ts and request-resolution.test.ts.
});

describe("V11 walkthrough 4: Parasols", () => {
  const requests = crowd(aRequest("heckle", [straight]), aRequest("snub", [{ kind: "kind", count: 3 }]));
  const start = () => scene([2, 2, 5, 6], { charms: held("patientHands"), parasols: 1 }, { requests, rolls: [2, 2, 5, 6] });

  it("grants a Parasol with Patient Hands when the turn is committed without rerolling, which shelters the dice at once", () => {
    const { state, events } = applied(apply(start(), commit));

    // One Parasol held and one granted: the Heckle takes one, one is left.
    expect(events).toContainEqual({ type: "charmTriggered", slot: 0, charm: "patientHands", effect: "parasols", count: 1 });
    expect(resultOf(state, 1)?.result).toBe("warded");
    expect(state.parasols).toBe(1);
    expect(state.phase.kind).toBe("encounter");
  });

  it("lets the other Parasol keep the score of a Snub on turn 2", () => {
    const turn1 = applied(apply(start(), commit)).state;
    const { state, events } = applied(apply(turn1, commit));

    expect(resultOf(state, 2)?.result).toBe("warded");
    expect(state.parasols).toBe(0);
    expect(typesOf(events)).not.toContain("lineUpVoided");
    expect(turnScore(events)!).toMatchObject({ score: expect.any(Number) });
    expect((turnScore(events) as { score: number }).score).toBeGreaterThan(0);
  });

  it("keeps the performance clean, both failures being warded", () => {
    const state = applied(apply(applied(apply(start(), commit)).state, commit)).state;

    expect(state.encounter.requests.slice(0, 2).map((request) => request.result)).toEqual(["warded", "warded"]);
  });
});

describe("V11 walkthrough 5: Mastery answers requests", () => {
  const requests = crowd(aRequest("snub", [pair]), aRequest("heckle", [pair, pair]));

  it("shows a Snub for a Pair as covered before the roll when Pair has one star, and keeps the score of 1 3 5 6", () => {
    const state = scene([1, 3, 5, 6], { scorings: { pair: 14 } }, { requests });
    const covered = applied(apply({ ...state, scorings: { pair: 14 } }, commit));

    expect(masteryStars(state, "pair")).toBe(1);
    expect(resultOf(covered.state, 1)).toMatchObject({ result: "fulfilled", via: "mastery" });
    expect(typesOf(covered.events)).not.toContain("lineUpVoided");
    expect((turnScore(covered.events) as { score: number }).score).toBeGreaterThan(0);
  });

  it("answers two Pairs, a Qualified request needing two stars, on the spot when scoring a Pair earns the twenty-eighth scoring", () => {
    const turn2 = scene([2, 2, 5, 6], { scorings: { pair: 27 } }, { requests, turn: 2 });
    const { state, events } = applied(apply(turn2, commit));

    expect(resultOf(state, 2)).toMatchObject({ result: "fulfilled", via: "mastery" });
    expect(events).toContainEqual({ type: "starEarned", act: "pair", stars: 2 });
  });
  // Coverage before the roll and by the star earned is tested at length in mastery.test.ts.
});

describe("V11 walkthrough 6: The Claque", () => {
  it("counts a Heckle for a Straight as fulfilled on 1 1 3 6 when the Claque is used first, paying its bonus of +1 reroll", () => {
    const request = aRequest("heckle", [straight], { bonus: { kind: "rerolls", count: 1 } });
    const state = scene([1, 1, 3, 6], { sleeves: ["claque", null] }, { requests: crowd(request) });
    const used = applied(apply(state, { type: "useClaque", sleeve: 0 })).state;
    const { state: next, events } = applied(apply(used, commit));

    expect(resultOf(next, 1)).toMatchObject({ result: "fulfilled", via: "claque" });
    expect(next.encounter.rerollsLeft).toBe(used.encounter.rerollsLeft + 1);
    expect(next.sleeves).toEqual([null, null]);
    expect(events).toContainEqual({ type: "rerollsGained", count: 1, rerollsLeft: next.encounter.rerollsLeft });
  });
});

describe("V11 walkthrough 7: Bow and Word of mouth", () => {
  // V11's model scores four 5s and a 1 at 272, not the 560 the walkthrough's text says, so the goal here is 200.
  const reached = () => scene([5, 5, 5, 5, 1], {}, { goal: 200 });

  it("reaches a goal of 200 on turn 1 with four 5s worth 272, with five turns left", () => {
    const { state } = applied(apply(reached(), commit));

    expect(state.encounter.score).toBe(272);
    expect(state.phase).toEqual({ kind: "bowChoice", canCurtain: true, pay: 10, wordOfMouth: 36 });
  });

  it("pays the bounty and 2 bouquets for each of the five turns left on a Bow, and carries goal × goal ÷ (4 × score) = 36", () => {
    const before = reached();
    const opened = applied(apply(before, commit)).state;
    const { state, events } = applied(apply(opened, { type: "bow" }));

    expect(state.bouquets).toBe(before.bouquets + before.encounter.bounty + 10);
    expect(state.wordOfMouth).toBe(36);
    expect(events).toContainEqual({ type: "wordOfMouthCarried", score: 36 });
  });

  it("earns no Ovation, and the requests unplayed stay unplayed", () => {
    const { state, events } = applied(apply(applied(apply(reached(), commit)).state, { type: "bow" }));

    expect(typesOf(events)).not.toContain("ovationEarned");
    expect(state.encounter.requests.slice(1).every((request) => request.result === undefined)).toBe(true);
  });

  it("starts the next performance at 36 after leaving the shop", () => {
    const cleared = applied(apply(applied(apply(reached(), commit)).state, { type: "bow" })).state;
    const shop = applied(apply(cleared, { type: "toShop" })).state;
    const left = applied(apply(shop, { type: "leaveShop" })).state;

    expect(enteringAnEncounter(left).state.encounter.score).toBe(36);
  });
  // Bow, Curtain call and Ovation are tested at length in bow-and-ovation.test.ts.
});

describe("V11 walkthrough 8: High die joins a Pair", () => {
  const requests = crowd(aRequest("wish", [high]), aRequest("wish", [high]));

  it("plays a Pair and a High die on 3 3 6 1, the 6 outside the Pair beating every other die, with Ensemble ×2", () => {
    const state = scene([3, 3, 6, 1], {}, { requests });
    const { state: next, events } = applied(apply(state, commit));

    expect(previewLineUp(state)).toMatchObject({ name: "Pair and High die", ensemble: 2 });
    expect(resultOf(next, 1)?.result).toBe("fulfilled");
    expect(events).toContainEqual({ type: "requestFulfilled", turn: 1, request: "wish", via: "lineUp" });
  });

  it("plays no High die on 6 6 5 2, the 5 being the highest die left out but lower than the 6s, so the Wish goes unanswered", () => {
    const state = scene([6, 6, 5, 2], {}, { requests, turn: 2 });
    const { state: next } = applied(apply(state, commit));

    expect(previewLineUp(state).acts.map((act) => act.act)).toEqual(["pair"]);
    expect(resultOf(next, 2)?.result).toBe("failed");
  });
});

describe("V11 walkthrough 9: Exact boxes and the Nudge arrows", () => {
  const exactPair = aRequest("heckle", [{ kind: "kind", count: 2, exactly: true }]);
  const nudgeDown = (die: number): Action => ({ type: "useTrick", slot: 0, targets: { trick: "nudge", die, direction: "down" } });

  it("misses a Heckle for exactly a Pair on 4 4 4 2, a Three of a kind, and offers no Fit since dice of one value never split into a Pair", () => {
    const state = scene([4, 4, 4, 2], {}, { requests: crowd(exactPair, aRequest("wish", [pair])) });

    expect(previewLineUp(state).name).toBe("Three of a kind");
    expect(previewFit(state)).toBeUndefined();
  });

  it("answers it once Nudge moves the third 4 down to 3, the line-up becoming a Pair of 4s, at no cost at Strain 0", () => {
    const state = scene([4, 4, 4, 2], { bouquets: 10 }, { requests: crowd(exactPair, aRequest("wish", [pair])) });
    const nudged = applied(apply(state, nudgeDown(3))).state;

    expect(showingValues(nudged)).toEqual([4, 4, 3, 2]);
    expect(nudged.bouquets).toBe(10);
    const { state: next } = applied(apply(nudged, commit));
    expect(resultOf(next, 1)?.result).toBe("fulfilled");
  });
});

describe("V11 walkthrough 10: A Jury’s Tricks stack", () => {
  const jury = (): RunState => {
    const round = aRunAtRound(6);
    if (round.phase.kind !== "roundChoice") throw new Error("Expected a round choice.");
    const { state } = applied(
      apply(
        { ...round, phase: { ...round.phase, offers: [{ ...round.phase.offers[0]!, rule: "miser" as const, goal: 100, requests: crowd() }] } },
        { type: "chooseEncounter", index: 0 },
      ),
    );
    return { ...state, pool: aRoll({ showing: [5, 5, 5, 1] }).pool, encounter: { ...state.encounter, goal: 100, hidden: [] } };
  };

  it("offers 1 of 3 Tricks before the cleared screen after a Bow on a Jury cleared on turn 1", () => {
    const opened = applied(apply(jury(), commit)).state;
    const { state } = applied(apply(opened, { type: "bow" }));

    expect(state.phase).toMatchObject({ kind: "pending", choices: [{ type: "trick" }] });
  });

  it("stacks Nudge to ×2 when it is chosen, and one use then moves a die up to two faces for a single step of Strain", () => {
    let state = applied(apply(applied(apply(jury(), commit)).state, { type: "bow" })).state;
    // The Jury offers Nudge, Echo or Whistle in the prototype; here any offer with Nudge is taken.
    const offered = state.phase.kind === "pending" && state.phase.choices[0]?.type === "trick" ? state.phase.choices[0].options : [];
    if (!offered.includes("nudge")) state = { ...state, phase: { kind: "pending", choices: [{ type: "trick", options: ["nudge", "echo", "whistle"] }] } };

    const stacked = applied(apply(state, { type: "answer", choice: { kind: "trick", take: "nudge" } })).state;
    expect(stacked.tricks[0]).toMatchObject({ id: "nudge", copies: 2 });
    expect(stacked.phase.kind).toBe("cleared");

    const encounter = scene([1, 1, 3, 6], { tricks: stacked.tricks });
    const { state: used } = applied(apply(encounter, { type: "useTrick", slot: 0, targets: { trick: "nudge", die: 1, direction: "up", steps: 2 } }));
    expect(showingValues(used)[0]).toBe(3);
    expect(used.tricks[0]).toMatchObject({ copies: 2, strain: 1 });
  });
});

describe("V11 walkthrough 11: A Scandal on the last turn", () => {
  const scandal = aRequest("scandal", [straight], { scandal: "grumble" });
  const lastTurn = () => {
    const requests = [...Array.from({ length: 5 }, wishForPair), scandal];
    const state = scene([2, 2, 5, 6], {}, { goal: 20, turn: 6, requests });
    return { ...state, encounter: { ...state.encounter, kind: "soiree" as const } };
  };

  it("fails a Scandal for a Straight on 2 2 5 6 as the goal of 20 is reached on turn 6, and carries its effect over", () => {
    const { state, events } = applied(apply(lastTurn(), commit));

    expect(state.phase.kind).toBe("cleared");
    expect(state.carried).toEqual(["grumble"]);
    expect(events).toContainEqual({ type: "scandalCarried", scandal: "grumble" });
  });

  it("starts the next encounter with 2 rerolls fewer: 4 instead of 6", () => {
    const cleared = applied(apply(lastTurn(), commit)).state;
    const next = applied(apply(cleared, { type: "skipShop" })).state;

    expect(enteringAnEncounter(next).state.encounter.rerollsLeft).toBe(defaultTuning().rerolls - 2);
    expect(enteringAnEncounter(next).state.carried).toEqual([]);
  });
});

describe("V11 walkthrough 12: The shop", () => {
  const cleared = () => aClearedEncounter({ ...enteringAnEncounter(startRun(1).state).state, bouquets: 30 });

  it("brings 30 bouquets and the bounty of 6 to 36 on clearing", () => {
    const state = cleared();

    expect(state.bouquets).toBe(36);
    expect(state.phase.kind).toBe("cleared");
  });

  it("pays 12 for skipping the shop unseen, 2 bouquets per full 6 held at most 12", () => {
    const { state } = applied(apply(cleared(), { type: "skipShop" }));

    expect(state.bouquets).toBe(48);
  });

  it("holds six wares at most, one of them at half price, and pays nothing for leaving a shop that was seen", () => {
    const shop = applied(apply(cleared(), { type: "toShop" })).state;
    const wares = shop.phase.kind === "shop" ? shop.phase.shop.wares : [];

    expect(wares.map((ware) => ware.kind)).toEqual(["charm", "charm", "alteration", "level", "spectacle", "patronage"]);
    expect(wares.filter((ware) => ware.daily)).toHaveLength(1);
    expect(applied(apply(shop, { type: "leaveShop" })).state.bouquets).toBe(36);
  });
  // Prices, Patronages and Spectacles are tested at length in shop.test.ts.
});

describe("V11 walkthrough 13: The Twins and a stack in the shop", () => {
  it("prices a copy of Twin Flame at twice its price of 8, 16, and The Twins at 24", () => {
    const state = { ...cleared13(), charms: held("twinFlame") };
    const shop = applied(apply(state, { type: "toShop" })).state;
    if (shop.phase.kind !== "shop") throw new Error("Expected the shop.");
    const stocked = {
      ...shop.phase.shop,
      wares: [
        { kind: "charm" as const, id: "twinFlame", price: 8, daily: false, sold: false },
        { kind: "spectacle" as const, id: "twins", price: 24, daily: false, sold: false },
      ],
    };
    const inShop = { ...shop, phase: { kind: "shop" as const, shop: stocked } };

    expect(price(inShop, 0)).toBe(16);
    expect(price(inShop, 1)).toBe(24);
  });

  it("copies the D8 face for face when The Twins is bought", () => {
    const shop = applied(apply(cleared13(), { type: "toShop" })).state;
    if (shop.phase.kind !== "shop") throw new Error("Expected the shop.");
    const stocked = { ...shop.phase.shop, wares: [{ kind: "spectacle" as const, id: "twins", price: 24, daily: false, sold: false }] };
    const bought = applied(apply({ ...shop, phase: { kind: "shop" as const, shop: stocked } }, { type: "buy", ware: 0, copy: 1 })).state;
    const [d8] = bought.pool;
    const copy = bought.pool.at(-1)!;

    expect(bought.pool).toHaveLength(5);
    expect(copy.faces).toEqual(d8!.faces);
    expect(copy.id).not.toBe(d8!.id);
  });
});

function cleared13(): RunState {
  const dice: Curio[] = [8, 6, 6, 6].map((size, index) => newDie(index + 1, size));
  const state = anEncounter({ dice, goal: 1, turn: 6, bouquets: 60 });
  return aClearedEncounter({ ...state, charms: held("twinFlame") });
}

function price(state: RunState, ware: number): number {
  if (state.phase.kind !== "shop") throw new Error("Expected the shop.");
  const stocked = state.phase.shop.wares[ware]!;
  // The price a buy would take from the bouquets.
  const bought = apply(state, { type: "buy", ware, copy: 1 });
  return bought.kind === "applied" ? state.bouquets - bought.state.bouquets : stocked.price;
}

describe("V11 walkthrough 14: Four acts and the request marks", () => {
  const eight = [2, 2, 3, 3, 5, 5, 6, 6];
  const requests = crowd(aRequest("heckle", [straight]), aRequest("snub", [pair]));

  it("plays four Pairs on 2 2 3 3 5 5 6 6, one row each, Ensemble 4, scoring 640 as V11’s model does", () => {
    const preview = previewLineUp(scene(eight, { scorings: { pair: 14 } }, { requests }));

    expect(preview.acts.map((act) => act.act)).toEqual(["pair", "pair", "pair", "pair"]);
    expect(preview).toMatchObject({ ensemble: 4, score: 640 });
  });

  it("lets a Parasol take the Heckle for a Straight, then Momentum asks for an upgrade, every die scoring", () => {
    const state = scene(eight, { parasols: 1, scorings: { pair: 14 } }, { requests });
    const { state: next } = applied(apply(state, commit));

    expect(resultOf(next, 1)?.result).toBe("warded");
    expect(next.parasols).toBe(0);
    expect(next.phase).toMatchObject({ kind: "pending", choices: [{ type: "momentum" }] });
  });

  it("answers the Snub for a Pair by Mastery on turn 2, the request carrying a star", () => {
    const state = scene([5, 5, 1, 1, 3, 3, 2, 6], { scorings: { pair: 14 } }, { requests, turn: 2 });

    expect(applied(apply(state, commit)).state.encounter.requests[1]).toMatchObject({ result: "fulfilled", via: "mastery" });
  });
});

describe("V11 walkthrough 15: Fit the request or the score", () => {
  const state = () => scene([5, 5, 3, 4, 6], { charms: held(["twinFlame", 2]) }, { requests: crowd(aRequest("heckle", [straight])) });

  it("scores a Pair of 5s and a High die at 816 with Twin Flame ×2, which misses the Heckle", () => {
    expect(previewLineUp(state())).toMatchObject({ name: "Pair and High die", score: 816 });
    expect(previewFit(state())?.toRequest).toBe(true);
  });

  it("offers Fit the Heckle, a Straight from 3 to 6 that answers it for less, and Fit the highest score to switch back", () => {
    const fitted = applied(apply(state(), { type: "fit", toRequest: true })).state;

    expect(previewLineUp(fitted).acts.map((act) => act.act)).toEqual(["straightOf4"]);
    expect(previewLineUp(fitted).score).toBeLessThan(816);
    expect(previewFit(fitted)?.toRequest).toBe(false);
    const back = applied(apply(fitted, { type: "fit", toRequest: false })).state;
    expect(previewLineUp(back).score).toBe(816);
  });
});

describe("V11 walkthrough 16: Charm order", () => {
  // The walkthrough's text says 2,394 and 1,862; V11's model gives 1,152 and 896.
  const order = (...ids: string[]) => scene([4, 4, 4, 4, 1], { charms: held(...ids) });

  it("builds Éclat (1 + 0.5) × 3 = 4.5 with Loaded Die first, scoring 1,152", () => {
    const preview = previewLineUp(order("loadedDie", "quintessence"));

    expect(preview.eclat).toBe(4.5);
    expect(preview.score).toBe(1152);
  });

  it("builds 1 × 3 + 0.5 = 3.5 with Quintessence first, scoring 896", () => {
    const preview = previewLineUp(order("quintessence", "loadedDie"));

    expect(preview.eclat).toBe(3.5);
    expect(preview.score).toBe(896);
  });

  it("swaps the order by moving a Charm, and keeps Momentum quiet since a fifth die sits out", () => {
    const swapped = applied(apply(order("loadedDie", "quintessence"), { type: "moveCharm", from: 0, to: 1 })).state;

    expect(previewLineUp(swapped).score).toBe(896);
    expect(applied(apply(swapped, commit)).state.phase.kind).toBe("encounter");
  });
});

describe("V11 walkthrough 17: Curtain call and Ovation", () => {
  const eight = (values: number[]): RunState => scene(values, { charms: held("anotherHand") }, { goal: 300, requests: crowd(), rolls: [] });
  const opening = () => {
    const state = eight([5, 5, 5, 5, 1, 3, 6, 6]);
    return { ...state, encounter: { ...state.encounter, turns: 7 } };
  };

  it("reaches the goal on turn 1 with seven turns for the six requests, and offers the Curtain call with six turns left", () => {
    const { state } = applied(apply(opening(), commit));

    expect(state.phase).toMatchObject({ kind: "bowChoice", canCurtain: true, pay: 12 });
  });

  it("plays turns 2 to 6, each Wish for a Pair answered, and ends with the sixth request without playing the seventh turn", () => {
    let state = applied(apply(applied(apply(opening(), commit)).state, { type: "curtainCall" })).state;
    expect(state.encounter.turn).toBe(2);

    for (let turn = 2; turn <= 6; turn++) {
      state = { ...state, pool: aRoll({ showing: [3, 3, 1, 2, 4, 6, 1, 2] }).pool };
      state = applied(apply(state, commit)).state;
      if (turn < 6) expect(state.encounter.turn).toBe(turn + 1);
    }

    expect(state.phase).toMatchObject({ kind: "pending", choices: [{ type: "ovation" }] });
    expect(state.encounter.requests.slice(0, 5).every((request) => request.result === "fulfilled")).toBe(true);
  });

  it("offers a new D6 for the Ovation though the pool is full, and asks which die to discard", () => {
    let state = applied(apply(applied(apply(opening(), commit)).state, { type: "curtainCall" })).state;
    for (let turn = 2; turn <= 6; turn++) state = applied(apply({ ...state, pool: aRoll({ showing: [3, 3, 1, 2, 4, 6, 1, 2] }).pool }, commit)).state;

    const choosing = applied(apply(state, { type: "answer", choice: { kind: "ovation", take: "die" } })).state;
    expect(choosing.phase).toMatchObject({ kind: "pending", choices: [{ type: "fullPool" }] });

    const cleared = applied(apply(choosing, { type: "answer", choice: { kind: "fullPool", discard: 1 } })).state;
    expect(cleared.phase.kind).toBe("cleared");
    expect(cleared.pool).toHaveLength(8);
    expect(cleared.pool.some((die) => die.id === 1)).toBe(false);
  });
});

describe("V11 walkthrough 18: Skipping for Favours", () => {
  it('doubles the next Favour when "an encore of favour" is skipped for, so skipping a round of a permanent D6 adds two D6s, and Stage Door grows to ×1.5', () => {
    let state: RunState = { ...aRunAtRound(2, 77), charms: held("stageDoor") };
    if (state.phase.kind !== "roundChoice") throw new Error("Expected a round choice.");
    state = { ...state, phase: { ...state.phase, favour: "encore" } };
    state = applied(apply(state, { type: "skipRound" })).state;
    expect(state.favourDoubled).toBe(true);

    if (state.phase.kind !== "roundChoice") throw new Error("Expected a round choice.");
    state = { ...state, phase: { ...state.phase, favour: "newDie" } };
    const dice = state.pool.length;
    state = applied(apply(state, { type: "skipRound" })).state;

    expect(state.pool).toHaveLength(dice + 2);
    expect(state.tally.roundsSkipped).toBe(2);
    expect(previewLineUp({ ...anEncounter({ showing: [3, 3, 1] }), charms: state.charms, tally: state.tally }).eclat).toBe(1.5);
  });
  // Favours are tested at length in skip-a-round.test.ts.
});

describe("V11 walkthrough 19: Momentum", () => {
  it("triggers when every die scores, two pair from 3 3 6 6 using all four dice, worth 168 in V11’s model", () => {
    const state = scene([3, 3, 6, 6]);

    expect(previewLineUp(state)).toMatchObject({ name: "Two pair", score: 168 });
    expect(applied(apply(state, commit)).state.phase).toMatchObject({ kind: "pending", choices: [{ type: "momentum", canUpgrade: true }] });
  });

  it("lets the upgrade take a D6 with no dormant faces to a D8 with new faces 7 and 8", () => {
    const { state } = applied(apply(scene([3, 3, 6, 6]), commit));
    const upgraded = applied(apply(state, { type: "answer", choice: { kind: "momentum", upgrade: 1 } })).state;

    expect(upgraded.pool[0]!.faces.filter((face) => face.active).map((face) => face.value)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe("V11 walkthrough 20: Strain", () => {
  const nudge = (): Action => ({ type: "useTrick", slot: 0, targets: { trick: "nudge", die: 1, direction: "up" } });

  it("makes the first Nudge free, then 2 and 4 bouquets while Strain climbs to 3", () => {
    let state = scene([1, 2, 4, 6], { bouquets: 20 });
    const trail: number[] = [];
    for (let use = 0; use < 3; use++) {
      state = applied(apply(state, nudge())).state;
      trail.push(state.bouquets);
    }

    expect(trail).toEqual([20, 18, 14]);
    expect(state.tricks[0]?.strain).toBe(3);
  });

  it("lowers Strain by one step, to 2, when the next encounter begins", () => {
    const state = { ...aRunAtRound(2), tricks: [{ id: "nudge" as const, copies: 1, strain: 3 }, null] as RunState["tricks"] };

    expect(enteringAnEncounter(state).state.tricks[0]?.strain).toBe(2);
  });
  // Tricks are tested at length in tricks.test.ts.
});

describe("V11 walkthrough 21: Double Take", () => {
  it("counts four 6s as two Pairs too: Ensemble ×2, Twin Flame’s +8 Encore twice, scoring 2,880 as V11’s model does", () => {
    const request = aRequest("wish", [pair, pair], { bonus: { kind: "rerolls", count: 2 } });
    const state = scene([6, 6, 6, 6, 2], { charms: held("doubleTake", "twinFlame") }, { requests: crowd(request) });
    const preview = previewLineUp(state);

    expect(preview.ensemble).toBe(2);
    expect(preview.score).toBe(2880);
    expect(applied(apply(state, commit)).state.encounter.requests[0]).toMatchObject({ result: "fulfilled", via: "lineUp" });
  });
});

describe("V11 walkthrough 22: The Weight", () => {
  it("forms acts from muted dice that add no Applause under The Weight on 1 1 2 2 5 6, the best arrangement scoring 180 in V11’s model", () => {
    const round = aRunAtRound(6);
    if (round.phase.kind !== "roundChoice") throw new Error("Expected a round choice.");
    const offer = { ...round.phase.offers[0]!, rule: "weight" as const, requests: [] };
    const { state } = applied(apply({ ...round, phase: { ...round.phase, offers: [offer] } }, { type: "chooseEncounter", index: 0 }));
    const dice = { ...state, pool: aRoll({ showing: [1, 1, 2, 2, 5, 6] }).pool, encounter: { ...state.encounter, goal: 100_000, hidden: [] } };
    const preview = previewLineUp(dice);

    expect(state.encounter.mutedValues).toEqual([1, 2]);
    expect(preview.name).toBe("Two pair and High die");
    expect(preview.score).toBe(180);
  });
});

describe("a whole run through the public interface alone", () => {
  // Plays a run the simplest way: the first offer, every turn committed, each choice answered by default, a Bow at the goal, the shop skipped.
  function playRun(seed: number): { readonly finish: string; readonly actions: readonly Action[]; readonly state: RunState } {
    let state = startRun(seed).state;
    const actions: Action[] = [];
    for (let step = 0; step < 3000; step++) {
      const kind = state.phase.kind;
      if (kind === "victory" || kind === "defeat") return { finish: kind, actions, state };
      const action: Action =
        kind === "roundChoice"
          ? { type: "chooseEncounter", index: 0 }
          : kind === "encounter"
            ? commit
            : kind === "bowChoice"
              ? { type: "bow" }
              : kind === "cleared"
                ? { type: "skipShop" }
                : answerTo(state);
      actions.push(action);
      state = applied(apply(state, action)).state;
    }
    throw new Error(`The run of seed ${seed} did not end in 3000 actions.`);
  }

  it("is played from the start to a victory or a defeat, no action refused", () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) expect(["victory", "defeat"]).toContain(playRun(seed).finish);
  });

  it("repeats exactly from the same seed and the same actions", () => {
    const first = playRun(3);
    let replay = startRun(3).state;
    for (const action of first.actions) replay = applied(apply(replay, action)).state;

    expect(replay).toEqual(first.state);
  });

  it("ends a defeat with its reason, and a victory only after round 18", () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const { finish, state } = playRun(seed);
      if (finish === "victory") expect(state.round).toBe(18);
      else expect(state.phase).toMatchObject({ kind: "defeat", reason: expect.stringMatching(/goalMissed|emptyPool/) });
    }
  });
});
