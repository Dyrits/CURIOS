// A die drawn as a solid: each visible facet is a face of the die with its own numeral and traits, lit from the upper left, and the die tumbles to rest as a pure function of the clock.
// Canvas groups can only turn, scale and move, so a facet seen at a slant is drawn inside two nested groups that together make any 2 × 2 transform.

import { Canvas } from "@effect/ui/html";
import { Array, Option } from "effect";

import type { Curio, FaceTraitIdentifier } from "../engine";
import { COLOURS, FONT } from "./glyphs";
import type { DieSprite } from "./model";
import {
  apply,
  decomposed,
  dot,
  type Facet,
  facetsOfSize,
  LIGHT,
  type Mat3,
  multiply,
  normalise,
  projectedAxes,
  restingTurn,
  turnAbout,
  type Vec2,
  VIEW,
} from "./solids";

// Half the edge of a D6 on the stage; every solid is sized from it.
export const SOLID_HALF = 28;
const LIT_GROWTH = 1.14;
const FACING = 0.015;
const SPIN_PER_FLIGHT = 1.5;

interface Material {
  readonly light: string;
  readonly dark: string;
  readonly edge: string;
  readonly ink: string;
}

// Bone D4, ivory D6, jade D8, lapis D10 and gilt D12.
const MATERIALS: Readonly<Record<number, Material>> = {
  4: { light: "#F4EBD2", dark: "#D9C89B", edge: "#9E8B5E", ink: "#1b1407" },
  6: { light: "#FFFDF7", dark: "#E8DFC9", edge: "#B4A887", ink: "#000000" },
  8: { light: "#63B585", dark: "#2E7A4E", edge: "#1A4F31", ink: "#F6F0DF" },
  10: { light: "#4D6ED4", dark: "#1C3F9C", edge: "#0F2766", ink: "#F6F0DF" },
  12: { light: "#FFD949", dark: "#F2B705", edge: "#A07800", ink: "#000000" },
};

// The materials a face trait turns a face into.
const TRAIT_MATERIALS: Readonly<Partial<Record<FaceTraitIdentifier, { readonly light: string; readonly dark: string }>>> = {
  gilded: { light: "#ffe083", dark: "#d99a1e" },
  glass: { light: "#d7f0ff", dark: "#82b9e6" },
  bright: { light: "#dcecff", dark: "#88b5f0" },
  fervent: { light: "#ffe0d6", dark: "#ef8a74" },
  steel: { light: "#d5dbe2", dark: "#7e8895" },
};

const TRAIT_DOTS: Readonly<Record<FaceTraitIdentifier, string>> = {
  gilded: COLOURS.yellow,
  glass: "#8cc7ef",
  bright: COLOURS.blue,
  fervent: COLOURS.red,
  wild: COLOURS.violet,
  steel: COLOURS.grey,
  etched: COLOURS.ink,
  sheltering: COLOURS.green,
};

// A Wild face is banded in the colours of the palette, outermost first.
const WILD_BANDS = [COLOURS.yellow, COLOURS.red, COLOURS.blue, COLOURS.green, COLOURS.violet] as const;

const materialOf = (size: number): Material => MATERIALS[size] ?? MATERIALS[6] ?? { light: "#FFFDF7", dark: "#E8DFC9", edge: "#B4A887", ink: "#000000" };

// A number from a seed, evenly spread between 0 and 1.
const unitFrom = (seed: number): number => {
  let mixed = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  mixed ^= mixed >>> 13;
  mixed = Math.imul(mixed, 0xc2b2ae35);
  mixed ^= mixed >>> 16;
  return (mixed >>> 0) / 4294967296;
};

// What the throw of a die decides, drawn from its number and the moment it was thrown, so that it is the same at every frame.
const seedOf = (die: DieSprite): number => die.id * 1000003 + Math.floor(die.thrownAt);

// The facet that lands facing the viewer.
export const landingFacet = (die: DieSprite): number => Math.floor(unitFrom(seedOf(die)) * die.size);

const tumbleAxis = (die: DieSprite) => normalise([unitFrom(seedOf(die) + 1) - 0.5, unitFrom(seedOf(die) + 2) - 0.5, unitFrom(seedOf(die) + 3) - 0.5]);

const easeOutCubic = (progress: number): number => 1 - (1 - progress) ** 3;

// How the die is turned: at rest on the facet it landed on, yawed as it landed, or tumbling toward that, the spin running out as it settles.
export const orientationAt = (die: DieSprite, progress: number, sorted: number): Mat3 => {
  const rest = restingTurn(die.size, landingFacet(die), die.angle * (1 - sorted));
  return progress >= 1 ? rest : multiply(rest, turnAbout(tumbleAxis(die), (die.angle - die.fromAngle) * SPIN_PER_FLIGHT * (1 - easeOutCubic(progress))));
};

interface FaceLook {
  readonly value: number;
  readonly traits: ReadonlyArray<FaceTraitIdentifier>;
  readonly borrowed: boolean;
}

// The face on each facet: the one showing on the landing facet and the die's other active faces on the rest, so that every face of the die is somewhere on it.
export const facesOnFacets = (die: DieSprite, curio: Option.Option<Curio>, landing: number): ReadonlyArray<FaceLook> => {
  const faces = Option.match(curio, { onNone: () => [], onSome: (found) => found.faces });
  const showing = Option.match(curio, { onNone: () => 0, onSome: (found) => found.showing });
  const others = Array.filter(
    Array.map(faces, (face, index) => ({ face, index })),
    ({ face, index }) => face.active && index !== showing,
  );
  const lookOf = (face: Curio["faces"][number]): FaceLook => ({
    value: face.borrowed ?? face.value,
    traits: face.traits,
    borrowed: face.borrowed !== undefined,
  });
  const upLook: FaceLook = Option.match(Array.get(faces, showing), { onNone: () => ({ value: die.value, traits: [], borrowed: false }), onSome: lookOf });
  return Array.makeBy(die.size, (facet): FaceLook => {
    if (facet === landing) return { ...upLook, value: die.value };
    const rank = facet < landing ? facet : facet - 1;
    return Option.match(Array.get(others, (rank + die.id) % Math.max(1, others.length)), { onNone: () => upLook, onSome: ({ face }) => lookOf(face) });
  });
};

const path = (points: ReadonlyArray<Vec2>, style: { readonly fill?: string; readonly stroke?: string; readonly lineWidth?: number }): Canvas.Shape => {
  const [first, ...rest] = points;
  return Canvas.Path({
    commands:
      first === undefined
        ? []
        : [
            Canvas.PathCommand.MoveTo({ x: first[0], y: first[1] }),
            ...Array.map(rest, ([x, y]) => Canvas.PathCommand.LineTo({ x, y })),
            Canvas.PathCommand.Close(),
          ],
    ...style,
  });
};

// A square with rounded corners, as the faces of a D6 are.
const roundedBox = (half: number, corner: number, fill: string): Canvas.Shape =>
  Canvas.Path({
    commands: [
      Canvas.PathCommand.MoveTo({ x: -half + corner, y: -half }),
      Canvas.PathCommand.LineTo({ x: half - corner, y: -half }),
      Canvas.PathCommand.QuadTo({ cpx: half, cpy: -half, x: half, y: -half + corner }),
      Canvas.PathCommand.LineTo({ x: half, y: half - corner }),
      Canvas.PathCommand.QuadTo({ cpx: half, cpy: half, x: half - corner, y: half }),
      Canvas.PathCommand.LineTo({ x: -half + corner, y: half }),
      Canvas.PathCommand.QuadTo({ cpx: -half, cpy: half, x: -half, y: half - corner }),
      Canvas.PathCommand.LineTo({ x: -half, y: -half + corner }),
      Canvas.PathCommand.QuadTo({ cpx: -half, cpy: -half, x: -half + corner, y: -half }),
      Canvas.PathCommand.Close(),
    ],
    fill,
  });

// The face's inner area, the whole of it inset from the edge, shrunk by a fraction.
const inner = (size: number, facet: Facet, fraction: number, fill: string): Canvas.Shape =>
  size === 6
    ? roundedBox(0.9 * fraction, 0.27 * fraction, fill)
    : path(
        Array.map(facet.outline, ([x, y]): Vec2 => [x * 0.9 * fraction, y * 0.9 * fraction]),
        { fill },
      );

const mix = (from: string, to: string, share: number): string => {
  const channel = (colour: string, offset: number): number => parseInt(colour.slice(offset, offset + 2), 16);
  const blended = (offset: number): string =>
    Math.round(channel(from, offset) + (channel(to, offset) - channel(from, offset)) * share)
      .toString(16)
      .padStart(2, "0");
  return `#${blended(1)}${blended(3)}${blended(5)}`;
};

interface FaceContext {
  readonly size: number;
  readonly hidden: boolean;
  readonly muted: boolean;
}

// Everything on one face, in the face's own units: its edge, its colour, its numeral and its traits.
const faceShapes = (facet: Facet, look: FaceLook, context: FaceContext): ReadonlyArray<Canvas.Shape> => {
  const material = materialOf(context.size);
  const main = Array.findFirst(look.traits, (trait) => TRAIT_MATERIALS[trait] !== undefined);
  const traitMaterial = Option.flatMap(main, (trait) => Option.fromNullishOr(TRAIT_MATERIALS[trait]));
  const colours = Option.getOrElse(traitMaterial, () => material);
  const wild = Array.contains(look.traits, "wild");
  const face = path(facet.outline, { fill: material.edge });
  const fills: ReadonlyArray<Canvas.Shape> = context.hidden
    ? [inner(context.size, facet, 1, "#000000")]
    : wild
      ? Array.map(WILD_BANDS, (colour, band) => inner(context.size, facet, 1 - band * 0.19, colour))
      : [inner(context.size, facet, 1, mix(colours.light, colours.dark, 0.4))];
  const unit = (shapes: ReadonlyArray<Canvas.Shape>): Canvas.Shape => Canvas.Group({ scale: { x: facet.inradius * 0.9, y: facet.inradius * 0.9 }, shapes });
  const glyph = (shapes: ReadonlyArray<Canvas.Shape>): Canvas.Shape => unit([Canvas.Group({ scale: { x: 0.02, y: 0.02 }, shapes })]);
  const numeral: ReadonlyArray<Canvas.Shape> = context.hidden
    ? [glyph([Canvas.Text({ x: 0, y: 6, content: "?", font: `700 80px ${FONT}`, fill: COLOURS.paper, align: "center", baseline: "middle" })])]
    : [
        glyph([
          Canvas.Text({
            x: 0,
            y: 5,
            content: `${look.value}`,
            font: `700 ${look.value >= 10 ? 64 : 84}px ${FONT}`,
            fill: look.value === 1 && (context.size === 4 || context.size === 6) ? COLOURS.red : wild ? COLOURS.paper : material.ink,
            align: "center",
            baseline: "middle",
          }),
          // A 6 and a 9 are underlined, so that the two are told apart.
          ...(look.value === 6 || look.value === 9 ? [Canvas.Rect({ x: -17, y: 40, width: 34, height: 6, fill: wild ? COLOURS.paper : material.ink })] : []),
        ]),
      ];
  const marks: ReadonlyArray<Canvas.Shape> = context.hidden
    ? []
    : [
        ...(Array.contains(look.traits, "etched") ? [unit([Canvas.Circle({ x: 0, y: 0, radius: 0.88, stroke: "rgba(0,0,0,0.55)", lineWidth: 0.06 })])] : []),
        ...(Array.contains(look.traits, "sheltering")
          ? [unit(Array.makeBy(3, (index) => Canvas.Circle({ x: -0.36 + index * 0.36, y: -0.72, radius: 0.15, fill: COLOURS.green })))]
          : []),
        ...(look.borrowed ? [unit([Canvas.Circle({ x: 0, y: 0, radius: 0.95, stroke: COLOURS.violet, lineWidth: 0.08 })])] : []),
        unit(
          Array.map(look.traits, (trait, index) =>
            Canvas.Circle({
              x: (index - (look.traits.length - 1) / 2) * 0.32,
              y: 0.74,
              radius: 0.13,
              fill: TRAIT_DOTS[trait],
              stroke: "rgba(255,255,255,0.85)",
              lineWidth: 0.04,
            }),
          ),
        ),
      ];
  const muted: ReadonlyArray<Canvas.Shape> = context.muted
    ? [
        inner(context.size, facet, 1, "rgba(0,0,0,0.5)"),
        unit([
          Canvas.Path({
            commands: [
              Canvas.PathCommand.MoveTo({ x: -0.55, y: -0.55 }),
              Canvas.PathCommand.LineTo({ x: 0.55, y: 0.55 }),
              Canvas.PathCommand.MoveTo({ x: 0.55, y: -0.55 }),
              Canvas.PathCommand.LineTo({ x: -0.55, y: 0.55 }),
            ],
            stroke: COLOURS.red,
            lineWidth: 0.13,
            lineCap: "round",
          }),
        ]),
      ]
    : [];
  return [face, ...fills, ...numeral, ...marks, ...muted];
};

// One facet seen at a slant, inside the two groups that stand for its projection.
const facetShapes = (turn: Mat3, facet: Facet, look: FaceLook, context: FaceContext, half: number, centre: Vec2): Canvas.Shape | undefined => {
  const seen = projectedAxes(turn, facet);
  if (seen.depth <= FACING) return undefined;
  const { first, second, stretch } = decomposed(seen.a, seen.b, seen.c, seen.d);
  const lit = 0.6 + 0.4 * Math.max(0, dot(apply(turn, facet.normal), LIGHT));
  return Canvas.Group({
    translate: { x: centre[0] + seen.centre[0] * half, y: centre[1] + seen.centre[1] * half },
    rotate: first,
    scale: { x: stretch[0] * half, y: stretch[1] * half },
    shapes: [
      Canvas.Group({
        rotate: second,
        shapes: [
          ...faceShapes(facet, look, context),
          ...(lit < 0.99 ? [path(facet.outline, { fill: `rgba(22,14,0,${(1 - lit) * 0.85})` })] : []),
          path(facet.outline, { stroke: "rgba(0,0,0,0.3)", lineWidth: 0.03 }),
        ],
      }),
    ],
  });
};

export interface SolidDie {
  readonly die: DieSprite;
  readonly curio: Option.Option<Curio>;
  // Where it is drawn: the centre of the die.
  readonly x: number;
  readonly y: number;
  readonly progress: number;
  readonly sorted: number;
  // The face on top is hidden, or muted by the Jury, or neither.
  readonly hidden: boolean;
  readonly muted: boolean;
  readonly lit: boolean;
}

// The die's body: every facet that faces the viewer.
export const solidBody = (solid: SolidDie): ReadonlyArray<Canvas.Shape> => {
  const turn = multiply(VIEW, orientationAt(solid.die, solid.progress, solid.sorted));
  const facets = facetsOfSize(solid.die.size);
  const landing = landingFacet(solid.die);
  const looks = facesOnFacets(solid.die, solid.curio, landing);
  const half = solid.lit ? SOLID_HALF * LIT_GROWTH : SOLID_HALF;
  return Array.flatMap(facets, (facet, index) =>
    Option.match(Array.get(looks, index), {
      onNone: (): ReadonlyArray<Canvas.Shape> => [],
      onSome: (look) => {
        const shape = facetShapes(
          turn,
          facet,
          look,
          { size: solid.die.size, hidden: solid.hidden && index === landing, muted: solid.muted && index === landing && solid.progress >= 1 },
          half,
          [solid.x, solid.y],
        );
        return shape === undefined ? [] : [shape];
      },
    }),
  );
};

// An ellipse on the table: the die's shadow, or the ring of a chosen one.
export const tableEllipse = (
  x: number,
  y: number,
  radiusX: number,
  radiusY: number,
  shape: { readonly fill: string } | { readonly stroke: string; readonly lineWidth: number },
): Canvas.Shape =>
  Canvas.Group({
    translate: { x, y },
    scale: { x: radiusX, y: radiusY },
    // The line is drawn in the squashed units of the group, so it is divided by the radii to keep its width.
    shapes: [
      Canvas.Circle({
        x: 0,
        y: 0,
        radius: 1,
        ...("lineWidth" in shape ? { stroke: shape.stroke, lineWidth: (2 * shape.lineWidth) / (radiusX + radiusY) } : shape),
      }),
    ],
  });
