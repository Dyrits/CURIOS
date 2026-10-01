// The stage's geometry: where dice may land, and which die a pointer touches.
// Pure functions over numbers, so the landing rules are testable without a canvas or a runtime.

import { Array, Option, pipe } from "effect";

import type { DieSprite, Slot } from "./model";

export const STAGE_WIDTH = 940;
export const STAGE_HEIGHT = 360;
export const DIE_SIZE = 76;
export const FLIGHT_MS = 700;

const MARGIN = 62;
const SPIN_TURNS_MIN = 1;
const SPIN_TURNS_MAX = 3;
const TAU = Math.PI * 2;
const TRIES_PER_DIE = 60;
// A square of side s turns inside a circle of diameter s√2, so dice this far apart cannot overlap whatever their angle.
const MIN_CENTRE_DISTANCE = DIE_SIZE * Math.SQRT2 + 6;
// Two uniforms per try, then the landing angle, the throw's starting column and its spin.
export const UNIFORMS_PER_DIE = TRIES_PER_DIE * 2 + 3;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Placement {
  readonly die: number;
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  readonly fromX: number;
  readonly fromY: number;
  readonly fromAngle: number;
}

const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

const isFree = (candidate: Point, others: ReadonlyArray<Point>): boolean => Array.every(others, (other) => distance(candidate, other) >= MIN_CENTRE_DISTANCE);

const nearestDistance = (candidate: Point, others: ReadonlyArray<Point>): number =>
  Array.reduce(others, Infinity, (nearest, other) => Math.min(nearest, distance(candidate, other)));

const uniformAt = (uniforms: ReadonlyArray<number>, index: number): number => uniforms[index] ?? 0.5;

const candidateAt = (uniforms: ReadonlyArray<number>, offset: number): Point => ({
  x: MARGIN + uniformAt(uniforms, offset) * (STAGE_WIDTH - 2 * MARGIN),
  y: MARGIN + uniformAt(uniforms, offset + 1) * (STAGE_HEIGHT - 2 * MARGIN),
});

const roomiest = (candidates: ReadonlyArray<Point>, others: ReadonlyArray<Point>): Point =>
  Array.reduce(candidates, { x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2 }, (best, candidate) =>
    nearestDistance(candidate, others) > nearestDistance(best, others) ? candidate : best,
  );

// The first random candidate clear of every die already on the stage; failing that, the roomiest one tried.
const landingSpot = (uniforms: ReadonlyArray<number>, offset: number, others: ReadonlyArray<Point>): Point => {
  const candidates = Array.makeBy(TRIES_PER_DIE, (index) => candidateAt(uniforms, offset + index * 2));
  return pipe(
    Array.findFirst(candidates, (candidate) => isFree(candidate, others)),
    Option.getOrElse(() => roomiest(candidates, others)),
  );
};

interface Landed {
  readonly placements: ReadonlyArray<Placement>;
  readonly occupied: ReadonlyArray<Point>;
}

// Places each rolled die at a random spot clear of the kept dice and of each other, thrown in from below the stage.
// The uniforms come from the caller, since the interface draws its randomness in a Command.
export const scatter = (dice: ReadonlyArray<number>, kept: ReadonlyArray<Point>, uniforms: ReadonlyArray<number>): ReadonlyArray<Placement> =>
  Array.reduce(dice, { placements: [], occupied: kept } as Landed, ({ placements, occupied }, die, index) => {
    const offset = index * UNIFORMS_PER_DIE;
    const spot = landingSpot(uniforms, offset, occupied);
    const throwOffset = offset + TRIES_PER_DIE * 2;
    const angle = (uniformAt(uniforms, throwOffset) - 0.5) * 0.9;
    const spinTurns = SPIN_TURNS_MIN + uniformAt(uniforms, throwOffset + 2) * (SPIN_TURNS_MAX - SPIN_TURNS_MIN);
    const placement: Placement = {
      die,
      x: spot.x,
      y: spot.y,
      angle,
      fromX: MARGIN + uniformAt(uniforms, throwOffset + 1) * (STAGE_WIDTH - 2 * MARGIN),
      fromY: STAGE_HEIGHT + DIE_SIZE,
      fromAngle: angle - spinTurns * TAU,
    };
    return { placements: [...placements, placement], occupied: [...occupied, spot] };
  }).placements;

interface Positioned extends Point {
  readonly id: number;
}

// The die under a pointer, the last drawn winning where they touch.
export const dieAt = (dice: ReadonlyArray<Positioned>, pointer: Point): Option.Option<number> =>
  pipe(
    dice,
    Array.filter((die) => Math.abs(die.x - pointer.x) <= DIE_SIZE / 2 && Math.abs(die.y - pointer.y) <= DIE_SIZE / 2),
    Array.last,
    Option.map((die) => die.id),
  );

// Half a second after the dice settle they slide into one row for each act of the line-up, the rest gathered in the disc.
export const SORT_DELAY_MS = 500;
export const SORT_MS = 450;
const ROW_LEFT = 50;
const ROW_WIDTH = 460;
const ROW_STEP_MAX = DIE_SIZE * 0.86;
const ROW_STEP_MIN = 58;
// Up to three rows sit lower and further apart than the four or more a heavy line-up makes.
const ROWS_CROWDED_FROM = 4;
const DISC_X = STAGE_WIDTH * 0.8;
const DISC_Y = STAGE_HEIGHT * 0.34;
const DISC_RADIUS = 120;
const DISC_COLUMN = 62;
const DISC_ROW = 58;
// The disc the stage draws, so the backdrop and the dice that gather in it agree.
export const DISC = { x: DISC_X, y: DISC_Y, radius: DISC_RADIUS } as const;

// Where each die goes: a row of its own for each act, left to right in the order given, and the dice outside every act gathered in the disc.
export const arrange = (rows: ReadonlyArray<ReadonlyArray<number>>, rest: ReadonlyArray<number>): ReadonlyArray<Slot> => {
  const crowded = rows.length >= ROWS_CROWDED_FROM;
  const top = crowded ? 56 : 90;
  const gap = crowded ? 84 : 92;
  const columns = rest.length > 4 ? 3 : 2;
  const discRows = Math.ceil(rest.length / columns);
  return [
    ...Array.flatMap(rows, (row, index) => {
      const step = Math.max(ROW_STEP_MIN, Math.min(ROW_STEP_MAX, ROW_WIDTH / Math.max(1, row.length)));
      return Array.map(row, (id, place): Slot => ({ id, x: ROW_LEFT + place * step, y: top + index * gap, aside: false }));
    }),
    ...Array.map(rest, (id, place): Slot => {
      const column = place % columns;
      const discRow = Math.floor(place / columns);
      const inRow = Math.min(columns, rest.length - discRow * columns);
      return { id, x: DISC_X + (column - (inRow - 1) / 2) * DISC_COLUMN, y: DISC_Y + 10 + (discRow - (discRows - 1) / 2) * DISC_ROW, aside: true };
    }),
  ];
};

const clampUnit = (value: number): number => Math.min(1, Math.max(0, value));
const easeOutCubic = (progress: number): number => 1 - (1 - progress) ** 3;
const HOP_HEIGHT = 56;

interface Placed {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  // How far through its throw the die is, from 0 in the air to 1 at rest.
  readonly progress: number;
  // How far it has slid into its place in the arrangement, from 0 to 1.
  readonly sorted: number;
  // How high it is above the table, in the hop of its throw.
  readonly height: number;
  readonly aside: boolean;
}

// Where a die is drawn at the model's clock: on its way in, arcing over the stage, at rest, or sliding into its row.
export const shownAt = (die: DieSprite, clock: number, slot: Option.Option<Slot>, arrangedAt: Option.Option<number>): Placed => {
  const progress = clampUnit((clock - die.thrownAt) / FLIGHT_MS);
  const eased = easeOutCubic(progress);
  const hop = 4 * HOP_HEIGHT * progress * (1 - progress);
  const base = {
    x: die.fromX + (die.x - die.fromX) * eased,
    y: die.fromY + (die.y - die.fromY) * eased - hop,
    angle: die.fromAngle + (die.angle - die.fromAngle) * eased,
  };
  const sorted = pipe(arrangedAt, Option.match({ onNone: () => 0, onSome: (at) => easeOutCubic(clampUnit((clock - at - SORT_DELAY_MS) / SORT_MS)) }));
  return pipe(
    slot,
    Option.match({
      onNone: (): Placed => ({ ...base, progress, sorted: 0, height: hop, aside: false }),
      onSome: (place): Placed => ({
        x: base.x + (place.x - base.x) * sorted,
        y: base.y + (place.y - base.y) * sorted,
        angle: base.angle * (1 - sorted),
        progress,
        sorted,
        height: hop * (1 - sorted),
        aside: place.aside,
      }),
    }),
  );
};
