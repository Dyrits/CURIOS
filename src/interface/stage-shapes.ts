// The stage as a picture: a pure function from the Model to canvas shapes.
// Effect UI's canvas is declarative, so an animation is nothing more than the same function at a later clock.

import { Canvas } from "@effect/ui/html";
import { Array, Option, Order, pipe } from "effect";
import { COLOURS, FONT } from "./glyphs";
import type { DieSprite, Floater, Model, Tone } from "./model";
import { FLOATER_LIFE_MS } from "./playback";
import { SOLID_HALF, type SolidDie, solidBody, tableEllipse } from "./solid-dice";
import { SIN_TILT } from "./solids";
import { DIE_SIZE, DISC, STAGE_WIDTH, shownAt } from "./stage";

const PALETTE = COLOURS;

// Act rows of the previewed line-up take these colours in order.
export const ACT_COLOURS: ReadonlyArray<string> = [PALETTE.red, PALETTE.blue, PALETTE.violet, PALETTE.green];

const HALF = DIE_SIZE / 2;
const CORNER = 14;
const SELECTED_LIFT = 12;
const NUMERAL_VISIBLE_FROM = 0.8;
const FLOATER_RISE = 40;
const FLOATER_FADE_FROM = 0.75;

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

const roundedSquare = (fill: string, stroke: string, lineWidth: number): Canvas.Shape =>
  Canvas.Path({
    commands: [
      Canvas.PathCommand.MoveTo({ x: -HALF + CORNER, y: -HALF }),
      Canvas.PathCommand.LineTo({ x: HALF - CORNER, y: -HALF }),
      Canvas.PathCommand.QuadTo({ cpx: HALF, cpy: -HALF, x: HALF, y: -HALF + CORNER }),
      Canvas.PathCommand.LineTo({ x: HALF, y: HALF - CORNER }),
      Canvas.PathCommand.QuadTo({ cpx: HALF, cpy: HALF, x: HALF - CORNER, y: HALF }),
      Canvas.PathCommand.LineTo({ x: -HALF + CORNER, y: HALF }),
      Canvas.PathCommand.QuadTo({ cpx: -HALF, cpy: HALF, x: -HALF, y: HALF - CORNER }),
      Canvas.PathCommand.LineTo({ x: -HALF, y: -HALF + CORNER }),
      Canvas.PathCommand.QuadTo({ cpx: -HALF, cpy: -HALF, x: -HALF + CORNER, y: -HALF }),
      Canvas.PathCommand.Close(),
    ],
    fill,
    stroke,
    lineWidth,
  });

// Each size has its own silhouette: a D4 is a triangle, a D6 a square, a D8 a diamond, a D10 a kite, a D12 a pentagon.
type DieSilhouette = "triangle" | "square" | "diamond" | "kite" | "pentagon";

export const silhouetteOf = (size: number): DieSilhouette =>
  size <= 4 ? "triangle" : size <= 6 ? "square" : size <= 8 ? "diamond" : size <= 10 ? "kite" : "pentagon";

// The corners of a silhouette around the die's centre.
export const cornersOf = (silhouette: DieSilhouette): ReadonlyArray<readonly [number, number]> => {
  switch (silhouette) {
    case "triangle":
      return [
        [0, -HALF],
        [HALF, HALF * 0.78],
        [-HALF, HALF * 0.78],
      ];
    case "square":
      return [];
    case "diamond":
      return [
        [0, -HALF],
        [HALF, 0],
        [0, HALF],
        [-HALF, 0],
      ];
    case "kite":
      return [
        [0, -HALF],
        [HALF * 0.86, -HALF * 0.12],
        [0, HALF],
        [-HALF * 0.86, -HALF * 0.12],
      ];
    case "pentagon":
      return Array.makeBy(5, (index): readonly [number, number] => [Math.sin((index * 2 * Math.PI) / 5) * HALF, -Math.cos((index * 2 * Math.PI) / 5) * HALF]);
  }
};

// Flat dice are one colour each: yellow, red, blue, green and black.
const FLAT_COLOURS: Readonly<Record<DieSilhouette, string>> = {
  triangle: PALETTE.yellow,
  square: PALETTE.red,
  diamond: PALETTE.blue,
  kite: PALETTE.green,
  pentagon: PALETTE.ink,
};

const bodyOf = (silhouette: DieSilhouette, fill: string, stroke: string, lineWidth: number): Canvas.Shape => {
  const corners = cornersOf(silhouette);
  const [first, ...rest] = corners;
  return first === undefined
    ? roundedSquare(fill, stroke, lineWidth)
    : Canvas.Path({
        commands: [
          Canvas.PathCommand.MoveTo({ x: first[0], y: first[1] }),
          ...Array.map(rest, ([x, y]) => Canvas.PathCommand.LineTo({ x, y })),
          Canvas.PathCommand.Close(),
        ],
        fill,
        stroke,
        lineWidth,
      });
};

// Each kind of encounter tints the disc in its own colour.
const KIND_COLOURS: Readonly<Record<string, string>> = {
  matinee: PALETTE.yellow,
  soiree: PALETTE.red,
  gala: PALETTE.blue,
  jury: PALETTE.ink,
  academy: PALETTE.violet,
};
const DISC_OPACITY = 0.07;
const DISC_DOT_OPACITY = 0.85;
const DISC_DOT = { x: 88, y: -50, radius: 8 } as const;

// The stage is transparent on the page, with one large faint disc in the encounter's colour and a small dot beside it.
const backdrop = (kind: string): ReadonlyArray<Canvas.Shape> => {
  const colour = KIND_COLOURS[kind] ?? PALETTE.yellow;
  return [
    Canvas.Group({ opacity: DISC_OPACITY, shapes: [Canvas.Circle({ x: DISC.x, y: DISC.y, radius: DISC.radius, fill: colour })] }),
    Canvas.Group({
      opacity: DISC_DOT_OPACITY,
      shapes: [Canvas.Circle({ x: DISC.x + DISC_DOT.x, y: DISC.y + DISC_DOT.y, radius: DISC_DOT.radius, fill: colour })],
    }),
  ];
};

// The place of a die among those picked for the armed Trick or Alteration, counting from 1, or 0 when it is not picked.
const pickOf = (model: Model, id: number): number => Option.match(model.armed, { onNone: () => 0, onSome: (armed) => armed.picks.indexOf(id) + 1 });

// A Nudge takes one die, so its pick needs no number; the others number the dice in the order picked.
const numbersPicks = (model: Model): boolean =>
  Option.exists(model.armed, (armed) => armed.kind === "alteration" || model.state.tricks[armed.slot]?.id !== "nudge");

const isMutedValue = (model: Model, value: number): boolean => model.state.encounter.mutedValues?.includes(value) ?? false;

// A flat die: one colour and one shape for each size, turned a little on the table.
const flatDieShapes = (model: Model, ringOf: (id: number) => Option.Option<string>, die: DieSprite): ReadonlyArray<Canvas.Shape> => {
  const at = shownAt(
    die,
    model.clock,
    Array.findFirst(model.slots, (slot) => slot.id === die.id),
    model.arrangedAt,
  );
  const pick = pickOf(model, die.id);
  const isSelected = Array.contains(model.selected, die.id) || pick > 0;
  const isHovered = Option.contains(model.hovered, die.id);
  const lift = isSelected ? SELECTED_LIFT : 0;
  // A die that landed hidden (Stage fright, The Fog) shows a question mark until the turn is committed.
  const hidden = Array.contains(model.state.encounter.hidden, die.id);
  const silhouette = silhouetteOf(die.size);
  // A lit die turns yellow and a chosen one pale yellow; otherwise a flat die has its colour.
  const body = die.lit ? PALETTE.yellow : isSelected ? "#F6E7A6" : FLAT_COLOURS[silhouette];
  const faceInk = !die.lit && !isSelected && (silhouette === "pentagon" || silhouette === "diamond" || silhouette === "square") ? PALETTE.paper : PALETTE.ink;
  const outline = isSelected ? PALETTE.blue : isHovered ? PALETTE.blue : PALETTE.ink;
  const numeral: ReadonlyArray<Canvas.Shape> =
    at.progress >= NUMERAL_VISIBLE_FROM
      ? [
          Canvas.Text({
            x: 0,
            y: 4,
            content: hidden ? "?" : `${die.value}`,
            font: `700 ${die.value >= 10 && !hidden ? 36 : 46}px ${FONT}`,
            fill: faceInk,
            align: "center",
            baseline: "middle",
          }),
          ...(isMutedValue(model, die.value)
            ? [
                Canvas.Text({
                  x: 0,
                  y: -HALF + 14,
                  content: "MUTED",
                  font: `700 11px ${FONT}`,
                  fill: PALETTE.violet,
                  align: "center",
                  baseline: "middle",
                }),
              ]
            : []),
          // A 6 and a 9 are underlined, so that the two are told apart.
          ...(!hidden && (die.value === 6 || die.value === 9)
            ? [
                Canvas.Path({
                  commands: [Canvas.PathCommand.MoveTo({ x: -13, y: 28 }), Canvas.PathCommand.LineTo({ x: 13, y: 28 })],
                  stroke: faceInk,
                  lineWidth: 4,
                }),
              ]
            : []),
          Canvas.Text({
            x: HALF - 9,
            y: HALF - 7,
            content: `D${die.size}`,
            font: `700 12px ${FONT}`,
            fill: faceInk === PALETTE.ink ? PALETTE.grey : PALETTE.paper,
            align: "right",
            baseline: "bottom",
          }),
        ]
      : [];
  const ring = pipe(
    ringOf(die.id),
    Option.match({
      onNone: (): ReadonlyArray<Canvas.Shape> => [],
      // The ring names the act before the dice sort into rows, then fades as the row takes over.
      onSome: (colour): ReadonlyArray<Canvas.Shape> => [
        Canvas.Group({
          opacity: 1 - at.sorted,
          shapes: [Canvas.Circle({ x: at.x, y: at.y - lift, radius: HALF * 1.06 + 6, stroke: colour, lineWidth: 6 })],
        }),
      ],
    }),
  );
  const dim = at.aside ? 1 - 0.45 * at.sorted : 1;
  return [
    Canvas.Group({
      opacity: dim,
      shapes: [
        Canvas.Group({
          translate: { x: at.x + 8, y: at.y + 10 },
          rotate: at.angle,
          opacity: 0.22,
          shapes: [bodyOf(silhouette, PALETTE.ink, PALETTE.ink, 0)],
        }),
        ...ring,
        Canvas.Group({
          translate: { x: at.x, y: at.y - lift },
          rotate: at.angle,
          shapes: [bodyOf(silhouette, body, outline, isSelected || isHovered ? 7 : 5), ...numeral],
        }),
      ],
    }),
  ];
};

// A solid die: its shadow and rings on the table, then its body, seen from above at a slant and tumbling as it lands.
const solidDieShapes = (model: Model, ringOf: (id: number) => Option.Option<string>, die: DieSprite): ReadonlyArray<Canvas.Shape> => {
  const at = shownAt(
    die,
    model.clock,
    Array.findFirst(model.slots, (slot) => slot.id === die.id),
    model.arrangedAt,
  );
  const isSelected = Array.contains(model.selected, die.id);
  const isHovered = Option.contains(model.hovered, die.id);
  const pick = pickOf(model, die.id);
  const lift = isSelected || pick > 0 ? SELECTED_LIFT : 0;
  const solid: SolidDie = {
    die,
    curio: Array.findFirst(model.state.pool, (curio) => curio.id === die.id),
    x: at.x,
    y: at.y - lift,
    progress: at.progress,
    sorted: at.sorted,
    // A die that landed hidden (Stage fright, The Fog) shows a question mark until the turn is committed.
    hidden: Array.contains(model.state.encounter.hidden, die.id),
    muted: isMutedValue(model, die.value),
    lit: die.lit,
  };
  const floor = at.y + at.height + SOLID_HALF * SIN_TILT;
  const spread = 1 + at.height / 300;
  const ring = pipe(
    ringOf(die.id),
    Option.match({
      onNone: (): ReadonlyArray<Canvas.Shape> => [],
      // The ring names the act before the dice sort into rows, then fades as the row takes over.
      onSome: (colour): ReadonlyArray<Canvas.Shape> => [
        Canvas.Group({
          opacity: 1 - at.sorted,
          shapes: [Canvas.Circle({ x: solid.x, y: solid.y, radius: SOLID_HALF * 1.75, stroke: colour, lineWidth: 6 })],
        }),
      ],
    }),
  );
  const mark: ReadonlyArray<Canvas.Shape> = die.lit
    ? [tableEllipse(at.x, floor + 2, SOLID_HALF * 1.7, SOLID_HALF * 0.7, { stroke: PALETTE.yellow, lineWidth: 5 })]
    : pick > 0
      ? [
          tableEllipse(at.x, floor + 2, SOLID_HALF * 1.45, SOLID_HALF * 0.6, { stroke: PALETTE.blue, lineWidth: 3 }),
          ...(numbersPicks(model)
            ? [
                Canvas.Text({
                  x: at.x + SOLID_HALF * 1.5,
                  y: solid.y - SOLID_HALF * 1.3,
                  content: `${pick}`,
                  font: `700 12px ${FONT}`,
                  fill: PALETTE.blue,
                  align: "center",
                  baseline: "middle",
                }),
              ]
            : []),
        ]
      : isSelected
        ? [tableEllipse(at.x, floor + 2, SOLID_HALF * 1.45, SOLID_HALF * 0.6, { stroke: PALETTE.red, lineWidth: 3 })]
        : isHovered
          ? [tableEllipse(at.x, floor + 2, SOLID_HALF * 1.45, SOLID_HALF * 0.6, { stroke: PALETTE.blue, lineWidth: 3 })]
          : [];
  return [
    Canvas.Group({
      opacity: at.aside ? 1 - 0.45 * at.sorted : 1,
      shapes: [
        Canvas.Group({
          opacity: 0.22 / (1 + at.height / 160),
          shapes: [tableEllipse(at.x + 5, floor + 4, SOLID_HALF * 1.5 * spread, SOLID_HALF * 0.62 * spread, { fill: "rgb(70,50,15)" })],
        }),
        ...mark,
        ...ring,
        ...solidBody(solid),
      ],
    }),
  ];
};

const dieShapes = (model: Model, ringOf: (id: number) => Option.Option<string>, die: DieSprite): ReadonlyArray<Canvas.Shape> =>
  model.settings.flatDice ? flatDieShapes(model, ringOf, die) : solidDieShapes(model, ringOf, die);

// Each count is a coloured pill with its number in it: Applause yellow, Encore red, Éclat and Ensemble blue, bouquets rose; a note or an effect is paper with an outline.
interface PillLook {
  readonly fill: string;
  readonly ink: string;
  readonly outlined: boolean;
  readonly size: number;
}

const PILLS: Readonly<Record<Tone, PillLook>> = {
  applause: { fill: PALETTE.yellow, ink: PALETTE.ink, outlined: false, size: 24 },
  encore: { fill: PALETTE.red, ink: PALETTE.paper, outlined: false, size: 24 },
  ensemble: { fill: PALETTE.blue, ink: PALETTE.paper, outlined: false, size: 30 },
  eclat: { fill: PALETTE.blue, ink: PALETTE.paper, outlined: false, size: 30 },
  score: { fill: PALETTE.ink, ink: PALETTE.paper, outlined: false, size: 40 },
  note: { fill: PALETTE.paper, ink: PALETTE.ink, outlined: true, size: 20 },
  bouquets: { fill: "#e6a5b8", ink: PALETTE.ink, outlined: false, size: 22 },
  info: { fill: PALETTE.paper, ink: PALETTE.ink, outlined: true, size: 18 },
  muted: { fill: PALETTE.ink, ink: PALETTE.paper, outlined: false, size: 18 },
};

// The widest a digit or letter runs in the bold face, to size a pill around its text without measuring it.
const GLYPH_WIDTH = 0.6;
const BEZIER_ROUND = 0.5523;

const pillPath = (halfWidth: number, halfHeight: number, fill: string, stroke: string | undefined): Canvas.Shape => {
  const k = halfHeight * BEZIER_ROUND;
  return Canvas.Path({
    commands: [
      Canvas.PathCommand.MoveTo({ x: -halfWidth + halfHeight, y: -halfHeight }),
      Canvas.PathCommand.LineTo({ x: halfWidth - halfHeight, y: -halfHeight }),
      Canvas.PathCommand.BezierTo({ cp1x: halfWidth - halfHeight + k, cp1y: -halfHeight, cp2x: halfWidth, cp2y: -k, x: halfWidth, y: 0 }),
      Canvas.PathCommand.BezierTo({ cp1x: halfWidth, cp1y: k, cp2x: halfWidth - halfHeight + k, cp2y: halfHeight, x: halfWidth - halfHeight, y: halfHeight }),
      Canvas.PathCommand.LineTo({ x: -halfWidth + halfHeight, y: halfHeight }),
      Canvas.PathCommand.BezierTo({ cp1x: -halfWidth + halfHeight - k, cp1y: halfHeight, cp2x: -halfWidth, cp2y: k, x: -halfWidth, y: 0 }),
      Canvas.PathCommand.BezierTo({
        cp1x: -halfWidth,
        cp1y: -k,
        cp2x: -halfWidth + halfHeight - k,
        cp2y: -halfHeight,
        x: -halfWidth + halfHeight,
        y: -halfHeight,
      }),
      Canvas.PathCommand.Close(),
    ],
    fill,
    ...(stroke === undefined ? {} : { stroke, lineWidth: 1.5 }),
  });
};

// A tiny bouquet for a pill of bouquets: three balloons on a string.
const bouquetShapes = (size: number): ReadonlyArray<Canvas.Shape> => {
  const r = size * 0.19;
  return [
    Canvas.Path({
      commands: [
        Canvas.PathCommand.MoveTo({ x: 0, y: size * 0.45 }),
        Canvas.PathCommand.LineTo({ x: -size * 0.22, y: -size * 0.1 }),
        Canvas.PathCommand.MoveTo({ x: 0, y: size * 0.45 }),
        Canvas.PathCommand.LineTo({ x: size * 0.22, y: -size * 0.1 }),
      ],
      stroke: PALETTE.ink,
      lineWidth: 1.2,
    }),
    Canvas.Circle({ x: -size * 0.24, y: -size * 0.18, radius: r, fill: PALETTE.red }),
    Canvas.Circle({ x: size * 0.24, y: -size * 0.18, radius: r, fill: PALETTE.blue }),
    Canvas.Circle({ x: 0, y: -size * 0.32, radius: r, fill: PALETTE.yellow }),
  ];
};

// A count pops in, settles, rises a little and fades.
const POP_IN_UNTIL = 0.15;

const floaterShape = (clock: number, floater: Floater): Canvas.Shape => {
  const age = clamp((clock - floater.bornAt) / FLOATER_LIFE_MS, 0, 1);
  const fade = age < FLOATER_FADE_FROM ? 1 : 1 - (age - FLOATER_FADE_FROM) / (1 - FLOATER_FADE_FROM);
  const grown = age < POP_IN_UNTIL ? 0.5 + (age / POP_IN_UNTIL) * 0.7 : 1.2 - Math.min(0.2, (age - POP_IN_UNTIL) * 2);
  const look = PILLS[floater.tone];
  const size = look.size;
  const icon = floater.tone === "bouquets" ? size * 1.05 : 0;
  const width = floater.text.length * size * GLYPH_WIDTH + icon + size * 0.9;
  const height = size * 1.3;
  const at = {
    x: clamp(floater.x, width / 2 + 2, STAGE_WIDTH - width / 2 - 2),
    y: Math.max(height / 2 + 2, floater.y - FLOATER_RISE * age),
  };
  return Canvas.Group({
    opacity: fade,
    translate: at,
    scale: { x: grown, y: grown },
    shapes: [
      pillPath(width / 2, height / 2, look.fill, look.outlined ? PALETTE.ink : undefined),
      Canvas.Text({ x: -icon / 2, y: size * 0.04, content: floater.text, font: `700 ${size}px ${FONT}`, fill: look.ink, align: "center", baseline: "middle" }),
      ...(icon === 0 ? [] : [Canvas.Group({ translate: { x: width / 2 - icon / 2 - size * 0.25, y: 0 }, shapes: bouquetShapes(size) })]),
    ],
  });
};

export const stageShapes = (model: Model, ringOf: (id: number) => Option.Option<string>): ReadonlyArray<Canvas.Shape> => [
  ...backdrop(model.state.encounter.kind),
  ...pipe(
    model.dice,
    Array.filter((die) => die.placed),
    // The ones further down the stage are nearer the viewer, so they are drawn last.
    Array.sort(Order.mapInput(Order.Number, (die: DieSprite) => die.y)),
    Array.flatMap((die) => dieShapes(model, ringOf, die)),
  ),
  ...Array.map(model.floaters, (floater) => floaterShape(model.clock, floater)),
];
