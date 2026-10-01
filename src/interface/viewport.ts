// How the 1280 × 720 frame fits the window: one scale for the whole frame, and the resolution the stage is drawn at so it stays sharp when scaled up.

import { Schema } from "effect";

export const FRAME_WIDTH = 1280;
export const FRAME_HEIGHT = 720;
// A larger backing store than this costs memory for no visible gain.
const MAX_CANVAS_FACTOR = 4;

export const Viewport = Schema.Struct({ width: Schema.Number, height: Schema.Number, pixelRatio: Schema.Number });
export type Viewport = typeof Viewport.Type;

// The frame as the design has it, which is what the tests and a window of exactly that size see.
export const designViewport: Viewport = { width: FRAME_WIDTH, height: FRAME_HEIGHT, pixelRatio: 1 };

// The whole frame is scaled by this, so it fills the window one way and is centred the other.
export const frameScale = (viewport: Viewport): number =>
  viewport.width <= 0 || viewport.height <= 0 ? 1 : Math.min(viewport.width / FRAME_WIDTH, viewport.height / FRAME_HEIGHT);

// Canvas pixels per design pixel: what the window shows the stage at, times the screen's own density.
export const canvasFactor = (viewport: Viewport): number => Math.min(MAX_CANVAS_FACTOR, Math.max(1, frameScale(viewport) * Math.max(1, viewport.pixelRatio)));

// The canvas's size in pixels for a stage of the given design size.
export const canvasSize = (viewport: Viewport, width: number, height: number): { readonly width: number; readonly height: number } => ({
  width: Math.round(width * canvasFactor(viewport)),
  height: Math.round(height * canvasFactor(viewport)),
});
