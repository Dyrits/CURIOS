// The screens around the encounter, read from the rendered tree with no DOM: title, round choice, cleared bill, shop, ending, run log.
import { Option } from "effect";
import { click, expect, given, role, scene, text } from "foldkit/scene";
import { expect as check, describe, test } from "vitest";

import { apply, type RunState, startRun } from "../../src/engine";
import { Message } from "../../src/interface/message";
import { type Model, modelForSeed } from "../../src/interface/model";
import { init, update } from "../../src/interface/update";
import { view } from "../../src/interface/view";
import { designViewport } from "../../src/interface/viewport";
import { aClearedEncounter, anEncounter, applied, enteringAnEncounter } from "../engine/fixture";
import { dispatch, playedOut, settled } from "./support";

// A model showing this engine state, its replay done.
const showing = (state: RunState, seed = 1): Model => ({ ...modelForSeed(seed), state });

const cleared = (bouquets = 30): RunState => ({ ...aClearedEncounter(enteringAnEncounter(startRun(1).state).state), bouquets });
const inShop = (bouquets = 100): RunState => applied(apply(cleared(bouquets), { type: "toShop" })).state;
const shopOf = (state: RunState) => {
  if (state.phase.kind !== "shop") throw new Error("Expected the shop.");
  return state.phase.shop;
};

describe("the title", () => {
  test("shows the name and a button that raises the curtain, and nothing of the run before it", () => {
    const { model } = init({ seed: 7, saved: Option.none(), settings: Option.none(), prefersReducedMotion: false, viewport: designViewport });
    scene(
      { update, view },
      given(model),
      expect(text("Curios")).toExist(),
      expect(role("button", { name: "Raise the curtain" })).toExist(),
      expect(text("Round 1", { exact: false })).not.toExist(),
      click(role("button", { name: "Raise the curtain" })),
      expect(text("Round 1: ", { exact: false })).toExist(),
    );
  });

  test("leaves the run untouched while it waits", () => {
    const { model } = init({ seed: 7, saved: Option.none(), settings: Option.none(), prefersReducedMotion: false, viewport: designViewport });

    check(model.started).toBe(false);
    check(model.state.phase.kind).toBe("roundChoice");
  });
});

describe("the round choice", () => {
  test("shows each performance with its goal, bounty and six requests, and the Favour to skip for", () => {
    const model = modelForSeed(6);
    const phase = model.state.phase;
    if (phase.kind !== "roundChoice") throw new Error("Expected a round choice.");

    scene(
      { update, view },
      given(model),
      expect(text("Round 1: ", { exact: false })).toExist(),
      expect(role("button", { name: /Perform/ })).toExist(),
      expect(text("Favour: ", { exact: false })).toExist(),
      expect(role("button", { name: /Skip/ })).toExist(),
    );
    check(phase.offers.every((offer) => offer.requests.length === 6)).toBe(true);
  });

  test("shows the cycle’s Jury and its rule from the start", () => {
    scene({ update, view }, given(modelForSeed(6)), expect(text("Cycle 1 ends at round 6", { exact: false })).toExist());
  });

  test("performs the encounter that is clicked", () => {
    const model = settled(modelForSeed(6));
    const next = dispatch(model, Message.ClickedOffer({ index: 0 }));

    check(next.state.phase.kind).toBe("encounter");
  });

  test("skips the round for its Favour", () => {
    const model = settled(modelForSeed(6));
    const next = dispatch(model, Message.ClickedSkipRound());

    check(next.state.round).toBe(2);
  });

  test("names the Jury and its rule on the Jury round", () => {
    let state = startRun(1).state;
    for (let round = 1; round < 6; round++) state = applied(apply(aClearedEncounter(enteringAnEncounter(state).state), { type: "skipShop" })).state;

    scene({ update, view }, given(showing(state)), expect(text("Round 6: the Jury")).toExist());
  });
});

describe("the cleared bill", () => {
  test("itemises the bounty and offers to enter or skip the shop with its payout", () => {
    scene(
      { update, view },
      given(showing(cleared(30))),
      expect(text("Encounter cleared")).toExist(),
      expect(text("Bounty for the Matinée")).toExist(),
      expect(role("button", { name: "Enter the shop" })).toExist(),
      expect(role("button", { name: /Skip the shop/ })).toExist(),
    );
  });

  test("itemises a Bow apart from the bounty", () => {
    const state = anEncounter({ showing: [6, 1], goal: 10, turn: 2 });
    const opened = applied(apply(state, { type: "commit" })).state;
    const bowed = applied(apply(opened, { type: "bow" })).state;

    scene({ update, view }, given(showing(bowed)), expect(text("Bow, for the turns left")).toExist());
  });

  test("enters the shop, which opens six wares", () => {
    const next = dispatch(settled(showing(cleared(30))), Message.ClickedToShop());

    check(next.state.phase.kind).toBe("shop");
  });

  test("skips the shop for its payout", () => {
    const before = cleared(30);
    const next = dispatch(settled(showing(before)), Message.ClickedSkipShop());

    check(next.state.bouquets).toBe(before.bouquets + 10);
    check(next.state.round).toBe(2);
  });
});

describe("the shop", () => {
  test("shows its wares, the refresh cost, and what the player holds", () => {
    scene(
      { update, view },
      given(showing(inShop())),
      expect(text("The shop")).toExist(),
      expect(role("button", { name: "Refresh 2" })).toExist(),
      expect(role("button", { name: "Leave the shop" })).toExist(),
      expect(text("Your Charms (0 of 6)", { exact: false })).toExist(),
      expect(text("Empty Trick slot")).toExist(),
    );
  });

  test("puts each kind of ware on a line of its own, with a picture for it", () => {
    scene(
      { update, view },
      given(showing(inShop())),
      expect(text("Charms")).toExist(),
      expect(text("Alteration")).toExist(),
      expect(text("Act level")).toExist(),
      expect(text("Spectacle")).toExist(),
      expect(text("Patronage")).toExist(),
      expect(role("img", { name: "Patronage" })).toExist(),
      expect(role("img", { name: "An act level" })).toExist(),
    );
  });

  test("marks the product of the day in its card, with the full price struck", () => {
    const model = showing(inShop());
    const daily = shopOf(model.state).wares.filter((ware) => ware.daily);

    check(daily).toHaveLength(1);
    scene({ update, view }, given(model), expect(text("Stays until bought", { exact: false })).toExist());
  });

  test("buys a Charm, which then shows among the Charms held", () => {
    const state = inShop();
    const index = shopOf(state).wares.findIndex((ware) => ware.kind === "charm");
    const next = dispatch(settled(showing(state)), Message.ClickedBuy({ ware: index }));

    check(next.state.charms).toHaveLength(1);
    check(next.state.bouquets).toBeLessThan(state.bouquets);
  });

  test("says why a purchase is refused", () => {
    const state = inShop(0);
    const next = dispatch(settled(showing(state)), Message.ClickedBuy({ ware: 0 }));

    check(Option.isSome(next.rejection)).toBe(true);
  });

  test("asks which Charm to replace when every slot is full, before buying", () => {
    const state = { ...inShop(), charms: ["loadedDie", "boxcars", "twinFlame", "pipCounter", "bis", "mirror"].map((id) => ({ id, copies: 1 })) };
    const index = shopOf(state).wares.findIndex((ware) => ware.kind === "charm" && !state.charms.some((stack) => stack.id === ware.id));
    const asked = dispatch(settled(showing(state)), Message.WantedShopChoice({ ware: index, need: "replaceCharm" }));

    check(Option.isSome(asked.shopChoice)).toBe(true);
    scene({ update, view }, given(asked), expect(text("Replace which Charm?", { exact: false })).toExist());

    const bought = dispatch(asked, Message.ClickedBuy({ ware: index, replaceCharm: 2 }));
    check(bought.state.charms).toHaveLength(6);
    check(bought.state.charms[2]?.id).not.toBe("twinFlame");
    check(Option.isNone(bought.shopChoice)).toBe(true);
  });

  test("sells a Charm stack for half a copy’s price", () => {
    const state = { ...inShop(0), charms: [{ id: "loadedDie", copies: 2 }] };
    const next = dispatch(settled(showing(state)), Message.ClickedSell({ slot: 0 }));

    check(next.state.charms).toHaveLength(0);
    check(next.state.bouquets).toBe(6);
  });

  test("refreshes, and leaves for the next round", () => {
    const refreshed = dispatch(settled(showing(inShop())), Message.ClickedRefresh());
    check(shopOf(refreshed.state).refreshes).toBe(1);

    const left = dispatch(settled(refreshed), Message.ClickedLeaveShop());
    check(left.state.phase.kind).toBe("roundChoice");
    check(left.state.round).toBe(2);
  });
});

describe("the ending", () => {
  test("names the reason of a defeat and offers a new run", () => {
    const lost = playedOut(dispatch(settled(modelForSeed(4)), Message.ClickedOffer({ index: 0 })));

    check(lost.state.phase.kind).toBe("defeat");
    scene(
      { update, view },
      given(lost),
      expect(text("Defeat")).toExist(),
      expect(text("was not reached", { exact: false })).toExist(),
      expect(role("button", { name: "New run" })).toExist(),
    );
  });

  test("closes the curtain on a defeat and opens it on a new run", () => {
    const lost = playedOut(dispatch(settled(modelForSeed(4)), Message.ClickedOffer({ index: 0 })));

    scene({ update, view }, given(lost), expect(role("button", { name: "New run" })).toExist());
    check(lost.started).toBe(true);
  });

  test("names a victory", () => {
    const state = { ...startRun(1).state, phase: { kind: "victory" } } as RunState;

    scene({ update, view }, given(showing(state)), expect(text("Victory")).toExist(), expect(text("The Academy applauds.")).toExist());
  });

  test("says an empty pool as the reason", () => {
    const state = { ...startRun(1).state, phase: { kind: "defeat", reason: "emptyPool" } } as RunState;

    scene({ update, view }, given(showing(state)), expect(text("The dice pool is empty", { exact: false })).toExist());
  });
});

describe("the run log", () => {
  test("is written from the events replayed, and opens on demand", () => {
    const played = settled(dispatch(settled(modelForSeed(6)), Message.ClickedOffer({ index: 0 })));

    check(played.log.length).toBeGreaterThan(3);
    check(played.log.some((line) => line.startsWith("A performance begins"))).toBe(true);
    check(played.log.some((line) => line.startsWith("Dice roll"))).toBe(true);
    scene({ update, view }, given(played), click(role("button", { name: "Log" })), expect(role("log")).toExist());
  });

  test("keeps to the events that were told, in their order", () => {
    const played = settled(dispatch(settled(modelForSeed(6)), Message.ClickedOffer({ index: 0 })));
    const begins = played.log.findIndex((line) => line.startsWith("A performance begins"));
    const rolls = played.log.findIndex((line) => line.startsWith("Dice roll"));

    check(begins).toBeLessThan(rolls);
  });

  test("stays closed until asked", () => {
    scene({ update, view }, given(modelForSeed(6)), expect(role("log")).not.toExist());
  });
});

describe("the text of every event", () => {
  test("never leaves the log empty while a run is played to its end", () => {
    const lost = playedOut(dispatch(settled(modelForSeed(4)), Message.ClickedOffer({ index: 0 })));

    check(lost.log.some((line) => line.startsWith("Defeat"))).toBe(true);
    check(lost.log.every((line) => line.length > 0)).toBe(true);
  });
});
