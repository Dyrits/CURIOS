import { describe, expect, it } from "vitest";
import { type Action, type AlterationIdentifier, apply, type FaceTraitIdentifier, previewLineUp, type Request, type RunState } from "../../src/engine";
import { receiveSleeveItem } from "../../src/engine/sleeves";
import { applied } from "./fixture";
import { aRequest } from "./request-fixture";
import { aRollWith, faceTraitsOn, withSleeves, withTraitsOn } from "./trait-fixture";

const commit = { type: "commit" } as const;
const use = (sleeve: number, ...dice: number[]): Action => ({ type: "useAlteration", sleeve, dice });
const rejectedWith = (state: RunState, action: Action) => {
  const step = apply(state, action);
  return step.kind === "rejected" ? step.reason : "applied";
};
const faceValueOf = (state: RunState, position: number) => {
  const die = state.pool[position];
  return die?.faces[die.showing]?.value;
};

describe("an Alteration", () => {
  it.each<[AlterationIdentifier, FaceTraitIdentifier, number]>([
    ["gilder", "gilded", 2],
    ["glazier", "glass", 1],
    ["azure", "bright", 2],
    ["ember", "fervent", 2],
    ["wildcard", "wild", 1],
    ["anvil", "steel", 1],
    ["etcher", "etched", 1],
    ["awning", "sheltering", 1],
  ])("%s gives the trait %s to the showing faces of up to %i chosen dice", (alteration, trait, most) => {
    const state = withSleeves(aRollWith([1, 2, 3]), alteration, null);
    const chosen = [1, 2, 3].slice(0, most);

    const next = applied(apply(state, use(0, ...chosen))).state;

    chosen.forEach((_, position) => expect(faceTraitsOn(next, position)).toEqual([trait]));
    expect(faceTraitsOn(next, most)).toEqual([]);
  });

  it("changes the showing face only, and keeps the die’s other faces as they were", () => {
    const state = withSleeves(aRollWith([1, 2]), "gilder", null);

    const die = applied(apply(state, use(0, 1))).state.pool[0];

    expect(die?.faces.filter((face) => face.traits.length > 0)).toHaveLength(1);
  });

  it("empties its Sleeve, tells its use, and is used once", () => {
    const state = withSleeves(aRollWith([1, 2]), null, "azure");

    const next = applied(apply(state, use(1, 1)));

    expect(next.state.sleeves).toEqual([null, null]);
    expect(next.events).toEqual([{ type: "alterationUsed", sleeve: 1, alteration: "azure", dice: [1] }]);
    expect(rejectedWith(next.state, use(1, 1))).toBe("sleeveEmpty");
  });

  it("is used before committing and shapes the line-up at once", () => {
    // 1 2 3 6 has no straight; a Wild 6 counts as a 4.
    const state = withSleeves(aRollWith([1, 2, 3, 6]), "wildcard", null);
    expect(previewLineUp(state).name).toBe("High die");

    const used = applied(apply(state, use(0, 4))).state;

    expect(previewLineUp(used).acts.map((act) => act.act)).toEqual(["straightOf4"]);
  });

  it("waits in its Sleeve through a committed turn", () => {
    const state = withSleeves(aRollWith([1, 2, 3, 6]), "wildcard", null);

    const next = applied(apply(state, commit)).state;

    expect(next.sleeves).toEqual(["wildcard", null]);
  });

  it("keeps the newest two traits when the face already has two", () => {
    const state = withSleeves(withTraitsOn(aRollWith([1, 2]), 0, { face: ["bright", "fervent"] }), "gilder", null);

    expect(faceTraitsOn(applied(apply(state, use(0, 1))).state, 0)).toEqual(["fervent", "gilded"]);
  });

  it("does not repeat a trait the face already has", () => {
    const state = withSleeves(withTraitsOn(aRollWith([1, 2]), 0, { face: ["bright", "fervent"] }), "azure", null);

    expect(faceTraitsOn(applied(apply(state, use(0, 1))).state, 0)).toEqual(["bright", "fervent"]);
  });

  describe("that shifts values", () => {
    it("Emboss adds 1 to the showing faces of up to 2 dice, permanently", () => {
      const state = withSleeves(aRollWith([1, 5, 3]), "emboss", null);

      const next = applied(apply(state, use(0, 1, 2))).state;

      expect([0, 1, 2].map((position) => faceValueOf(next, position))).toEqual([2, 6, 3]);
      expect(next.pool[0]?.faces.map((face) => face.value)).toEqual([2, 2, 3, 4, 5, 6]);
    });

    it("File takes 1 off the showing faces of up to 2 dice, permanently", () => {
      const state = withSleeves(aRollWith([4, 5, 3]), "file", null);

      const next = applied(apply(state, use(0, 1, 2))).state;

      expect([0, 1, 2].map((position) => faceValueOf(next, position))).toEqual([3, 4, 3]);
    });

    it("never takes a value above 12 or below 1", () => {
      const twelve = withSleeves(aRollWith([{ value: 12, size: 12 }, 1]), "emboss", "file");
      const raised = applied(apply(twelve, use(0, 1))).state;
      const lowered = applied(apply(raised, use(1, 2))).state;

      expect(faceValueOf(raised, 0)).toBe(12);
      expect(faceValueOf(lowered, 1)).toBe(1);
    });

    it("Transfer makes the first die’s showing face copy the second die’s showing value", () => {
      const state = withSleeves(aRollWith([2, 5]), "transfer", null);

      const next = applied(apply(state, use(0, 1, 2))).state;

      expect([0, 1].map((position) => faceValueOf(next, position))).toEqual([5, 5]);
      expect(next.pool[0]?.faces.map((face) => face.value)).toEqual([1, 5, 3, 4, 5, 6]);
    });
  });

  describe("refused", () => {
    const state = withSleeves(aRollWith([1, 2, 3]), "gilder", "transfer");

    it.each<[string, Action, string]>([
      ["a Sleeve that is not there", use(5, 1), "sleeveEmpty"],
      ["no dice", use(0), "wrongDiceCount"],
      ["more dice than it takes", use(0, 1, 2, 3), "wrongDiceCount"],
      ["fewer dice than it takes", use(1, 1), "wrongDiceCount"],
      ["a die twice", use(0, 1, 1), "dieChosenTwice"],
      ["a die outside the pool", use(0, 9), "dieNotInPool"],
    ])("with %s", (_what, action, reason) => {
      expect(rejectedWith(state, action)).toBe(reason);
    });

    it("when the Sleeve holds a Claque", () => {
      expect(rejectedWith(withSleeves(state, "claque", null), use(0, 1))).toBe("notAnAlteration");
    });

    it("outside a turn of an encounter", () => {
      expect(rejectedWith({ ...state, phase: { kind: "cleared", bill: { lines: [], total: 0 } } }, use(0, 1))).toBe("outOfPhase");
      expect(rejectedWith({ ...state, phase: { kind: "pending", choices: [] } }, use(0, 1))).toBe("choicePending");
    });
  });
});

describe("the Sleeves", () => {
  it("start empty, left and right", () => {
    expect(aRollWith([1, 2]).sleeves).toEqual([null, null]);
  });

  it("take an arriving Alteration in the first empty Sleeve", () => {
    const state = withSleeves(aRollWith([1, 2]), "gilder", null);

    const next = receiveSleeveItem(state, "azure");

    expect(next.state.sleeves).toEqual(["gilder", "azure"]);
    expect(next.state.phase).toEqual(state.phase);
    expect(next.events).toEqual([{ type: "sleeveFilled", sleeve: 1, item: "azure" }]);
  });

  describe("when both are full", () => {
    const full = withSleeves(aRollWith([1, 2]), "gilder", "azure");
    const arrived = receiveSleeveItem(full, "ember").state;

    it("open a choice to replace one Alteration or let the new one go", () => {
      expect(arrived.phase).toEqual({ kind: "pending", choices: [{ type: "fullSleeves", item: "ember" }] });
      expect(arrived.sleeves).toEqual(["gilder", "azure"]);
    });

    it("let the new Alteration replace the chosen Sleeve’s", () => {
      const next = applied(apply(arrived, { type: "answer", choice: { kind: "fullSleeves", replace: 1 } }));

      expect(next.state.sleeves).toEqual(["gilder", "ember"]);
      expect(next.events.slice(0, 2)).toEqual([
        { type: "sleeveItemDiscarded", sleeve: 1, item: "azure" },
        { type: "sleeveFilled", sleeve: 1, item: "ember" },
      ]);
    });

    it("let the new Alteration go", () => {
      const next = applied(apply(arrived, { type: "answer", choice: { kind: "fullSleeves", letGo: true } }));

      expect(next.state.sleeves).toEqual(["gilder", "azure"]);
      expect(next.events[0]).toEqual({ type: "rewardDeclined" });
    });

    it("refuse an answer of another choice, or a Sleeve that does not exist", () => {
      expect(rejectedWith(arrived, { type: "answer", choice: { kind: "momentum", revive: true } })).toBe("wrongAnswer");
      expect(rejectedWith(arrived, { type: "answer", choice: { kind: "fullSleeves", replace: 2 } })).toBe("noSuchSleeve");
    });

    it("allow nothing else while the choice is open", () => {
      expect(rejectedWith(arrived, commit)).toBe("choicePending");
    });
  });
});

const withoutRequest = (encounter: RunState["encounter"]): RunState["encounter"] => ({ ...encounter, requests: [] });
const asking = (state: RunState, request: Request): RunState => ({ ...state, encounter: { ...state.encounter, requests: [request] } });

describe("a Claque", () => {
  const claque: Action = { type: "useClaque", sleeve: 0 };
  // 1 2 3 plays a High die alone: it misses a request for a Three of a kind.
  const aTurnWithARequest = (request: Request = aRequest("heckle", [{ kind: "kind", count: 3 }])): RunState =>
    withSleeves(asking(aRollWith([1, 2, 3]), request), "claque", "gilder");

  it("fulfils the turn’s request whatever the line-up, and leaves its Sleeve", () => {
    const state = aTurnWithARequest();
    expect(state.encounter.claqued).toBeUndefined();

    const next = applied(apply(state, claque));

    expect(next.state.encounter.claqued).toBe(true);
    expect(next.state.sleeves).toEqual([null, "gilder"]);
    expect(next.events).toEqual([{ type: "claqueUsed", sleeve: 0 }]);
  });

  it("leaves nothing for Fit to switch to", () => {
    const asked = withSleeves(asking(aRollWith([3, 3, 3, 1, 2, 4]), aRequest("heckle", [{ kind: "straight", length: 5 }])), "claque", null);

    const before = apply(asked, { type: "fit", toRequest: true });
    const claqued = applied(apply(asked, claque)).state;

    expect(before.kind).toBe("rejected");
    expect(apply(claqued, { type: "fit", toRequest: true }).kind).toBe("rejected");
  });

  it("is spent for its own turn only", () => {
    const asked = withSleeves(asking(aRollWith([1, 2, 3]), aRequest("wish", [{ kind: "kind", count: 3 }])), "claque", null);

    const claqued = applied(apply(asked, claque)).state;
    const nextTurn = applied(apply(claqued, commit)).state;

    expect(claqued.encounter.claqued).toBe(true);
    expect(nextTurn.encounter.turn).toBe(2);
    expect(nextTurn.encounter.claqued).toBe(false);
  });

  describe("when the turn is committed", () => {
    const claquedTurn = (request: Request) => applied(apply(applied(apply(aTurnWithARequest(request), claque)).state, commit));

    it("marks the missed request fulfilled and pays its bonus", () => {
      const request = aRequest("heckle", [{ kind: "kind", count: 3 }], { bonus: { kind: "rerolls", count: 2 } });
      const rerolls = aTurnWithARequest(request).encounter.rerollsLeft;

      const { state, events } = claquedTurn(request);

      expect(state.encounter.requests[0]?.result).toBe("fulfilled");
      expect(events).toContainEqual({ type: "requestFulfilled", turn: 1, request: "heckle", via: "claque" });
      expect(events).toContainEqual({ type: "rerollsGained", count: 2, rerollsLeft: rerolls + 2 });
      expect(state.encounter.rerollsLeft).toBe(rerolls + 2);
    });

    it("spares the penalty of a missed Heckle or Snub, and spends no Parasol", () => {
      const heckle = claquedTurn(aRequest("heckle", [{ kind: "kind", count: 3 }]));
      const snub = claquedTurn(aRequest("snub", [{ kind: "kind", count: 3 }]));
      const warded = applied(
        apply(applied(apply({ ...aTurnWithARequest(aRequest("snub", [{ kind: "kind", count: 3 }])), parasols: 1 }, claque)).state, commit),
      );

      expect(heckle.state.phase.kind).toBe("encounter");
      expect(snub.state.encounter.score).toBeGreaterThan(0);
      expect(snub.events.map((event) => event.type)).not.toContain("lineUpVoided");
      expect(warded.state.parasols).toBe(1);
    });

    it("pays a Wish’s bonus too", () => {
      const { state, events } = claquedTurn(aRequest("wish", [{ kind: "kind", count: 3 }], { bonus: { kind: "parasol" } }));

      expect(state.parasols).toBe(1);
      expect(events).toContainEqual({ type: "parasolGained", parasols: 1 });
    });
  });

  it.each<[string, (state: RunState) => RunState, Action, string]>([
    ["on a turn without a request", (state) => ({ ...state, encounter: withoutRequest(state.encounter) }), claque, "noRequest"],
    ["on a turn Mastery already covers", (state) => ({ ...state, encounter: { ...state.encounter, coveredByMastery: true } }), claque, "requestCovered"],
    ["twice in a turn", (state) => ({ ...state, sleeves: ["claque", "claque"], encounter: { ...state.encounter, claqued: true } }), claque, "claqueSpent"],
    ["from an empty Sleeve", (state) => ({ ...state, sleeves: [null, "claque"] }), claque, "sleeveEmpty"],
    ["from a Sleeve holding an Alteration", (state) => ({ ...state, sleeves: ["gilder", "claque"] }), claque, "notAClaque"],
  ])("is refused %s", (_what, change, action, reason) => {
    expect(rejectedWith(change(aTurnWithARequest()), action)).toBe(reason);
  });

  it("is refused outside a turn of an encounter", () => {
    const state = aTurnWithARequest();

    expect(rejectedWith({ ...state, phase: { kind: "pending", choices: [] } }, claque)).toBe("choicePending");
    expect(rejectedWith({ ...state, phase: { kind: "roundChoice", offers: [] } }, claque)).toBe("outOfPhase");
  });
});
