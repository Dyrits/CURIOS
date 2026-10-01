import { describe, expect, it } from "vitest";
import { apply, previewFit, previewLineUp, type Request, type RunState } from "../../src/engine";
import { applied } from "./fixture";
import { aRoll } from "./line-up-fixture";
import { aRequest } from "./request-fixture";

const fit = { type: "fit", toRequest: true } as const;
const fitBack = { type: "fit", toRequest: false } as const;
const commit = { type: "commit" } as const;

// 1 2 3 4 4 4 plays a Straight of 4 and a Pair, (46 × 4 + 20 × 2) × 2 acts = 448, or a Three of 4s alone, 36 × 3 = 108.
const threeOfAKind: Request = aRequest("heckle", [{ kind: "kind", count: 3 }]);
const turn = (request: Request | undefined, overrides: { rolls?: readonly number[] } = {}): RunState =>
  aRoll({
    showing: [1, 2, 3, 4, 4, 4],
    goal: 100_000,
    ...(request === undefined ? {} : { requests: [request, request] }),
    ...overrides,
  });

describe("Fit", () => {
  it("is offered when the chosen line-up misses the request and another arrangement answers it", () => {
    const state = turn(threeOfAKind);

    expect(previewLineUp(state).score).toBe(448);
    const offer = previewFit(state);
    expect(offer?.toRequest).toBe(true);
    expect(offer?.lineUp.score).toBe(108);
    expect(offer?.lineUp.acts.map((act) => act.act)).toEqual(["threeOfAKind"]);
  });

  it("is not offered when the chosen line-up already fulfils the request", () => {
    const state = turn(aRequest("heckle", [{ kind: "kind", count: 2 }]));

    expect(previewFit(state)).toBeUndefined();
    expect(apply(state, fit)).toEqual({ kind: "rejected", reason: "fitUnavailable" });
  });

  it("is not offered when no arrangement answers the request", () => {
    const state = turn(aRequest("snub", [{ kind: "kind", count: 4 }]));

    expect(previewFit(state)).toBeUndefined();
    expect(apply(state, fit)).toEqual({ kind: "rejected", reason: "fitUnavailable" });
  });

  it("is not offered without a request", () => {
    expect(previewFit(turn(undefined))).toBeUndefined();
  });

  it("switches the previewed line-up to the arrangement answering the request", () => {
    const { state, events } = applied(apply(turn(threeOfAKind), fit));

    expect(previewLineUp(state).score).toBe(108);
    expect(events).toEqual([{ type: "fitChosen", toRequest: true }]);
  });

  it("offers the way back to the highest score, and restores it", () => {
    const fitted = applied(apply(turn(threeOfAKind), fit)).state;

    const offer = previewFit(fitted);
    expect(offer?.toRequest).toBe(false);
    expect(offer?.lineUp.score).toBe(448);

    const back = applied(apply(fitted, fitBack)).state;
    expect(previewLineUp(back).score).toBe(448);
    expect(previewFit(back)?.toRequest).toBe(true);
  });

  it("refuses a switch that is not on offer", () => {
    const state = turn(threeOfAKind);
    const fitted = applied(apply(state, fit)).state;

    expect(apply(state, fitBack)).toEqual({ kind: "rejected", reason: "fitUnavailable" });
    expect(apply(fitted, fit)).toEqual({ kind: "rejected", reason: "fitUnavailable" });
  });

  it("scores the fitted line-up when the turn is committed", () => {
    const fitted = applied(apply(turn(threeOfAKind), fit)).state;

    expect(applied(apply(fitted, commit)).state.encounter.score).toBe(108);
  });

  it("scores the best line-up when the turn is committed without it", () => {
    expect(applied(apply(turn(threeOfAKind), commit)).state.encounter.score).toBe(448);
  });

  it("lasts for the turn only: the next turn starts from the best score", () => {
    const state = turn(threeOfAKind, { rolls: [1, 2, 3, 4, 4, 4] });
    const fitted = applied(apply(state, fit)).state;

    const nextTurn = applied(apply(fitted, commit)).state;

    expect(nextTurn.encounter.turn).toBe(2);
    expect(previewLineUp(nextTurn).score).toBe(448);
    expect(previewFit(nextTurn)?.toRequest).toBe(true);
  });

  it("counts two Pairs as two acts, never one Four of a kind split in half", () => {
    const state = aRoll({
      showing: [5, 5, 5, 5],
      request: aRequest("heckle", [
        { kind: "kind", count: 2 },
        { kind: "kind", count: 2 },
      ]),
    });

    expect(previewFit(state)).toBeUndefined();
  });

  it("answers a request of several parts with a different act for each", () => {
    const request: Request = aRequest("wish", [{ kind: "kind", count: 2 }, { kind: "high" }]);

    // 3 3 6 2 plays a Pair and a High die, which is the whole request, so nothing needs fitting.
    expect(previewFit(aRoll({ showing: [3, 3, 6, 2], request }))).toBeUndefined();
    // 3 3 6 6 plays two Pairs, missing the High die, and no arrangement has one.
    expect(previewFit(aRoll({ showing: [3, 3, 6, 6], request }))).toBeUndefined();
  });

  it.each<[string, Request]>([
    ["exactly a Pair", aRequest("wish", [{ kind: "kind", count: 2, exactly: true }])],
    ["a Pair of 4s", aRequest("wish", [{ kind: "kind", count: 2, value: 4 }])],
    ["a Straight of 4", aRequest("wish", [{ kind: "straight", length: 4 }])],
    ["a Straight from 1", aRequest("wish", [{ kind: "straight", from: 1 }])],
  ])("reads %s from its parts, which the best line-up already meets", (_what, request) => {
    expect(previewFit(aRoll({ showing: [1, 2, 3, 4, 4, 4], request }))).toBeUndefined();
  });

  it("reads a named value, fitting to a Three of 4s but not to a Three of 5s", () => {
    const named = (value: number): Request => aRequest("heckle", [{ kind: "kind", count: 3, value }]);

    expect(previewFit(aRoll({ showing: [1, 2, 3, 4, 4, 4], request: named(4) }))?.lineUp.score).toBe(108);
    expect(previewFit(aRoll({ showing: [1, 2, 3, 4, 4, 4], request: named(5) }))).toBeUndefined();
  });
});

describe("the previews", () => {
  it("are pure queries of the state", () => {
    const state = turn(threeOfAKind);
    const before = JSON.stringify(state);
    const frozen = JSON.parse(before) as RunState;
    deepFreeze(frozen);

    const first = { lineUp: previewLineUp(frozen), fit: previewFit(frozen) };
    const second = { lineUp: previewLineUp(frozen), fit: previewFit(frozen) };

    expect(second).toEqual(first);
    expect(JSON.stringify(frozen)).toBe(before);
  });
});

function deepFreeze<T>(value: T): T {
  if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const inner of Object.values(value)) deepFreeze(inner);
  }
  return value;
}
