// The cascade of a committed turn as the screen replays it: the Charms' and the traits' counts float over their dice and beside their Charms, and the act rows count up to what the engine scored.
import { Option } from "effect";
import { expect as check, describe, test } from "vitest";

import { previewLineUp, type RunState } from "../../src/engine";
import { Message } from "../../src/interface/message";
import { type Model, restoredModel } from "../../src/interface/model";
import { rampedTotal } from "../../src/interface/playback";
import { defaultSettings } from "../../src/interface/settings";
import { STAGE_HEIGHT, STAGE_WIDTH } from "../../src/interface/stage";
import { anEncounter } from "../engine/fixture";
import { aRollWith } from "../engine/trait-fixture";
import { dispatch, FRAME_MS, settled } from "./support";

const showing = (state: RunState): Model => restoredModel(1, state, [], defaultSettings(false));

// The model at each frame of the replay, from the Commit to the end of the turn's replay.
const framesOf = (committed: Model): ReadonlyArray<Model> => {
  const frames: Model[] = [];
  let screen = committed;
  for (let frame = 0; frame < 900; frame++) {
    screen = dispatch(screen, Message.TickedFrame({ deltaTime: FRAME_MS }));
    frames.push(screen);
  }
  return frames;
};

const withCharms = (charms: RunState["charms"], showingValues: ReadonlyArray<number>): Model =>
  settled(showing({ ...anEncounter({ showing: showingValues, goal: 100_000 }), charms }));

describe("the Charms in the cascade", () => {
  const model = withCharms(
    [
      { id: "boxcars", copies: 1 },
      { id: "oddFellow", copies: 1 },
    ],
    [6, 6, 3, 3],
  );
  const frames = framesOf(dispatch(model, Message.ClickedCommit()));

  test("float each count over the die that earned it and beside the Charm that made it", () => {
    const popped = frames.flatMap((frame) => frame.charmPops);
    const floated = frames.flatMap((frame) => frame.floaters);

    check(popped.some((pop) => pop.slot === 0 && pop.text === "+15" && pop.tone === "applause")).toBe(true);
    check(popped.some((pop) => pop.slot === 1 && pop.text === "+11")).toBe(true);
    check(floated.some((floater) => floater.text === "+15" && floater.tone === "applause")).toBe(true);
  });

  test("add each count to the act row it acted on, ending on the numbers the engine scored", () => {
    const lineUp = previewLineUp(model.state);
    const told = frames.find((frame) => Option.isSome(frame.cascade.turnScore));

    check(told).toBeDefined();
    check(told?.cascade.acts.map((row) => [row.applause, row.encore])).toEqual(lineUp.acts.map((act) => [act.applause, act.encore]));
    check(Option.getOrUndefined(told?.cascade.turnScore ?? Option.none())).toBe(lineUp.score);
  });

  test("show the turn’s total in the Commit button as it is counted, and the Lead act underlined", () => {
    const told = frames.find((frame) => Option.isSome(frame.cascade.turnScore));

    check(Option.isSome(told?.cascade.lead ?? Option.none())).toBe(true);
  });

  test("let the counts pass: nothing floats or pops once the turn is over", () => {
    const last = frames.at(-1);

    check(last?.floaters).toEqual([]);
    check(last?.charmPops).toEqual([]);
  });
});

describe("the dice and traits in the cascade", () => {
  test("float a Gilded face’s bouquets over its die", () => {
    const state = anEncounter({ showing: [6, 6], goal: 100_000 });
    const gilded = {
      ...state,
      pool: state.pool.map((die) => ({
        ...die,
        faces: die.faces.map((face, index) => (index === die.showing ? { ...face, traits: ["gilded" as const] } : face)),
      })),
    };
    const frames = framesOf(dispatch(settled(showing(gilded)), Message.ClickedCommit()));

    check(frames.flatMap((frame) => frame.floaters).some((floater) => floater.tone === "bouquets")).toBe(true);
  });

  test("float a retriggered die’s score again", () => {
    const model = withCharms([{ id: "bis", copies: 1 }], [6, 6]);
    const frames = framesOf(dispatch(model, Message.ClickedCommit()));

    check(frames.flatMap((frame) => frame.charmPops).some((pop) => pop.text === "Again!")).toBe(true);
    check(frames.flatMap((frame) => frame.floaters).filter((floater) => floater.tone === "applause").length).toBeGreaterThan(2);
  });
});

describe("the muted dice and the shaken Éclat", () => {
  test("float a Muted count over each die a Jury rule silenced", () => {
    const state = anEncounter({ showing: [3, 3, 2], goal: 100_000 });
    const muted = { ...state, encounter: { ...state.encounter, mutedValues: [3] } };
    const frames = framesOf(dispatch(settled(showing(muted)), Message.ClickedCommit()));

    const told = new Set(
      frames
        .flatMap((frame) => frame.floaters)
        .filter((floater) => floater.text === "Muted" && floater.tone === "muted")
        .map((floater) => floater.id),
    );
    check(told.size).toBe(2);
  });

  test("shake the stage when the Éclat is multiplied, and only then", () => {
    const shaken = (state: RunState) => framesOf(dispatch(settled(showing(state)), Message.ClickedCommit())).some((frame) => Option.isSome(frame.shakenAt));

    // The Steel face left out of the Pair multiplies the Éclat.
    check(shaken(aRollWith([3, 3, 2], { 2: { face: ["steel"] } }))).toBe(true);
    check(shaken(aRollWith([3, 3, 2]))).toBe(false);
  });
});

describe("the Commit button’s total", () => {
  test("climbs to the score in fourteen steps instead of jumping", () => {
    check(rampedTotal(280, 0)).toBe(20);
    check(rampedTotal(280, 18 * 6)).toBe(140);
    check(rampedTotal(280, 18 * 13)).toBe(280);
    check(rampedTotal(280, 10_000)).toBe(280);
  });
});

describe("the counts on the stage", () => {
  test("stay inside it, however near the edge their die lies", () => {
    const model = withCharms([{ id: "boxcars", copies: 1 }], [6, 6, 3, 3]);
    const frames = framesOf(dispatch(model, Message.ClickedCommit()));
    const floaters = frames.flatMap((frame) => frame.floaters);

    check(floaters.length).toBeGreaterThan(0);
    check(floaters.every((floater) => floater.x >= 0 && floater.x <= STAGE_WIDTH && floater.y >= 0 && floater.y <= STAGE_HEIGHT)).toBe(true);
  });
});
