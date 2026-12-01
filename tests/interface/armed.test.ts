// Using a Trick or an Alteration the way V11 does: pick it up, click the dice, and use it; a Nudge's arrows stand over its die.
import { HtmlLocator } from "@effect/ui/html/testing";
import { Locator } from "@effect/ui/testing";
import { Option } from "effect";
import { expect as check, describe, test } from "vitest";

import type { RunState } from "../../src/engine";
import { Message } from "../../src/interface/message";
import { type Model, restoredModel } from "../../src/interface/model";
import { defaultSettings } from "../../src/interface/settings";
import { anEncounter } from "../engine/fixture";
import { dispatch, runScene, settled } from "./support";

const showing = (state: RunState): Model => restoredModel(1, state, [], defaultSettings(false));
const value = (model: Model, die: number): number | undefined => {
  const curio = model.state.pool.find((candidate) => candidate.id === die);
  const face = curio?.faces[curio.showing];
  return face?.borrowed ?? face?.value;
};
const holding = (tricks: RunState["tricks"], sleeves: RunState["sleeves"] = [null, null], bouquets = 20): Model =>
  settled(showing({ ...anEncounter({ showing: [1, 6, 3, 3], goal: 100_000, bouquets }), tricks, sleeves }));

describe("picking up a Nudge", () => {
  const nudge = (copies = 1) => holding([{ id: "nudge", copies, strain: 0 }, null]);

  test("asks for a die, then offers its arrows over it, and uses it on the arrow chosen", () => {
    const armed = dispatch(nudge(), Message.ArmedTrick({ slot: 0 }));
    runScene(armed, (s) => {
      s.expect(Locator.text("Nudge: click a die."))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Cancel" }))
        .toExist();
    });

    const picked = dispatch(armed, Message.ToggledDie({ die: 1 }));
    runScene(picked, (s) => {
      s.expect(Locator.text("Nudge: click a die."))
        .toBeAbsent()
        .expect(HtmlLocator.role("button", { name: "Higher by 1" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Lower by 1" }))
        .toExist();
    });

    const used = dispatch(picked, Message.ChoseArmedDirection({ direction: "up", steps: 1 }));
    check(value(used, 1)).toBe(2);
    check(used.state.tricks[0]?.strain).toBe(1);
    check(Option.isNone(used.armed)).toBe(true);
  });

  test("turns the die over on the stage, so the numeral it shows is the new value", () => {
    const picked = dispatch(dispatch(nudge(), Message.ArmedTrick({ slot: 0 })), Message.ToggledDie({ die: 1 }));
    const used = settled(dispatch(picked, Message.ChoseArmedDirection({ direction: "up", steps: 1 })));

    check(used.dice.find((die) => die.id === 1)?.value).toBe(2);
    check(used.dice.find((die) => die.id === 3)?.value).toBe(3);
  });

  test("takes a die already chosen as its pick, and leaves the dice chosen for a reroll alone while armed", () => {
    const chosen = dispatch(nudge(), Message.ToggledDie({ die: 2 }));
    const armed = dispatch(chosen, Message.ArmedTrick({ slot: 0 }));

    check(Option.getOrThrow(armed.armed).picks).toEqual([2]);
    check(armed.selected).toEqual([]);
    check(Option.getOrThrow(dispatch(armed, Message.ToggledDie({ die: 3 })).armed).picks).toEqual([3]);
    check(dispatch(armed, Message.ToggledDie({ die: 3 })).selected).toEqual([]);
  });

  test("disables the arrow that has no face to go to", () => {
    const picked = dispatch(dispatch(nudge(), Message.ArmedTrick({ slot: 0 })), Message.ToggledDie({ die: 2 }));

    runScene(picked, (s) => {
      s.expect(HtmlLocator.role("button", { name: "Higher by 1" }))
        .toBeDisabled()
        .expect(HtmlLocator.role("button", { name: "Lower by 1" }))
        .toBeDisabled(false);
    });
  });

  test("is put down by Cancel, or by picking the same Trick up again", () => {
    const armed = dispatch(nudge(), Message.ArmedTrick({ slot: 0 }));

    check(Option.isNone(dispatch(armed, Message.Disarmed()).armed)).toBe(true);
    check(Option.isNone(dispatch(armed, Message.ArmedTrick({ slot: 0 })).armed)).toBe(true);
  });

  test("is refused at once when the use costs more bouquets than are held", () => {
    const strained = holding([{ id: "nudge", copies: 1, strain: 3 }, null], [null, null], 2);
    const refused = dispatch(strained, Message.ArmedTrick({ slot: 0 }));

    check(Option.isNone(refused.armed)).toBe(true);
    check(Option.isSome(refused.rejection)).toBe(true);
  });

  test("offers a longer step for each copy, and moves the die that far for one use", () => {
    const picked = dispatch(dispatch(nudge(3), Message.ArmedTrick({ slot: 0 })), Message.ToggledDie({ die: 1 }));

    runScene(picked, (s) => {
      s.expect(HtmlLocator.role("button", { name: "Higher by 3" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Higher by 4" }))
        .toBeAbsent();
    });
    check(value(dispatch(picked, Message.ChoseArmedDirection({ direction: "up", steps: 3 })), 1)).toBe(4);
  });
});

describe("picking up the other Tricks and an Alteration", () => {
  test("an Echo is used as soon as it has its source and its target", () => {
    const model = holding([{ id: "echo", copies: 1, strain: 0 }, null]);
    const armed = dispatch(model, Message.ArmedTrick({ slot: 0 }));
    runScene(armed, (s) => {
      s.expect(Locator.text("Echo: click the source die.")).toExist();
    });

    const half = dispatch(armed, Message.ToggledDie({ die: 2 }));
    check(Option.isSome(half.armed)).toBe(true);

    const done = dispatch(dispatch(armed, Message.ToggledDie({ die: 2 })), Message.ToggledDie({ die: 1 }));
    check(value(done, 1)).toBe(6);
    check(Option.isNone(done.armed)).toBe(true);
  });

  test("an Exchange swaps the two dice picked", () => {
    const model = holding([{ id: "exchange", copies: 1, strain: 0 }, null]);
    const done = dispatch(dispatch(dispatch(model, Message.ArmedTrick({ slot: 0 })), Message.ToggledDie({ die: 1 })), Message.ToggledDie({ die: 2 }));

    check([value(done, 1), value(done, 2)]).toEqual([6, 1]);
  });

  test("a Whistle asks for a direction at once and has no dice to pick", () => {
    const armed = dispatch(holding([{ id: "whistle", copies: 1, strain: 0 }, null]), Message.ArmedTrick({ slot: 0 }));

    runScene(armed, (s) => {
      s.expect(HtmlLocator.role("button", { name: /One up/ }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: /One down/ }))
        .toExist();
    });
  });

  test("an Alteration takes up to its dice, and is used on Apply", () => {
    const model = holding([null, null], ["gilder", null]);
    const armed = dispatch(model, Message.ArmedAlteration({ sleeve: 0 }));
    runScene(armed, (s) => {
      s.expect(Locator.text("Gilder: click up to 2 dice. 0 chosen."))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Apply" }))
        .toBeAbsent();
    });

    const picked = dispatch(dispatch(armed, Message.ToggledDie({ die: 1 })), Message.ToggledDie({ die: 3 }));
    const refused = dispatch(picked, Message.ToggledDie({ die: 2 }));
    check(Option.isSome(refused.rejection)).toBe(true);
    runScene(picked, (s) => {
      s.expect(HtmlLocator.role("button", { name: "Apply" })).toExist();
    });

    const used = settled(dispatch(picked, Message.AppliedArmed()));
    check(used.state.sleeves[0]).toBeNull();
    check(Option.isNone(used.armed)).toBe(true);
  });
});
