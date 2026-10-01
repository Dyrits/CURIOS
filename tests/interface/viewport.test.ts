// The frame fitted to the window: its scale, the stage's resolution, and the Model following the window as it is resized.
import { expect as check, describe, test } from "vitest";

import { Message } from "../../src/interface/message";
import { modelForSeed } from "../../src/interface/model";
import { update } from "../../src/interface/update";
import { canvasFactor, canvasSize, designViewport, FRAME_HEIGHT, FRAME_WIDTH, frameScale } from "../../src/interface/viewport";

describe("the frame fitted to the window", () => {
  test("is shown at its own size in a window of exactly that size", () => {
    check(frameScale(designViewport)).toBe(1);
    check(canvasSize(designViewport, 940, 360)).toEqual({ width: 940, height: 360 });
  });

  test("grows until it meets the nearer edge of the window", () => {
    check(frameScale({ width: 2560, height: 1440, pixelRatio: 1 })).toBe(2);
    check(frameScale({ width: 2560, height: 720, pixelRatio: 1 })).toBe(1);
    check(frameScale({ width: 640, height: 1440, pixelRatio: 1 })).toBe(0.5);
  });

  test("draws the stage at the density of the screen it is on", () => {
    check(canvasFactor({ width: FRAME_WIDTH, height: FRAME_HEIGHT, pixelRatio: 2 })).toBe(2);
    check(canvasSize({ width: FRAME_WIDTH * 2, height: FRAME_HEIGHT * 2, pixelRatio: 2 }, 940, 360)).toEqual({ width: 3760, height: 1440 });
  });

  test("never draws the stage coarser than its own size, nor beyond a cap", () => {
    check(canvasFactor({ width: 320, height: 180, pixelRatio: 1 })).toBe(1);
    check(canvasFactor({ width: 7680, height: 4320, pixelRatio: 2 })).toBe(4);
  });

  test("does not divide by an empty window", () => {
    check(frameScale({ width: 0, height: 0, pixelRatio: 1 })).toBe(1);
  });

  test("follows the window as it is resized", () => {
    const { model } = update(modelForSeed(7), Message.ResizedWindow({ width: 1920, height: 1080, pixelRatio: 2 }));
    check(model.viewport).toEqual({ width: 1920, height: 1080, pixelRatio: 2 });
  });
});
