// Geometric SVG glyphs in V11's Kandinsky look: circles, triangles, bars and crescents. No emoji.

import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";

import type { RequestType } from "../engine";
import type { Message } from "./message";

export const COLOURS = {
  paper: "#ece3cb",
  ink: "#000000",
  red: "#d52b1e",
  yellow: "#f2b705",
  blue: "#1c3f9c",
  violet: "#6b3d99",
  green: "#2e7a4e",
  grey: "#72695a",
} as const;

export const FONT = '"Futura", "Futura PT", "Century Gothic", "Avenir Next", "Trebuchet MS", sans-serif';

type H = Html.H<Message>;
type Node = View.Input<Message>;

export const svg = (h: H, size: number, viewBox: string, label: string, shapes: ReadonlyArray<Node>, className = "glyph"): Node =>
  h.svg
    .class(className)
    .attrs({ viewBox, width: `${size}`, height: `${size}`, role: "img", "aria-label": label })
    .children(...shapes);

// A request's type: a Wish is a yellow circle, a Heckle a red triangle, a Snub a black bar, a Scandal a violet crescent.
export const requestGlyph = (h: H, type: RequestType, size = 26): Node => {
  switch (type) {
    case "wish":
      return svg(h, size, "0 0 24 24", "Wish", [h.circle.attrs({ cx: "12", cy: "12", r: "10", fill: COLOURS.yellow })]);
    case "heckle":
      return svg(h, size, "0 0 24 24", "Heckle", [h.polygon.attrs({ points: "12,2 23,22 1,22", fill: COLOURS.red })]);
    case "snub":
      return svg(h, size, "0 0 24 24", "Snub", [h.rect.attrs({ x: "1", y: "9", width: "22", height: "6", rx: "1", fill: COLOURS.ink })]);
    case "scandal":
      return svg(h, size, "0 0 24 24", "Scandal", [h.path.attrs({ d: "M17 3A10 10 0 1 0 17 21A8 8 0 1 1 17 3Z", fill: COLOURS.violet })]);
  }
};

// Bouquets: three balloons on one string.
export const bouquetGlyph = (h: H, size = 22): Node =>
  svg(h, size, "0 0 24 24", "Bouquets", [
    h.circle.attrs({ cx: "7", cy: "8", r: "5", fill: COLOURS.red }),
    h.circle.attrs({ cx: "17", cy: "8", r: "5", fill: COLOURS.blue }),
    h.circle.attrs({ cx: "12", cy: "5", r: "5", fill: COLOURS.yellow }),
    h.path.attrs({ d: "M7 13L12 22M17 13L12 22M12 10L12 22", stroke: COLOURS.ink, "stroke-width": "1.4", fill: "none" }),
  ]);

// A Parasol: an open canopy on a shaft.
export const parasolGlyph = (h: H, size = 22, colour: string = COLOURS.blue): Node =>
  svg(h, size, "0 0 24 24", "Parasol", [
    h.path.attrs({ d: "M2 12A10 10 0 0 1 22 12Z", fill: colour }),
    h.path.attrs({ d: "M12 12L12 21A2 2 0 0 1 8 21", stroke: COLOURS.ink, "stroke-width": "1.6", fill: "none" }),
  ]);

// A Mastery star.
export const starGlyph = (h: H, size = 12, on = true): Node =>
  svg(
    h,
    size,
    "0 0 24 24",
    on ? "Star" : "Empty star",
    [
      h.polygon.attrs({
        points: "12,1 15,9 23,9 17,14 19,23 12,18 5,23 7,14 1,9 9,9",
        fill: on ? COLOURS.ink : "none",
        stroke: COLOURS.ink,
        "stroke-width": "2",
      }),
    ],
    "glyph star",
  );

// The marks a played request wears: a ring when fulfilled, a star when Mastery answered it, a cross when it failed, a Parasol when warded.
export const ringMark = (h: H, size = 44, colour: string = COLOURS.green, dashed = false): Node =>
  svg(
    h,
    size,
    "0 0 44 44",
    dashed ? "At stake" : "Fulfilled",
    [
      h.circle.attrs({
        cx: "22",
        cy: "22",
        r: "19",
        fill: "none",
        stroke: colour,
        "stroke-width": "3",
        ...(dashed ? { "stroke-dasharray": "5 4" } : {}),
      }),
    ],
    "glyph ring",
  );

export const crossMark = (h: H, size = 16): Node =>
  svg(h, size, "0 0 16 16", "Failed", [
    h.path.attrs({ d: "M3 3L13 13M13 3L3 13", stroke: COLOURS.red, "stroke-width": "2.6", fill: "none", "stroke-linecap": "round" }),
  ]);

export const gearGlyph = (h: H, size = 26): Node =>
  svg(h, size, "0 0 24 24", "Settings", [
    h.circle.attrs({ cx: "12", cy: "12", r: "4.5", fill: "none", stroke: COLOURS.ink, "stroke-width": "2.4" }),
    h.path.attrs({
      d: "M12 1.5V5M12 19V22.5M1.5 12H5M19 12H22.5M4.6 4.6L7 7M17 17L19.4 19.4M4.6 19.4L7 17M17 7L19.4 4.6",
      stroke: COLOURS.ink,
      "stroke-width": "2.4",
      fill: "none",
    }),
  ]);

// The run line's markers: a dot for a regular round, a double ring for a Jury, a filled target for the Academy.
export const roundMarker = (h: H, kind: "past" | "current" | "regular" | "jury" | "academy"): Node =>
  svg(
    h,
    kind === "academy" ? 24 : kind === "jury" ? 20 : kind === "current" ? 20 : 14,
    "0 0 24 24",
    kind,
    kind === "current"
      ? [
          h.circle.attrs({ cx: "12", cy: "12", r: "10", fill: COLOURS.paper, stroke: COLOURS.red, "stroke-width": "3" }),
          h.circle.attrs({ cx: "12", cy: "12", r: "5.5", fill: COLOURS.red }),
        ]
      : kind === "academy"
        ? [
            h.circle.attrs({ cx: "12", cy: "12", r: "10.5", fill: COLOURS.yellow, stroke: COLOURS.ink, "stroke-width": "2.5" }),
            h.circle.attrs({ cx: "12", cy: "12", r: "5", fill: COLOURS.red, stroke: COLOURS.ink, "stroke-width": "2" }),
          ]
        : kind === "jury"
          ? [
              h.circle.attrs({ cx: "12", cy: "12", r: "10", fill: COLOURS.paper, stroke: COLOURS.ink, "stroke-width": "2.6" }),
              h.circle.attrs({ cx: "12", cy: "12", r: "4", fill: COLOURS.ink }),
            ]
          : [h.circle.attrs({ cx: "12", cy: "12", r: "8", fill: kind === "past" ? COLOURS.ink : COLOURS.paper, stroke: COLOURS.ink, "stroke-width": "3" })],
    "glyph marker",
  );
