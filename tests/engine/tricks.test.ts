// Tricks and Strain: the four Tricks, what a use costs, and gaining a Trick.
import { describe, expect, it } from "vitest";
import { type Action, apply, type Request, type RunState, startRun, type TrickIdentifier, type TrickStack, trickCost } from "../../src/engine";
import { size } from "../../src/engine/dice";
import { gainTrick } from "../../src/engine/tricks";
import { anEncounter, applied, enteringAnEncounter, showingValues } from "./fixture";
import { aRoll } from "./line-up-fixture";
import { aRequest, pair } from "./request-fixture";

const commit: Action = { type: "commit" };
const typesOf = (events: readonly { readonly type: string }[]) => events.map((event) => event.type);

const stack = (id: TrickIdentifier, copies = 1, strain = 0): TrickStack => ({ id, copies, strain });
const holding = (state: RunState, first: TrickStack | null, second: TrickStack | null = null): RunState => ({ ...state, tricks: [first, second] });
const nudgeUp = (die: number, steps?: number): Action => ({
  type: "useTrick",
  slot: 0,
  targets: { trick: "nudge", die, direction: "up", ...(steps === undefined ? {} : { steps }) },
});
const nudgeDown = (die: number): Action => ({ type: "useTrick", slot: 0, targets: { trick: "nudge", die, direction: "down" } });

// A pool of D6s showing these values, holding these Tricks, with plenty of bouquets and no goal in reach.
const turn = (showing: readonly number[], first: TrickStack | null, second: TrickStack | null = null, bouquets = 40): RunState =>
  holding(anEncounter({ showing, goal: 100_000, bouquets }), first, second);

describe("the Tricks a run holds", () => {
  it("has two slots, one holding Nudge at Strain 0 at the start", () => {
    expect(startRun(1).state.tricks).toEqual([stack("nudge"), null]);
  });

  it("stacks a copy of a held Trick in its slot", () => {
    const { state, events } = gainTrick(turn([1], stack("nudge")), "nudge");

    expect(state.tricks).toEqual([stack("nudge", 2), null]);
    expect(events).toEqual([{ type: "trickGained", trick: "nudge", slot: 0, copies: 2 }]);
  });

  it("takes a new Trick into the empty slot", () => {
    const { state } = gainTrick(turn([1], stack("nudge")), "echo");

    expect(state.tricks).toEqual([stack("nudge"), stack("echo")]);
  });

  it("stacks a copy of a held Trick even with both slots full", () => {
    const { state } = gainTrick(turn([1], stack("nudge"), stack("echo")), "echo");

    expect(state.tricks).toEqual([stack("nudge"), stack("echo", 2)]);
  });

  it("asks which stack to replace when a new Trick arrives with both slots full", () => {
    const { state } = gainTrick(turn([1], stack("nudge", 2, 1), stack("echo")), "whistle");

    expect(state.phase).toMatchObject({ kind: "pending", choices: [{ type: "trickSlot", trick: "whistle" }] });
  });

  it("replaces the chosen stack with the new Trick at Strain 0, copies gone", () => {
    const pending = gainTrick(turn([1], stack("nudge", 2, 1), stack("echo")), "whistle").state;
    const { state, events } = applied(apply(pending, { type: "answer", choice: { kind: "trickSlot", replace: 0 } }));

    expect(state.tricks).toEqual([stack("whistle"), stack("echo")]);
    expect(events).toContainEqual({ type: "trickReplaced", slot: 0, trick: "whistle", discarded: "nudge", discardedCopies: 2 });
  });

  it("lets the new Trick go when the player declines", () => {
    const pending = gainTrick(turn([1], stack("nudge"), stack("echo")), "whistle").state;
    const { state } = applied(apply(pending, { type: "answer", choice: { kind: "trickSlot", decline: true } }));

    expect(state.tricks).toEqual([stack("nudge"), stack("echo")]);
  });

  it("answers only with its own kind of answer", () => {
    const pending = gainTrick(turn([1], stack("nudge"), stack("echo")), "whistle").state;

    expect(apply(pending, { type: "answer", choice: { kind: "fullPool", decline: true } })).toEqual({ kind: "rejected", reason: "wrongAnswer" });
  });
});

describe("Strain", () => {
  it("costs nothing at Strain 0 and 2 to the Strain bouquets otherwise", () => {
    expect([0, 1, 2, 3, 4].map((strain) => trickCost(stack("nudge", 1, strain)))).toEqual([0, 2, 4, 8, 16]);
  });

  it("rises by one for each use, whatever the copies", () => {
    const state = turn([2, 3, 4], stack("nudge", 3));
    const first = applied(apply(state, nudgeUp(1, 3))).state;

    expect(first.tricks[0]?.strain).toBe(1);
  });

  it("makes the first use free, then 2, then 4 bouquets", () => {
    let state = turn([2, 3], stack("nudge"));
    const bouquets = [state.bouquets];
    for (let use = 0; use < 3; use++) {
      state = applied(apply(state, nudgeUp(1))).state;
      bouquets.push(state.bouquets);
    }

    expect(bouquets).toEqual([40, 40, 38, 34]);
    expect(state.tricks[0]?.strain).toBe(3);
  });

  it("tells the use with its cost and the Strain it reaches", () => {
    const state = holding(turn([2], stack("nudge"), null, 40), stack("nudge", 1, 2));
    const { events } = applied(apply(state, nudgeUp(1)));

    expect(events[0]).toEqual({ type: "trickUsed", slot: 0, trick: "nudge", cost: 4, strain: 3 });
  });

  it("rejects a use without enough bouquets, and changes nothing", () => {
    const state = turn([2], stack("nudge", 1, 3), null, 7);

    expect(apply(state, nudgeUp(1))).toEqual({ kind: "rejected", reason: "trickNeedsBouquets" });
    expect(apply({ ...state, bouquets: 8 }, nudgeUp(1)).kind).toBe("applied");
  });

  it("lowers by one for each new encounter, never below 0", () => {
    const round = { ...startRun(1).state, tricks: [stack("nudge", 1, 2), stack("echo", 1, 0)] } as RunState;
    const state = enteringAnEncounter(round).state;

    expect(state.tricks).toEqual([stack("nudge", 1, 1), stack("echo")]);
  });

  it("is eased by a request bonus for its named Trick only", () => {
    const request = aRequest("heckle", [pair], { bonus: { kind: "strain", trick: "echo" } });
    const state = { ...aRoll({ showing: [3, 3, 1], goal: 100_000, requests: [request] }), tricks: [stack("nudge", 1, 2), stack("echo", 1, 2)] } as RunState;

    const { tricks } = applied(apply(state, commit)).state;

    expect(tricks).toEqual([stack("nudge", 1, 2), stack("echo", 1, 1)]);
  });

  it("is not eased by a bonus for a Trick that is not held, or already at 0", () => {
    const request = aRequest("heckle", [pair], { bonus: { kind: "strain", trick: "whistle" } });
    const state = { ...aRoll({ showing: [3, 3, 1], goal: 100_000, requests: [request] }), tricks: [stack("nudge", 1, 2), null] } as RunState;

    expect(applied(apply(state, commit)).state.tricks).toEqual([stack("nudge", 1, 2), null]);
  });
});

describe("using a Trick", () => {
  it("is rejected for an empty slot, a slot that does not exist, or targets of another Trick", () => {
    const state = turn([2, 3], stack("nudge"));

    expect(apply(state, { type: "useTrick", slot: 1, targets: { trick: "nudge", die: 1, direction: "up" } })).toEqual({
      kind: "rejected",
      reason: "noSuchTrick",
    });
    expect(apply(state, { type: "useTrick", slot: 5, targets: { trick: "nudge", die: 1, direction: "up" } })).toEqual({
      kind: "rejected",
      reason: "noSuchTrick",
    });
    expect(apply(state, { type: "useTrick", slot: 0, targets: { trick: "whistle", direction: "up" } })).toEqual({ kind: "rejected", reason: "wrongTargets" });
  });

  it("is legal only during an encounter turn", () => {
    const asked = { ...turn([2, 3], stack("nudge")), phase: { kind: "pending", choices: [{ type: "heckle" }] } } as RunState;

    expect(apply(asked, nudgeUp(1))).toEqual({ kind: "rejected", reason: "choicePending" });
  });
});

describe("Nudge", () => {
  it("moves a die to its next higher active face", () => {
    const { state, events } = applied(apply(turn([2, 3], stack("nudge")), nudgeUp(1)));

    expect(showingValues(state)).toEqual([3, 3]);
    expect(events).toContainEqual({ type: "dieShowsValue", die: 1, from: 2, to: 3, cause: "nudge" });
  });

  it("moves a die to its next lower active face", () => {
    expect(showingValues(applied(apply(turn([4, 3], stack("nudge")), nudgeDown(1))).state)).toEqual([3, 3]);
  });

  it("takes one more step for each copy, up to the copies held", () => {
    expect(showingValues(applied(apply(turn([1, 6], stack("nudge", 3)), nudgeUp(1, 3))).state)).toEqual([4, 6]);
    expect(showingValues(applied(apply(turn([1, 6], stack("nudge", 2)), nudgeUp(1, 3))).state)).toEqual([3, 6]);
    expect(showingValues(applied(apply(turn([1, 6], stack("nudge", 3)), nudgeUp(1))).state)).toEqual([2, 6]);
  });

  it("stops at the last active face, and is rejected when there is none that way", () => {
    expect(showingValues(applied(apply(turn([5, 6], stack("nudge", 3)), nudgeUp(1, 3))).state)).toEqual([6, 6]);
    expect(apply(turn([6, 1], stack("nudge")), nudgeUp(1))).toEqual({ kind: "rejected", reason: "noFaceThatWay" });
    expect(apply(turn([1, 1], stack("nudge")), nudgeDown(1))).toEqual({ kind: "rejected", reason: "noFaceThatWay" });
  });

  it("passes over faces a downgrade hid", () => {
    const state = turn([1, 2], stack("nudge"));
    const decayed = {
      ...state,
      pool: state.pool.map((die) => (die.id === 1 ? { ...die, faces: die.faces.map((face) => (face.value > 4 ? { ...face, active: false } : face)) } : die)),
    };

    expect(size(decayed.pool[0]!)).toBe(4);
    expect(apply(decayed, { ...nudgeUp(1, 1) }).kind).toBe("applied");
    const top = { ...decayed, pool: decayed.pool.map((die) => (die.id === 1 ? { ...die, showing: 3 } : die)) };
    expect(apply(top, nudgeUp(1))).toEqual({ kind: "rejected", reason: "noFaceThatWay" });
  });

  it("is rejected for a die outside the pool", () => {
    expect(apply(turn([2], stack("nudge")), nudgeUp(99))).toEqual({ kind: "rejected", reason: "dieNotInPool" });
  });

  it("shows the die again when Stage fright had hidden it", () => {
    const state = turn([2, 3], stack("nudge"));
    const hidden = { ...state, encounter: { ...state.encounter, hidden: [1] } };

    expect(applied(apply(hidden, nudgeUp(1))).state.encounter.hidden).toEqual([]);
  });

  it("changes what the line-up scores", () => {
    // 2 3 3 is a Pair; nudging the 2 up makes a Three of a kind.
    const state = turn([2, 3, 3], stack("nudge"));
    const { state: nudged } = applied(apply(state, nudgeUp(1)));
    const { events } = applied(apply(nudged, commit));

    expect(events.find((event) => event.type === "actScored")).toMatchObject({ act: "threeOfAKind" });
  });
});

describe("Echo", () => {
  const echo = (source: number, ...targets: number[]): Action => ({ type: "useTrick", slot: 0, targets: { trick: "echo", source, targets } });

  it("copies a source die’s showing value onto a target die", () => {
    const { state, events } = applied(apply(turn([5, 2, 3], stack("echo")), echo(1, 2)));

    expect(showingValues(state)).toEqual([5, 5, 3]);
    expect(events).toContainEqual({ type: "dieShowsValue", die: 2, from: 2, to: 5, cause: "echo" });
  });

  it("takes one more target for each copy, and ignores those beyond its copies", () => {
    expect(showingValues(applied(apply(turn([5, 2, 3], stack("echo", 2)), echo(1, 2, 3))).state)).toEqual([5, 5, 5]);
    expect(showingValues(applied(apply(turn([5, 2, 3], stack("echo", 1)), echo(1, 2, 3))).state)).toEqual([5, 5, 3]);
  });

  it("lasts until the encounter ends, whatever a reroll shows", () => {
    const state = turn([5, 2, 3], stack("echo"));
    const echoed = applied(apply(state, echo(1, 2))).state;

    const rolled = { ...echoed, generator: state.generator };
    const scored = previewLineUpValues(rolled);
    expect(scored).toEqual([5, 5, 3]);
  });

  it("is rejected without a different source and target", () => {
    const state = turn([5, 2], stack("echo"));

    expect(apply(state, echo(1, 1))).toEqual({ kind: "rejected", reason: "wrongTargets" });
    expect(apply(state, echo(1))).toEqual({ kind: "rejected", reason: "wrongTargets" });
    expect(apply(state, echo(9, 2))).toEqual({ kind: "rejected", reason: "wrongTargets" });
    expect(apply(state, echo(1, 9))).toEqual({ kind: "rejected", reason: "wrongTargets" });
  });

  it("gives the lent value back when the encounter is cleared", () => {
    const state = holding(anEncounter({ showing: [5, 2, 3, 1], goal: 1, turn: 6 }), stack("echo"));
    const echoed = applied(apply(state, echo(1, 2))).state;
    const cleared = applied(apply(echoed, commit)).state;

    const faces = cleared.pool.flatMap((die) => die.faces);
    expect(faces.some((face) => face.borrowed !== undefined)).toBe(false);
  });
});

describe("Exchange", () => {
  const exchange = (...swaps: [number, number][]): Action => ({ type: "useTrick", slot: 0, targets: { trick: "exchange", swaps } });

  it("swaps two dice’s showing values", () => {
    const { state, events } = applied(apply(turn([5, 2, 3], stack("exchange")), exchange([1, 2])));

    expect(showingValues(state)).toEqual([2, 5, 3]);
    expect(events).toContainEqual({ type: "dieShowsValue", die: 1, from: 5, to: 2, cause: "exchange" });
    expect(events).toContainEqual({ type: "dieShowsValue", die: 2, from: 2, to: 5, cause: "exchange" });
  });

  it("takes one more swap for each copy", () => {
    expect(showingValues(applied(apply(turn([5, 2, 3, 6], stack("exchange", 2)), exchange([1, 2], [3, 4]))).state)).toEqual([2, 5, 6, 3]);
    expect(showingValues(applied(apply(turn([5, 2, 3, 6], stack("exchange", 1)), exchange([1, 2], [3, 4]))).state)).toEqual([2, 5, 3, 6]);
  });

  it("is rejected for a swap of a die with itself, of a die outside the pool, or of nothing", () => {
    const state = turn([5, 2], stack("exchange"));

    expect(apply(state, exchange([1, 1]))).toEqual({ kind: "rejected", reason: "wrongTargets" });
    expect(apply(state, exchange([1, 9]))).toEqual({ kind: "rejected", reason: "wrongTargets" });
    expect(apply(state, exchange())).toEqual({ kind: "rejected", reason: "wrongTargets" });
  });
});

describe("Whistle", () => {
  const whistle = (direction: "up" | "down", steps?: number): Action => ({
    type: "useTrick",
    slot: 0,
    targets: { trick: "whistle", direction, ...(steps === undefined ? {} : { steps }) },
  });
  const named = (request: Request, copies = 1): RunState => ({
    ...aRoll({ showing: [1, 2], goal: 100_000, requests: [request] }),
    tricks: [stack("whistle", copies), null],
    bouquets: 40,
  });
  const requestOf = (state: RunState): Request | undefined => state.encounter.requests[0];

  it("shifts the value a request names one up", () => {
    const { state, events } = applied(apply(named(aRequest("snub", [{ kind: "kind", count: 2, value: 4 }])), whistle("up")));

    expect(requestOf(state)?.need).toEqual({ kind: "parts", parts: [{ kind: "kind", count: 2, value: 5 }] });
    expect(events).toContainEqual({ type: "requestWhistled", turn: 1, by: 1 });
  });

  it("shifts it one down, and shifts every part that names a value", () => {
    const request = aRequest("snub", [
      { kind: "kind", count: 2, value: 4 },
      { kind: "high", value: 6 },
      { kind: "straight", from: 3 },
    ]);
    const { state } = applied(apply(named(request), whistle("down")));

    expect(requestOf(state)?.need).toEqual({
      kind: "parts",
      parts: [
        { kind: "kind", count: 2, value: 3 },
        { kind: "high", value: 5 },
        { kind: "straight", from: 2 },
      ],
    });
  });

  it("leaves alone a part that names no value", () => {
    const request = aRequest("snub", [{ kind: "kind", count: 2, value: 4 }, { kind: "straight" }]);
    const { state } = applied(apply(named(request), whistle("up")));

    expect(requestOf(state)?.need).toEqual({ kind: "parts", parts: [{ kind: "kind", count: 2, value: 5 }, { kind: "straight" }] });
  });

  it("takes one more step for each copy", () => {
    const request = aRequest("snub", [{ kind: "kind", count: 2, value: 4 }]);

    expect(requestOf(applied(apply(named(request, 3), whistle("up", 3))).state)?.need).toEqual({
      kind: "parts",
      parts: [{ kind: "kind", count: 2, value: 7 }],
    });
    expect(requestOf(applied(apply(named(request, 1), whistle("up", 3))).state)?.need).toEqual({
      kind: "parts",
      parts: [{ kind: "kind", count: 2, value: 5 }],
    });
  });

  it("does not wrap past 1 or 12", () => {
    expect(requestOf(applied(apply(named(aRequest("snub", [{ kind: "kind", count: 2, value: 1 }])), whistle("down"))).state)?.need).toEqual({
      kind: "parts",
      parts: [{ kind: "kind", count: 2, value: 1 }],
    });
    expect(requestOf(applied(apply(named(aRequest("snub", [{ kind: "kind", count: 2, value: 12 }])), whistle("up"))).state)?.need).toEqual({
      kind: "parts",
      parts: [{ kind: "kind", count: 2, value: 12 }],
    });
  });

  it("is rejected for a request that names no values, or when the crowd asks nothing", () => {
    expect(apply(named(aRequest("snub", [pair])), whistle("up"))).toEqual({ kind: "rejected", reason: "requestNamesNoValues" });
    expect(apply(named(aRequest("snub", { kind: "acts", count: 2 })), whistle("up"))).toEqual({ kind: "rejected", reason: "requestNamesNoValues" });
    expect(apply({ ...named(aRequest("snub", [pair])), encounter: { ...named(aRequest("snub", [pair])).encounter, requests: [] } }, whistle("up"))).toEqual({
      kind: "rejected",
      reason: "requestNamesNoValues",
    });
  });

  it("is the only Trick that edits a request", () => {
    const request = aRequest("snub", [{ kind: "kind", count: 2, value: 4 }]);
    const state = { ...named(request), tricks: [stack("nudge"), null] } as RunState;

    expect(requestOf(applied(apply(state, nudgeUp(1))).state)).toEqual(request);
  });

  it("leaves the request’s depth and printed Mastery as printed", () => {
    const request = aRequest("snub", [{ kind: "kind", count: 2, value: 4 }]);
    const shifted = requestOf(applied(apply(named(request), whistle("up"))).state);

    expect(shifted).toMatchObject({ depth: request.depth, mastery: request.mastery });
  });

  it("can make the request the roll fulfils", () => {
    // A Pair of 4s is asked; the dice hold a Pair of 5s. One shift up answers it.
    const request = aRequest("snub", [{ kind: "kind", count: 2, value: 4 }]);
    const state = { ...aRoll({ showing: [5, 5, 1], goal: 100_000, requests: [request] }), tricks: [stack("whistle"), null] as const, bouquets: 40 } as RunState;
    const whistled = applied(apply(state, whistle("up"))).state;
    const { events } = applied(apply(whistled, commit));

    expect(events).toContainEqual({ type: "requestFulfilled", turn: 1, request: "snub", via: "lineUp" });
  });
});

describe("what a Trick marks", () => {
  it("records each die a Trick targeted, for the encounter and for the turn", () => {
    const state = turn([5, 2, 3], stack("echo"));
    const used = applied(apply(state, { type: "useTrick", slot: 0, targets: { trick: "echo", source: 1, targets: [2] } })).state;

    expect(used.encounter.trickTargets).toEqual({ 2: 1 });
    expect(used.encounter.tricked).toEqual([2]);
  });

  it("counts a die once more for each use that targets it", () => {
    let state = turn([2, 3], stack("nudge"));
    for (let use = 0; use < 2; use++) state = applied(apply(state, nudgeUp(1))).state;

    expect(state.encounter.trickTargets).toEqual({ 1: 2 });
    expect(state.encounter.tricked).toEqual([1]);
  });

  it("forgets the dice tricked when the next turn starts, and keeps the encounter’s count", () => {
    const state = turn([2, 3, 4, 1], stack("nudge"));
    const used = applied(apply(state, nudgeUp(1))).state;
    const next = applied(apply(used, commit)).state;

    expect(next.encounter.turn).toBe(2);
    expect(next.encounter.tricked).toEqual([]);
    expect(next.encounter.trickTargets).toEqual({ 1: 1 });
  });

  it("tempers a Tempered die: its Trick uses add Applause", () => {
    const state = turn([3, 3, 1], stack("nudge"));
    const tempered = { ...state, pool: state.pool.map((die) => (die.id === 1 ? { ...die, traits: ["tempered" as const] } : die)) };
    const { events } = applied(
      apply(applied(apply(tempered, { type: "useTrick", slot: 0, targets: { trick: "nudge", die: 1, direction: "up" } })).state, commit),
    );

    expect(typesOf(events)).toContain("traitTriggered");
  });
});

describe("the Charms that shape Tricks", () => {
  const withCharm = (state: RunState, id: string, copies = 1): RunState => ({ ...state, charms: [{ id, copies }] });

  it("Sleight keeps Strain where it was for the first use of the encounter", () => {
    let state = withCharm(turn([2, 3], stack("nudge")), "sleight");
    state = applied(apply(state, nudgeUp(1))).state;
    expect(state.tricks[0]?.strain).toBe(0);

    state = applied(apply(state, nudgeUp(1))).state;
    expect(state.tricks[0]?.strain).toBe(1);
  });

  it("Sleight spares one use for each copy", () => {
    let state = withCharm(turn([2, 3], stack("nudge")), "sleight", 2);
    state = applied(apply(applied(apply(state, nudgeUp(1))).state, nudgeUp(1))).state;
    expect(state.tricks[0]?.strain).toBe(0);

    state = applied(apply(state, nudgeUp(1))).state;
    expect(state.tricks[0]?.strain).toBe(1);
  });

  it("Sleight still charges the use it spares", () => {
    const state = withCharm(holding(turn([2, 3], stack("nudge", 1, 2)), stack("nudge", 1, 2)), "sleight");
    const used = applied(apply(state, nudgeUp(1))).state;

    expect(used.bouquets).toBe(state.bouquets - 4);
    expect(used.tricks[0]?.strain).toBe(2);
  });

  it("Improvisation doubles the face × power of a die a Trick targeted this turn", () => {
    // A Pair of 3s: 12 + 3 + 3 = 18 Applause. Nudging a 2 up to 3 makes it a targeted die.
    const state = withCharm(turn([2, 3, 1], stack("nudge")), "improvisation");
    const plain = turn([2, 3, 1], stack("nudge"));
    const score = (base: RunState) => {
      const used = applied(apply(base, nudgeUp(1))).state;
      return applied(apply(used, commit)).events.find((event) => event.type === "turnScored");
    };

    expect(score(state)).toMatchObject({ score: 2 * (12 + 3 * 1 + 3 * 1 + 3 * 1) });
    expect(score(plain)).toMatchObject({ score: 2 * (12 + 3 * 1 + 3 * 1) });
  });
});

// The values the pool's dice count as now.
function previewLineUpValues(state: RunState): number[] {
  return state.pool.map((die) => die.faces[die.showing]?.borrowed ?? die.faces[die.showing]?.value ?? 0);
}
