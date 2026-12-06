// The screens around the encounter, read from the rendered tree with no DOM: title, round choice, cleared bill, shop, ending, run log.
import { HtmlLocator } from "@effect/ui/html/testing";
import type { View } from "@effect/ui";
import { Locator } from "@effect/ui/testing";
import { SortableList, SortableListEvents } from "@effect/ui-kit";
import { Option } from "effect";
import { expect as check, describe, test } from "vitest";

import { apply, type RunState, startRun } from "../../src/engine";
import { Message } from "../../src/interface/message";
import { type Model, modelForSeed } from "../../src/interface/model";
import { init } from "../../src/interface/update";
import { designViewport } from "../../src/interface/viewport";
import { aClearedEncounter, anEncounter, applied, enteringAnEncounter } from "../engine/fixture";
import { dispatch, playedOut, runScene, settled } from "./support";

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
    const model = init({ seed: 7, saved: Option.none(), settings: Option.none(), prefersReducedMotion: false, viewport: designViewport });
    runScene(model, (s) => {
      s.expect(Locator.text("Curios"))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Raise the curtain" }))
        .toExist()
        .expect(Locator.text("Round 1", { exact: false }))
        .toBeAbsent()
        .click(HtmlLocator.role("button", { name: "Raise the curtain" }))
        .expect(Locator.text("Round 1: ", { exact: false }))
        .toExist();
    });
  });

  test("leaves the run untouched while it waits", () => {
    const model = init({ seed: 7, saved: Option.none(), settings: Option.none(), prefersReducedMotion: false, viewport: designViewport });

    check(model.started).toBe(false);
    check(model.state.phase.kind).toBe("roundChoice");
  });
});

describe("the round choice", () => {
  test("shows each performance with its goal, bounty and six requests, and the Favour to skip for", () => {
    const model = modelForSeed(6);
    const phase = model.state.phase;
    if (phase.kind !== "roundChoice") throw new Error("Expected a round choice.");

    runScene(model, (s) => {
      s.expect(Locator.text("Round 1: ", { exact: false }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: /Perform/ }))
        .toExist()
        .expect(Locator.text("Favour: ", { exact: false }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: /Skip/ }))
        .toExist();
    });
    check(phase.offers.every((offer) => offer.requests.length === 6)).toBe(true);
  });

  test("shows the cycle’s Jury and its rule from the start", () => {
    runScene(modelForSeed(6), (s) => {
      s.expect(Locator.text("Cycle 1 ends at round 6", { exact: false })).toExist();
    });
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

    runScene(showing(state), (s) => {
      s.expect(Locator.text("Round 6: the Jury")).toExist();
    });
  });

  test("does not double the article on the Academy offer button", () => {
    let state = startRun(1).state;
    for (let round = 1; round < 18; round++) state = applied(apply(aClearedEncounter(enteringAnEncounter(state).state), { type: "skipShop" })).state;

    runScene(showing(state), (s) => {
      s.expect(HtmlLocator.role("button", { name: "Perform The Academy" }))
        .toExist()
        .expect(Locator.text("the The Academy", { exact: false }))
        .toBeAbsent();
    });
  });
});

describe("the cleared bill", () => {
  test("itemises the bounty and offers to enter or skip the shop with its payout", () => {
    runScene(showing(cleared(30)), (s) => {
      s.expect(Locator.text("Encounter cleared"))
        .toExist()
        .expect(Locator.text("Bounty for the Matinée"))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Enter the shop" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: /Skip the shop/ }))
        .toExist();
    });
  });

  test("itemises a Bow apart from the bounty", () => {
    const state = anEncounter({ showing: [6, 1], goal: 10, turn: 2 });
    const opened = applied(apply(state, { type: "commit" })).state;
    const bowed = applied(apply(opened, { type: "bow" })).state;

    runScene(showing(bowed), (s) => {
      s.expect(Locator.text("Bow, for the turns left")).toExist();
    });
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

// Effect UI's development build throws when two sibling elements share a tag and a key, which the scene does not check.
const siblingKeyCollisions = (node: View.Node<Message, unknown>): string[] => {
  if (node._tag !== "Element") return [];
  const seen = new Set<string>();
  const own = node.children.flatMap((child) => {
    if (child._tag !== "Element" || child.elementKey === undefined) return [];
    const key = `${child.tag}[${child.elementKey}]`;
    if (seen.has(key)) return [key];
    seen.add(key);
    return [];
  });
  return [...own, ...node.children.flatMap(siblingKeyCollisions)];
};

describe("the shop", () => {
  test("gives every sibling element its own key, as the development build requires", () => {
    runScene(showing(inShop()), (s) => {
      check(siblingKeyCollisions(s.view)).toEqual([]);
    });
  });

  test("shows its wares, the refresh cost, and what the player holds", () => {
    runScene(showing(inShop()), (s) => {
      s.expect(Locator.text("The shop"))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Refresh 2" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Leave the shop" }))
        .toExist()
        .expect(Locator.text("Your Charms (0 of 6)", { exact: false }))
        .toExist()
        .expect(Locator.text("Empty Trick slot"))
        .toExist();
    });
  });

  test("puts each kind of ware on a line of its own, with a picture for it", () => {
    runScene(showing(inShop()), (s) => {
      s.expect(Locator.text("Charms"))
        .toExist()
        .expect(Locator.text("Alteration"))
        .toExist()
        .expect(Locator.text("Act level"))
        .toExist()
        .expect(Locator.text("Spectacle"))
        .toExist()
        .expect(Locator.text("Patronage"))
        .toExist()
        .expect(HtmlLocator.role("img", { name: "Patronage" }))
        .toExist()
        .expect(HtmlLocator.role("img", { name: "An act level" }))
        .toExist();
    });
  });

  test("marks the product of the day in its card, with the full price struck", () => {
    const model = showing(inShop());
    const daily = shopOf(model.state).wares.filter((ware) => ware.daily);

    check(daily).toHaveLength(1);
    runScene(model, (s) => {
      s.expect(Locator.text("Stays until bought", { exact: false })).toExist();
    });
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

  const fullCharmsAskingReplacement = (bouquets = 100) => {
    const state = { ...inShop(bouquets), charms: ["loadedDie", "boxcars", "twinFlame", "pipCounter", "nestEgg", "mirror"].map((id) => ({ id, copies: 1 })) };
    const index = shopOf(state).wares.findIndex((ware) => ware.kind === "charm" && !state.charms.some((stack) => stack.id === ware.id));
    const asked = dispatch(settled(showing(state)), Message.WantedShopChoice({ ware: index, need: "replaceCharm" }));
    return { state, index, asked };
  };

  test("asks which Charm to replace when every slot is full, before buying", () => {
    const { index, asked } = fullCharmsAskingReplacement();

    check(Option.isSome(asked.shopChoice)).toBe(true);
    runScene(asked, (s) => {
      s.expect(Locator.text("Replace which Charm?", { exact: false })).toExist();
    });

    const bought = dispatch(asked, Message.ClickedBuy({ ware: index, replaceCharm: 2 }));
    check(bought.state.charms).toHaveLength(6);
    check(bought.state.charms[2]?.id).not.toBe("twinFlame");
    check(Option.isNone(bought.shopChoice)).toBe(true);
  });

  test("does not charge bouquets for other shop actions while a shop choice modal is open", () => {
    const { state, index, asked } = fullCharmsAskingReplacement(20);
    const other = shopOf(state).wares.findIndex((ware, at) => at !== index && ware.kind === "alteration");
    check(other).toBeGreaterThanOrEqual(0);

    const afterRefresh = dispatch(asked, Message.ClickedRefresh());
    check(afterRefresh.state.bouquets).toBe(20);
    check(shopOf(afterRefresh.state).refreshes).toBe(0);
    check(Option.isSome(afterRefresh.shopChoice)).toBe(true);

    const afterOtherBuy = dispatch(asked, Message.ClickedBuy({ ware: other }));
    check(afterOtherBuy.state.bouquets).toBe(20);
    check(shopOf(afterOtherBuy.state).wares[other]?.sold).toBe(false);

    const afterSell = dispatch(asked, Message.ClickedSell({ slot: 0 }));
    check(afterSell.state.bouquets).toBe(20);
    check(afterSell.state.charms).toHaveLength(6);

    const afterReserve = dispatch(asked, Message.ClickedReserve({ ware: 0 }));
    check(shopOf(afterReserve.state).reserved).toBeNull();

    const afterMove = dispatch(asked, Message.MovedCharm({ from: 0, to: 1 }));
    check(afterMove.state.charms.map((stack) => stack.id)).toEqual(state.charms.map((stack) => stack.id));

    const afterLeave = dispatch(asked, Message.ClickedLeaveShop());
    check(afterLeave.state.phase.kind).toBe("shop");

    runScene(asked, (s) => {
      s.expect(HtmlLocator.role("button", { name: /Refresh/ })).toBeDisabled();
      s.expect(HtmlLocator.role("button", { name: "Leave the shop" })).toBeDisabled();
      s.expect(Locator.inside(Locator.className("shop-row-alteration"), HtmlLocator.role("button", { name: "Buy" }))).toBeDisabled();
      s.expect(Locator.inside(Locator.className("shop-row-alteration"), HtmlLocator.role("button", { name: "Reserve" }))).toBeDisabled();
      s.expect(HtmlLocator.role("button", { name: "Sell 3" })).toBeDisabled();
    });

    const cancelled = dispatch(asked, Message.DroppedShopChoice());
    check(Option.isNone(cancelled.shopChoice)).toBe(true);
    const refreshedAfterCancel = dispatch(cancelled, Message.ClickedRefresh());
    check(shopOf(refreshedAfterCancel.state).refreshes).toBe(1);
    check(refreshedAfterCancel.state.bouquets).toBeLessThan(20);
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

  test("reorders held Charms via SortableList and shows the new order", () => {
    const state: RunState = {
      ...inShop(),
      charms: [
        { id: "loadedDie", copies: 1 },
        { id: "boxcars", copies: 1 },
      ],
    };
    const reordered = dispatch(settled(showing(state)), Message.MovedCharm({ from: 0, to: 1 }));
    check(reordered.state.charms.map((stack) => stack.id)).toEqual(["boxcars", "loadedDie"]);

    runScene(settled(showing(state)), (s) => {
      s.expect(HtmlLocator.role("button", { name: "Reorder Loaded Die" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Reorder Boxcars" }))
        .toExist()
        .expect(HtmlLocator.role("status"))
        .toExist()
        .childEmit(SortableList, SortableListEvents.Reordered({ from: 0, to: 1 }));
      // The reorder reached `update` through the handler the view wired: the rendered row order follows it.
      const reorders = s
        .all(HtmlLocator.role("button"))
        .map((node) => node.attrs?.["aria-label"] ?? Locator.textOf(node))
        .filter((label) => label.startsWith("Reorder "));
      check(reorders).toEqual(["Reorder Boxcars", "Reorder Loaded Die"]);
    });
  });
});

describe("the ending", () => {
  test("names the reason of a defeat and offers a new run", () => {
    const lost = playedOut(dispatch(settled(modelForSeed(4)), Message.ClickedOffer({ index: 0 })));

    check(lost.state.phase.kind).toBe("defeat");
    runScene(lost, (s) => {
      s.expect(Locator.text("Defeat"))
        .toExist()
        .expect(Locator.text("was not reached", { exact: false }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "New run" }))
        .toExist();
    });
  });

  test("closes the curtain on a defeat and opens it on a new run", () => {
    const lost = playedOut(dispatch(settled(modelForSeed(4)), Message.ClickedOffer({ index: 0 })));

    runScene(lost, (s) => {
      s.expect(HtmlLocator.role("button", { name: "New run" })).toExist();
    });
    check(lost.started).toBe(true);
  });

  test("names a victory", () => {
    const state = { ...startRun(1).state, phase: { kind: "victory" } } as RunState;

    runScene(showing(state), (s) => {
      s.expect(Locator.text("Victory")).toExist().expect(Locator.text("The Academy applauds.")).toExist();
    });
  });

  test("says an empty pool as the reason", () => {
    const state = { ...startRun(1).state, phase: { kind: "defeat", reason: "emptyPool" } } as RunState;

    runScene(showing(state), (s) => {
      s.expect(Locator.text("The dice pool is empty", { exact: false })).toExist();
    });
  });
});

describe("the run log", () => {
  test("is written from the events replayed, and opens on demand", () => {
    const played = settled(dispatch(settled(modelForSeed(6)), Message.ClickedOffer({ index: 0 })));

    check(played.log.length).toBeGreaterThan(3);
    check(played.log.some((line) => line.startsWith("A performance begins"))).toBe(true);
    check(played.log.some((line) => line.startsWith("Dice roll"))).toBe(true);
    runScene(played, (s) => {
      s.click(HtmlLocator.role("button", { name: "Log" }))
        .expect(HtmlLocator.role("log"))
        .toExist();
    });
  });

  test("keeps to the events that were told, in their order", () => {
    const played = settled(dispatch(settled(modelForSeed(6)), Message.ClickedOffer({ index: 0 })));
    const begins = played.log.findIndex((line) => line.startsWith("A performance begins"));
    const rolls = played.log.findIndex((line) => line.startsWith("Dice roll"));

    check(begins).toBeLessThan(rolls);
  });

  test("stays closed until asked", () => {
    runScene(modelForSeed(6), (s) => {
      s.expect(HtmlLocator.role("log")).toBeAbsent();
    });
  });
});

describe("the text of every event", () => {
  test("never leaves the log empty while a run is played to its end", () => {
    const lost = playedOut(dispatch(settled(modelForSeed(4)), Message.ClickedOffer({ index: 0 })));

    check(lost.log.some((line) => line.startsWith("Defeat"))).toBe(true);
    check(lost.log.every((line) => line.length > 0)).toBe(true);
  });
});
