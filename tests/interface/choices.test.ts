// What the choice bands and the stage give away and offer: hidden dice, the ransom, stacked Tricks, and named items.
import { HtmlLocator } from "@effect/ui/html/testing";
import { Locator } from "@effect/ui/testing";
import { Option } from "effect";
import { expect as check, describe, test } from "vitest";

import { apply, type RunState } from "../../src/engine";
import { Message } from "../../src/interface/message";
import { type Model, modelForSeed, restoredModel } from "../../src/interface/model";
import { seenState } from "../../src/interface/playback";
import { defaultSettings } from "../../src/interface/settings";
import { anEncounter, applied } from "../engine/fixture";
import { aRequest, straight } from "../engine/request-fixture";
import { dispatch, runScene, settled } from "./support";

const showing = (state: RunState): Model => ({ ...modelForSeed(1), state });
const withHidden = (state: RunState, ...ids: number[]): RunState => ({ ...state, encounter: { ...state.encounter, hidden: ids } });

describe("dice that landed hidden", () => {
  test("are left out of what the screen previews, so a preview cannot give their value away", () => {
    const state = withHidden(anEncounter({ showing: [3, 3, 6, 1], goal: 100_000 }), 3);
    const seen = seenState(showing(state));

    check(seen?.pool.map((die) => die.id)).toEqual([1, 2, 4]);
    check(seenState(showing(anEncounter({ showing: [3, 3, 6, 1] })))?.pool).toHaveLength(4);
  });

  test("leave nothing to preview when every die is hidden", () => {
    check(seenState(showing(withHidden(anEncounter({ showing: [3, 3] }), 1, 2)))).toBeUndefined();
  });

  test("show a question mark on the die buttons and keep their value out of the labels", () => {
    const model = showing(withHidden(anEncounter({ showing: [3, 3, 6, 1], goal: 100_000 }), 3));
    const settledModel = settled(dispatch(settled(modelForSeed(6)), Message.ClickedOffer({ index: 0 })));
    const hidden = { ...settledModel, state: withHidden(settledModel.state, 2) };

    runScene(hidden, (s) => {
      s.expect(HtmlLocator.role("button", { name: /Die 2, D6, showing hidden/ })).toExist();
    });
    check(model.state.encounter.hidden).toEqual([3]);
  });

  test("are still counted when the turn is committed", () => {
    const state = withHidden(anEncounter({ showing: [3, 3, 6, 1], goal: 100_000 }), 1);
    const { state: next } = applied(apply(state, { type: "commit" }));

    check(next.encounter.score).toBeGreaterThan(0);
    check(next.encounter.hidden).toEqual([]);
  });
});

describe("a failed Heckle with Rainy Day held", () => {
  const heckled = (bouquets: number): RunState => {
    const state = {
      ...anEncounter({ showing: [3, 3, 4, 1], goal: 100_000, bouquets, requests: [aRequest("heckle", [straight])] }),
      charms: [{ id: "rainyDay", copies: 1 }],
    };
    return applied(apply(state, { type: "commit" })).state;
  };

  test("offers to pay instead of a decay, and pays it from the screen", () => {
    const model = settled(showing(heckled(9)));

    runScene(model, (s) => {
      s.expect(Locator.text("Rainy Day: pay 5 bouquets instead")).toExist();
    });
    const paid = dispatch(model, Message.PaidRansom());
    check(paid.state.bouquets).toBe(4);
    check(paid.state.phase.kind).toBe("encounter");
  });

  test("offers nothing when the ransom cannot be paid", () => {
    runScene(settled(showing(heckled(3))), (s) => {
      s.expect(Locator.text("Rainy Day: pay", { exact: false })).toBeAbsent();
    });
  });
});

describe("a stacked Trick", () => {
  const stacked = (copies: number): Model => {
    const state = anEncounter({ showing: [1, 6, 3], goal: 100_000, bouquets: 20 });
    return settled(restoredModel(1, { ...state, tricks: [{ id: "nudge", copies, strain: 0 }, null] }, [], defaultSettings(false)));
  };

  test("offers a step for each copy and moves the die that far for one step of Strain", () => {
    const picked = dispatch(dispatch(stacked(3), Message.ArmedTrick({ slot: 0 })), Message.ToggledDie({ die: 1 }));
    const used = dispatch(picked, Message.ChoseArmedDirection({ direction: "up", steps: 3 }));

    runScene(picked, (s) => {
      s.expect(HtmlLocator.role("button", { name: "Higher by 3" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Higher by 4" }))
        .toBeAbsent();
    });
    check(used.state.pool[0]?.faces[used.state.pool[0].showing]?.value).toBe(4);
    check(used.state.tricks[0]?.strain).toBe(1);
  });

  test("offers a single pair of arrows for a single copy", () => {
    const picked = dispatch(dispatch(stacked(1), Message.ArmedTrick({ slot: 0 })), Message.ToggledDie({ die: 1 }));

    runScene(picked, (s) => {
      s.expect(HtmlLocator.role("button", { name: "Higher by 1" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Higher by 2" }))
        .toBeAbsent();
    });
  });
});

describe("the choice bands", () => {
  test("name the Alterations and Claques they offer, not their ids", () => {
    const base = anEncounter({ showing: [3, 3], goal: 100_000 });
    const asked = { ...base, phase: { kind: "pending", choices: [{ type: "alteration", options: ["gilder", "claque"] }] } } as RunState;

    runScene(settled(showing(asked)), (s) => {
      s.expect(Locator.text("Gilder")).toExist().expect(Locator.text("Claque")).toExist().expect(Locator.text("gilder")).toBeAbsent();
    });
  });

  test("let a third Sleeve be replaced too", () => {
    const base = anEncounter({ showing: [3, 3], goal: 100_000 });
    const asked = {
      ...base,
      sleeves: ["gilder", "azure", "ember"],
      phase: { kind: "pending", choices: [{ type: "alteration", options: ["claque"] }] },
    } as RunState;
    const model = settled(showing(asked));
    const taken = dispatch(model, Message.ChoseAlterationReplacing({ take: "claque", sleeve: 2 }));

    check(taken.state.sleeves).toEqual(["gilder", "azure", "claque"]);
    check(Option.isNone(taken.rejection)).toBe(true);
  });

  test("name the Charm a slot choice would replace, with what it does on hover", () => {
    const base = anEncounter({ showing: [3, 3], goal: 100_000 });
    const asked = {
      ...base,
      charms: [{ id: "loadedDie", copies: 2 }],
      phase: { kind: "pending", choices: [{ type: "charmSlot", charm: "boxcars" }] },
    } as RunState;

    runScene(settled(showing(asked)), (s) => {
      s.expect(Locator.text("Replace Loaded Die ×2")).toExist().expect(Locator.text("Replacing it loses 2 copies.")).toExist();
    });
  });

  test("list a die’s faces in its tooltip", () => {
    const base = anEncounter({ showing: [3, 3], goal: 100_000 });
    const asked = { ...base, phase: { kind: "pending", choices: [{ type: "heckle" }] } } as RunState;

    runScene(settled(showing(asked)), (s) => {
      s.expect(Locator.text("Faces: 1 2 3 4 5 6.", { exact: false })).toExist();
    });
  });

  test("visually distinguishes a failed Heckle penalty overlay from a Momentum reward overlay", () => {
    const base = anEncounter({ showing: [3, 3], goal: 100_000 });
    const heckle: RunState = { ...base, phase: { kind: "pending", choices: [{ type: "heckle" }] } };
    const momentum: RunState = { ...base, phase: { kind: "pending", choices: [{ type: "momentum", canUpgrade: true, canRevive: false }] } };

    runScene(settled(showing(heckle)), (s) => {
      s.expect(HtmlLocator.role("group", { name: "A failed Heckle" })).toHaveAttribute("class", /banner-penalty/);
    });
    runScene(settled(showing(momentum)), (s) => {
      s.expect(HtmlLocator.role("group", { name: "Momentum" })).toHaveAttribute("class", /banner-reward/);
    });
  });
});
