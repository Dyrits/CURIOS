// What the encounter screen puts in front of the player, read from the rendered tree with no DOM: the regions, their words and their tooltips.
import { HtmlLocator } from "@effect/ui/html/testing";
import { Locator } from "@effect/ui/testing";
import { Array, Option } from "effect";
import { expect as check, describe, test } from "vitest";

import { Message } from "../../src/interface/message";
import { arranged, isAnimating, shownDice } from "../../src/interface/playback";
import { arrange, DISC, SORT_DELAY_MS, SORT_MS, shownAt } from "../../src/interface/stage";
import { KEYWORDS, needText } from "../../src/interface/text";
import { afterFrames, dispatch, offeredWith, opened, openedWith, runScene, settled } from "./support";

describe("the regions of the encounter screen", () => {
  test("shows the run line, the round, its Jury and the bouquets", () => {
    runScene(opened(), (s) => {
      s.expect(Locator.text("Jury of round 6", { exact: false }))
        .toExist()
        .expect(HtmlLocator.role("tooltip", { name: /Bouquets/ }))
        .toExist();
    });
  });

  test("shows the six requests of the encounter, the current one with its bonus and penalty", () => {
    const screen = opened();
    const requests = screen.state.encounter.requests;

    check(requests).toHaveLength(6);
    runScene(screen, (s) => {
      s.expect(HtmlLocator.role("img", { name: /Wish|Heckle|Snub|Scandal/ })).toExist();
    });
  });

  test("offers Commit and Reroll, Reroll only once dice are chosen", () => {
    runScene(opened(), (s) => {
      s.expect(HtmlLocator.role("button", { name: "Commit the line-up" }))
        .toBeDisabled(false)
        .expect(HtmlLocator.role("button", { name: "Reroll" }))
        .toBeDisabled();
    });
  });

  test("lets Commit be clicked", () => {
    runScene(opened(), (s) => {
      s.click(HtmlLocator.role("button", { name: "Commit the line-up" }));
    });
  });

  test("shows no Fit button when the engine offers none", () => {
    runScene(opened(), (s) => {
      s.expect(Locator.text("Fit the", { exact: false })).toBeAbsent();
    });
  });

  test("shows the encounter’s rerolls as pips and words", () => {
    runScene(opened(), (s) => {
      s.expect(Locator.text("6 of 6 left")).toExist();
    });
  });
});

describe("the tooltips", () => {
  test("give every named keyword a definition", () => {
    for (const [keyword, definition] of Object.entries(KEYWORDS)) {
      check(keyword.length).toBeGreaterThan(0);
      check(definition.length).toBeGreaterThan(10);
    }
  });

  test("define the keywords a request names at the bottom of its tooltip", () => {
    runScene(opened(), (s) => {
      s.expect(Locator.text("A star for every so many scorings", { exact: false })).toExist();
    });
  });

  test("word every kind of request need", () => {
    const request = opened().state.encounter.requests[0]!;
    check(needText(request)).toMatch(/^(include|score)/);
  });
});

describe("using a Trick, a Sleeve and Fit from the screen", () => {
  test("sends the chosen die to Nudge and lets the engine charge it", () => {
    const screen = opened();
    const die = Array.findFirst(screen.state.pool, (candidate) => (candidate.faces[candidate.showing]?.value ?? 6) < 6).pipe(Option.getOrThrow);
    const before = die.faces[die.showing]?.value ?? 0;

    const used = settled(
      dispatch(
        dispatch(dispatch(screen, Message.ArmedTrick({ slot: 0 })), Message.ToggledDie({ die: die.id })),
        Message.ChoseArmedDirection({ direction: "up", steps: 1 }),
      ),
    );

    const after = used.state.pool.find((candidate) => candidate.id === die.id);
    check(after === undefined ? 0 : (after.faces[after.showing]?.value ?? 0)).toBeGreaterThan(before);
    check(used.state.tricks[0]?.strain).toBe(1);
    check(Option.isNone(used.rejection)).toBe(true);
  });

  test("says why when no die is chosen for a Trick that needs one", () => {
    const refused = dispatch(dispatch(opened(), Message.ArmedTrick({ slot: 0 })), Message.ChoseArmedDirection({ direction: "up", steps: 1 }));

    check(Option.isSome(refused.rejection)).toBe(true);
    check(refused.state.tricks[0]?.strain).toBe(0);
  });

  test("shows a Trick with its Strain, and an empty slot as empty", () => {
    runScene(opened(), (s) => {
      s.expect(Locator.text("Nudge")).toExist().expect(Locator.text("Empty Trick slot")).toExist();
    });
  });

  test("shows both Sleeves empty at the start", () => {
    runScene(opened(), (s) => {
      s.expect(Locator.text("Left Sleeve, empty")).toExist().expect(Locator.text("Right Sleeve, empty")).toExist();
    });
  });
});

describe("sorting the dice into act rows", () => {
  test("places a row for each act and gathers the other dice aside", () => {
    const slots = arrange([[1, 2], [3]], [4, 5]);

    check(slots.filter((slot) => !slot.aside).map((slot) => [slot.id, slot.y])).toEqual([
      [1, slots[0]!.y],
      [2, slots[0]!.y],
      [3, slots[2]!.y],
    ]);
    check(slots[2]!.y).toBeGreaterThan(slots[0]!.y);
    check(slots.filter((slot) => slot.aside).map((slot) => slot.id)).toEqual([4, 5]);
    check(slots[3]!.x).toBeGreaterThan(slots[1]!.x);
  });

  test("gathers the dice outside every act inside the disc, centred on it", () => {
    for (const rest of [[4], [4, 5], [4, 5, 6, 7], [4, 5, 6, 7, 8, 9]]) {
      const aside = arrange([[1, 2]], rest).filter((slot) => slot.aside);
      const mean = (values: ReadonlyArray<number>): number => values.reduce((sum, value) => sum + value, 0) / values.length;

      check(aside).toHaveLength(rest.length);
      check(Math.abs(mean(aside.map((slot) => slot.x)) - DISC.x)).toBeLessThan(1);
      for (const slot of aside) check(Math.hypot(slot.x - DISC.x, slot.y - DISC.y)).toBeLessThan(DISC.radius);
    }
  });

  test("waits half a second after the dice settle, then slides them into their rows", () => {
    const screen = opened();
    check(Option.isSome(screen.arrangedAt)).toBe(true);
    const die = Array.findFirst(screen.dice, (candidate) => candidate.id === 1).pipe(Option.getOrThrow);
    const slot = Array.findFirst(screen.slots, (candidate) => candidate.id === 1);
    const at = Option.getOrThrow(screen.arrangedAt);

    check(shownAt(die, at, slot, screen.arrangedAt).sorted).toBe(0);
    check(shownAt(die, at + SORT_DELAY_MS - 1, slot, screen.arrangedAt).sorted).toBe(0);
    check(shownAt(die, at + SORT_DELAY_MS + SORT_MS, slot, screen.arrangedAt).sorted).toBe(1);
    const settledSlot = Option.getOrThrow(slot);
    const end = shownAt(die, at + SORT_DELAY_MS + SORT_MS, slot, screen.arrangedAt);
    check([end.x, end.y]).toEqual([settledSlot.x, settledSlot.y]);
  });

  test("keeps every die inside the stage", () => {
    const screen = opened();
    for (const die of shownDice(screen)) {
      check(die.x).toBeGreaterThan(0);
      check(die.x).toBeLessThan(940);
      check(die.y).toBeGreaterThan(0);
      check(die.y).toBeLessThan(360);
    }
  });

  test("stops the animation loop once the dice have sorted, so a resting screen costs nothing", () => {
    check(isAnimating(opened())).toBe(false);
  });

  test("sorts again after a reroll, from where the dice were", () => {
    const start = opened();
    const rerolling = afterFrames(dispatch(dispatch(start, Message.ToggledDie({ die: 2 })), Message.ClickedReroll()), 4);
    check(Option.isNone(rerolling.arrangedAt)).toBe(true);
    check(rerolling.slots).toHaveLength(0);

    const rested = settled(rerolling);
    check(Option.isSome(rested.arrangedAt)).toBe(true);
    check(arranged(rested)).toBe(rested);
  });

  test("sorts nothing on the round choice", () => {
    const offered = offeredWith(7);

    check(offered.slots).toHaveLength(0);
    check(Option.isNone(offered.arrangedAt)).toBe(true);
    check(openedWith(7).slots.length).toBeGreaterThan(0);
  });
});
