// Settings, sound and saving: the comforts around play.
import { Component } from "@effect/ui";
import { HtmlLocator } from "@effect/ui/html/testing";
import { Locator } from "@effect/ui/testing";
import { Array, Effect, Option } from "effect";
import { expect as check, describe, test } from "vitest";

import { type Action, defaultTuning, startRun } from "../../src/engine";
import { ForgetKey, SaveText } from "../../src/interface/command";
import { Message } from "../../src/interface/message";
import { type Model, modelForSeed } from "../../src/interface/model";
import { isAnimating, shownDice } from "../../src/interface/playback";
import { decodeSave, encodeSave, resume, SAVE_KEY, SAVE_VERSION } from "../../src/interface/save";
import { decodeSettings, defaultSettings, encodeSettings, SETTINGS_KEY } from "../../src/interface/settings";
import { type SoundKind, soundOf, TONES } from "../../src/interface/sound";
import { cornersOf, silhouetteOf } from "../../src/interface/stage-shapes";
import { init, update } from "../../src/interface/update";
import { designViewport } from "../../src/interface/viewport";
import { dispatch, opened, openedWith, playedOut, runScene, settled } from "./support";

const flags = (saved: string | undefined = undefined, settings: string | undefined = undefined, prefersReducedMotion = false) => ({
  seed: 7,
  saved: Option.fromNullishOr(saved),
  settings: Option.fromNullishOr(settings),
  prefersReducedMotion,
  viewport: designViewport,
});

describe("the settings", () => {
  test("start with sorting on, solid dice, sound on and motion as the system asks", () => {
    check(defaultSettings(false)).toEqual({ sortDice: true, flatDice: false, muted: false, reducedMotion: false });
    check(defaultSettings(true).reducedMotion).toBe(true);
    check(init(flags(undefined, undefined, true)).settings.reducedMotion).toBe(true);
  });

  test("are kept as written, each one read back on its own, a missing or wrong one taking its default", () => {
    const written = encodeSettings({ sortDice: false, flatDice: true, muted: true, reducedMotion: true });

    check(decodeSettings(Option.some(written), false)).toEqual({ sortDice: false, flatDice: true, muted: true, reducedMotion: true });
    check(decodeSettings(Option.some('{"flatDice":true,"muted":"yes"}'), false)).toEqual({
      sortDice: true,
      flatDice: true,
      muted: false,
      reducedMotion: false,
    });
    check(decodeSettings(Option.some("not json"), false)).toEqual(defaultSettings(false));
    check(decodeSettings(Option.some("null"), true)).toEqual(defaultSettings(true));
    check(decodeSettings(Option.none(), false)).toEqual(defaultSettings(false));
  });

  test("are read from the storage when the page opens", () => {
    const model = init(flags(undefined, encodeSettings({ sortDice: true, flatDice: true, muted: false, reducedMotion: false })));

    check(model.settings.flatDice).toBe(true);
  });

  test("open from the gear, each toggled in turn and written to the storage", () => {
    runScene(opened(), (s) => {
      s.click(HtmlLocator.role("button", { name: "Settings" }))
        .expect(Locator.text("Sort the dice"))
        .toExist()
        .expect(Locator.text("Dice as"))
        .toExist()
        .expect(Locator.text("Sound"))
        .toExist()
        .expect(Locator.text("Motion"))
        .toExist();
    });

    const toggled = update(opened(), Message.ToggledSetting({ setting: "muted" }));
    check(toggled.model.settings.muted).toBe(true);
    check(toggled.commands?.map((command) => command.name)).toEqual([SaveText.name]);
  });

  test("carry over to a new run", () => {
    const model = { ...opened(), settings: { ...opened().settings, flatDice: true } };
    const next = update(model, Message.CompletedDrawSeed({ seed: 9 })).model;

    check(next.settings.flatDice).toBe(true);
    check(next.state.seed).toBe(9);
  });
});

describe("sorting off", () => {
  test("keeps the dice where they landed instead of sliding them into rows", () => {
    const sorted = openedWith(7);
    const unsorted = settled(dispatch(settled(modelForSeedWith(7, { sortDice: false })), Message.ClickedOffer({ index: 0 })));

    check(Option.isSome(sorted.arrangedAt)).toBe(true);
    check(Option.isNone(unsorted.arrangedAt)).toBe(true);
    check(unsorted.slots).toHaveLength(0);
    check(isAnimating(unsorted)).toBe(false);
    for (const die of unsorted.dice) {
      const spot = shownDice(unsorted).find((candidate) => candidate.id === die.id);
      check(spot?.x).toBeCloseTo(die.x);
      check(spot?.y).toBeCloseTo(die.y);
    }
  });

  test("turned off while dice are sorted, leaves them where they landed", () => {
    const toggled = update(opened(), Message.ToggledSetting({ setting: "sortDice" })).model;
    const after = settled(toggled);

    check(after.slots).toHaveLength(0);
    check(Option.isNone(after.arrangedAt)).toBe(true);
  });
});

describe("reduced motion", () => {
  test("ends the replay of a committed turn within a few frames, where full motion takes longer", () => {
    const committed = (reducedMotion: boolean): Model => {
      const model = modelForSeedWith(6, { reducedMotion });
      return dispatch(settled(dispatch(settled(model), Message.ClickedOffer({ index: 0 }))), Message.ClickedCommit());
    };
    const after = (model: Model, frames: number): Model => Array.makeBy(frames, () => Message.TickedFrame({ deltaTime: 32 })).reduce(dispatch, model);

    check(after(committed(true), 8).queue).toHaveLength(0);
    check(after(committed(false), 8).queue.length).toBeGreaterThan(0);
  });
});

describe("the dice shapes", () => {
  test("give each size its silhouette: triangle, square, diamond, kite, pentagon", () => {
    check([4, 6, 8, 10, 12].map(silhouetteOf)).toEqual(["triangle", "square", "diamond", "kite", "pentagon"]);
    check(["triangle", "square", "diamond", "kite", "pentagon"].map((name) => cornersOf(name as Parameters<typeof cornersOf>[0]).length)).toEqual([
      3, 0, 4, 4, 5,
    ]);
  });

  test("draw flat or solid as the setting says, without changing the dice", () => {
    const solid = opened();
    const flat = update(solid, Message.ToggledSetting({ setting: "flatDice" })).model;

    check(flat.settings.flatDice).toBe(true);
    check(flat.state).toBe(solid.state);
    check(flat.dice).toBe(solid.dice);
  });
});

describe("the sounds", () => {
  test("are made by the events that move the player: rolls, acts, scores, requests, stars, wares, wins and defeats", () => {
    const made = (type: string, extra: object = {}) => soundOf({ type, ...extra } as Parameters<typeof soundOf>[0]);

    check(made("diceRolled", { rolls: [] })).toBe("roll");
    check(made("actScored")).toBe("act");
    check(made("turnScored")).toBe("score");
    check(made("requestFulfilled")).toBe("fulfilled");
    check(made("requestFailed")).toBe("failed");
    check(made("starEarned")).toBe("star");
    check(made("wareBought")).toBe("buy");
    check(made("encounterWon")).toBe("win");
    check(made("defeat")).toBe("lose");
    check(made("turnStarted")).toBeUndefined();
  });

  test("tell the cascade’s counts apart: Applause chips, Encore and added Éclat ring, multipliers chime, bouquets are coins, a muted die is refused", () => {
    const charm = (effect: string) => soundOf({ type: "charmTriggered", slot: 0, charm: "boxcars", effect, count: 1 } as Parameters<typeof soundOf>[0]);
    const trait = (effect: object) => soundOf({ type: "traitTriggered", trait: "bright", die: 1, effect } as Parameters<typeof soundOf>[0]);

    check(charm("applause")).toBe("chip");
    check(charm("encore")).toBe("mult");
    check(charm("eclatAdded")).toBe("mult");
    check(charm("eclatMultiplied")).toBe("xmult");
    check(charm("bouquets")).toBe("coin");
    check(charm("retrigger")).toBeUndefined();
    check(trait({ applause: 25 })).toBe("chip");
    check(trait({ encore: 4 })).toBe("mult");
    check(trait({ encoreTimes: 2 })).toBe("xmult");
    check(trait({ eclatTimes: 1.5 })).toBe("xmult");
    check(trait({ bouquets: 3 })).toBe("coin");
    check(soundOf({ type: "dieScoredAgain", act: 0, die: 1, applause: 3 })).toBe("chip");
    check(soundOf({ type: "ensembleCounted", ensemble: 2 })).toBe("ensemble");
    check(soundOf({ type: "dieMuted", die: 1, act: 0 })).toBe("failed");
  });

  test("each has tones to play", () => {
    for (const kind of Object.keys(TONES) as SoundKind[]) {
      check(TONES[kind].length).toBeGreaterThan(0);
      for (const tone of TONES[kind]) check(tone.seconds).toBeGreaterThan(0);
    }
  });

  test("play as the events are replayed, and not when muted", () => {
    // The names of the Commands that frames after choosing an encounter ask for, each answered as the runtime would.
    const commandsOf = (model: Model): ReadonlyArray<string> => {
      const names: string[] = [];
      let current = dispatch(settled(model), Message.ClickedOffer({ index: 0 }));
      for (let frame = 0; frame < 40; frame++) {
        const result = update(current, Message.TickedFrame({ deltaTime: 32 }));
        names.push(...(result.commands ?? []).map((command) => command.name));
        current = Array.reduce(result.commands ?? [], result.model, (next, command) => {
          const produced = Effect.runSync(command.effect);
          return Component.isNoop(produced) ? next : dispatch(next, produced);
        });
      }
      return names;
    };

    check(commandsOf(modelForSeed(6)).includes("PlaySound")).toBe(true);
    check(commandsOf(modelForSeedWith(6, { muted: true })).includes("PlaySound")).toBe(false);
  });
});

describe("saving the run", () => {
  const actionsOf = (model: Model): ReadonlyArray<Action> => model.actions;

  test("keeps the seed and the actions, which replay to the same state", () => {
    const played = playedOut(dispatch(settled(modelForSeed(4)), Message.ClickedOffer({ index: 0 })));
    const text = encodeSave(played.state.seed, actionsOf(played));
    const replayed = Option.flatMap(decodeSave(Option.some(text)), resume);

    check(Option.isSome(replayed)).toBe(true);
    check(Option.getOrThrow(replayed).state).toEqual(played.state);
  });

  test("keeps the tuning table the run started with, so a change to the defaults cannot change an old run", () => {
    const tuning = { ...defaultTuning(), turns: 4 };
    const text = encodeSave(6, [{ type: "chooseEncounter", index: 0 }], tuning);
    const resumed = Option.getOrThrow(Option.flatMap(decodeSave(Option.some(text)), resume));

    check(resumed.state.tuning.turns).toBe(4);
    check(resumed.state.encounter.turns).toBe(4);
    check(Option.isNone(decodeSave(Option.some(JSON.stringify({ version: SAVE_VERSION, seed: 1, actions: [] }))))).toBe(true);
  });

  test("is discarded, not a crash, when its tuning or actions are nonsense", () => {
    const corrupt = JSON.stringify({ version: SAVE_VERSION, seed: 1, tuning: { goal: "x" }, actions: [{ type: "chooseEncounter", index: 0 }] });
    const broken = JSON.stringify({ version: SAVE_VERSION, seed: 1, tuning: defaultTuning(), actions: [{ type: "answer", choice: null }] });

    check(Option.isNone(Option.flatMap(decodeSave(Option.some(corrupt)), resume))).toBe(true);
    check(Option.isNone(Option.flatMap(decodeSave(Option.some(broken)), resume))).toBe(true);
    check(Option.isNone(init(flags(corrupt)).saved)).toBe(true);
  });

  test("records each action the engine applied, and none it refused", () => {
    const start = settled(modelForSeed(6));
    const refused = dispatch(start, Message.ClickedCommit());
    const chosen = dispatch(start, Message.ClickedOffer({ index: 0 }));

    check(refused.actions).toHaveLength(0);
    check(chosen.actions).toEqual([{ type: "chooseEncounter", index: 0 }]);
  });

  test("is written by the first frame after an action, and only once", () => {
    const chosen = dispatch(settled(modelForSeed(6)), Message.ClickedOffer({ index: 0 }));
    check(chosen.dirty).toBe(true);

    const ticked = update(chosen, Message.TickedFrame({ deltaTime: 32 }));
    check(ticked.model.dirty).toBe(false);
    check(ticked.commands?.some((command) => command.name === SaveText.name)).toBe(true);
    const again = update(ticked.model, Message.TickedFrame({ deltaTime: 32 }));
    check(again.commands?.some((command) => command.name === SaveText.name) ?? false).toBe(false);
  });

  test("is forgotten once the run has ended", () => {
    const lost = playedOut(dispatch(settled(modelForSeed(4)), Message.ClickedOffer({ index: 0 })));
    const ticked = update({ ...lost, dirty: true }, Message.TickedFrame({ deltaTime: 32 }));

    check(ticked.commands?.some((command) => command.name === ForgetKey.name)).toBe(true);
  });

  test("is discarded when its text is not a save of this version, or an action no longer replays", () => {
    check(Option.isNone(decodeSave(Option.some("nonsense")))).toBe(true);
    check(Option.isNone(decodeSave(Option.some(JSON.stringify({ version: SAVE_VERSION + 1, seed: 1, actions: [] }))))).toBe(true);
    check(Option.isNone(decodeSave(Option.some(JSON.stringify({ version: SAVE_VERSION, seed: "x", actions: [] }))))).toBe(true);
    check(Option.isNone(decodeSave(Option.some(JSON.stringify({ version: SAVE_VERSION, seed: 1, actions: [1] }))))).toBe(true);
    check(Option.isNone(decodeSave(Option.none()))).toBe(true);

    const refused = decodeSave(Option.some(encodeSave(1, [{ type: "commit" }])));
    check(Option.isSome(refused)).toBe(true);
    check(Option.isNone(Option.flatMap(refused, resume))).toBe(true);
  });

  test("is offered on the title when it replays, and ignored when it does not", () => {
    const good = encodeSave(6, [{ type: "chooseEncounter", index: 0 }]);
    const bad = encodeSave(6, [{ type: "commit" }]);

    check(Option.isSome(init(flags(good)).saved)).toBe(true);
    check(Option.isNone(init(flags(bad)).saved)).toBe(true);
    check(Option.isNone(init(flags()).saved)).toBe(true);
    runScene(init(flags(good)), (s) => {
      s.expect(HtmlLocator.role("button", { name: "Continue the run" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Start a new run" }))
        .toExist();
    });
    runScene(init(flags()), (s) => {
      s.expect(HtmlLocator.role("button", { name: "Raise the curtain" })).toExist();
    });
  });

  test("resumes exactly where it was left: the same state, the dice back on the stage", () => {
    const before = settled(dispatch(settled(modelForSeed(6)), Message.ClickedOffer({ index: 0 })));
    const saved = encodeSave(before.state.seed, before.actions);
    const model = init(flags(saved));

    const resumed = settled(dispatch(model, Message.ClickedContinue()));

    check(resumed.started).toBe(true);
    check(resumed.state).toEqual(before.state);
    check(resumed.actions).toEqual(before.actions);
    check(resumed.dice.map((die) => die.value)).toEqual(before.dice.map((die) => die.value));
    check(resumed.shown.goal).toBe(before.shown.goal);
    check(resumed.shown.turn).toBe(before.shown.turn);
    check(resumed.log[0]).toContain("resumed");
  });

  test("resumes a run at the round choice, in the shop or mid-turn alike, then plays on", () => {
    const cleared = playedOut(dispatch(settled(modelForSeed(10)), Message.ClickedOffer({ index: 0 })));
    const saved = encodeSave(cleared.state.seed, cleared.actions);
    const resumed = settled(dispatch(init(flags(saved)), Message.ClickedContinue()));

    check(resumed.state.phase.kind).toBe(cleared.state.phase.kind);
    const next = settled(dispatch(resumed, resumed.state.phase.kind === "cleared" ? Message.ClickedSkipShop() : Message.ClickedOffer({ index: 0 })));
    check(next.actions.length).toBeGreaterThan(resumed.actions.length);
  });

  test("starts a new run over a saved one when asked", () => {
    const good = encodeSave(6, [{ type: "chooseEncounter", index: 0 }]);
    const started = dispatch(init(flags(good)), Message.ClickedRaiseCurtain());

    check(started.started).toBe(true);
    check(started.actions).toHaveLength(0);
    check(started.state.seed).toBe(7);
  });

  test("uses the storage keys the entry reads", () => {
    check(SAVE_KEY).toBe("curios.run");
    check(SETTINGS_KEY).toBe("curios.settings");
    check(startRun(1).state.seed).toBe(1);
  });
});

// A model for this seed with some settings changed.
function modelForSeedWith(seed: number, changes: Partial<ReturnType<typeof defaultSettings>>): Model {
  const base = modelForSeed(seed);
  return { ...base, settings: { ...base.settings, ...changes } };
}
