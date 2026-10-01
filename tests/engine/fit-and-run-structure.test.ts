import { describe, expect, it } from "vitest";
import { type Action, apply, startRun } from "../../src/engine";
import { aClearedEncounter, anEncounter, applied, enteringAnEncounter } from "./fixture";

const fit: Action = { type: "fit", toRequest: true };

describe("Fit within the run structure", () => {
  it("is refused outside an encounter, at the round choice and on the cleared screen", () => {
    const atChoice = startRun(1).state;
    const cleared = aClearedEncounter(anEncounter({ showing: [1, 2, 3, 4] }));

    expect(apply(atChoice, fit)).toEqual({ kind: "rejected", reason: "outOfPhase" });
    expect(apply(cleared, fit)).toEqual({ kind: "rejected", reason: "outOfPhase" });
  });

  it("is refused in an encounter with no request to answer", () => {
    expect(apply(anEncounter(), fit)).toEqual({ kind: "rejected", reason: "fitUnavailable" });
  });
});

describe("a new encounter", () => {
  it("starts with no streaks and no Fit chosen, whatever the previous encounter left", () => {
    const streaking = anEncounter({ showing: [1, 1, 2, 3], goal: 1, turn: 6 });
    const cleared = applied(apply(streaking, { type: "commit" })).state;
    expect(cleared.encounter.streaks).toMatchObject({ pair: 1 });

    const nextRound = applied(apply(cleared, { type: "skipShop" })).state;
    const { state } = enteringAnEncounter(nextRound);

    expect(state.encounter.streaks).toEqual({});
    expect(state.encounter.fitted).not.toBe(true);
    expect(state.encounter.requests).toHaveLength(6);
  });
});
