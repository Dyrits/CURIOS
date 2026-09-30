// The stage's geometry: where dice may land, and which die a pointer touches.
// Pure functions over numbers, so the landing rules are testable without a canvas or a runtime.

import { Array, Option, pipe } from 'effect'

export const STAGE_WIDTH = 1200
export const STAGE_HEIGHT = 520
export const DIE_SIZE = 100
export const FLIGHT_MS = 700

const MARGIN = 90
const SPIN_TURNS_MIN = 1
const SPIN_TURNS_MAX = 3
const TAU = Math.PI * 2
const TRIES_PER_DIE = 60
// A square of side s turns inside a circle of diameter s√2, so dice this far apart cannot overlap whatever their angle.
export const MIN_CENTRE_DISTANCE = DIE_SIZE * Math.SQRT2 + 6
// Two uniforms per try, then the landing angle, the throw's starting column and its spin.
export const UNIFORMS_PER_DIE = TRIES_PER_DIE * 2 + 3

export interface Point {
  readonly x: number
  readonly y: number
}

export interface Placement {
  readonly die: number
  readonly x: number
  readonly y: number
  readonly angle: number
  readonly fromX: number
  readonly fromY: number
  readonly fromAngle: number
}

const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y)

const isFree = (candidate: Point, others: ReadonlyArray<Point>): boolean =>
  Array.every(others, other => distance(candidate, other) >= MIN_CENTRE_DISTANCE)

const nearestDistance = (candidate: Point, others: ReadonlyArray<Point>): number =>
  Array.reduce(others, Infinity, (nearest, other) => Math.min(nearest, distance(candidate, other)))

const uniformAt = (uniforms: ReadonlyArray<number>, index: number): number => uniforms[index] ?? 0.5

const candidateAt = (uniforms: ReadonlyArray<number>, offset: number): Point => ({
  x: MARGIN + uniformAt(uniforms, offset) * (STAGE_WIDTH - 2 * MARGIN),
  y: MARGIN + uniformAt(uniforms, offset + 1) * (STAGE_HEIGHT - 2 * MARGIN),
})

const roomiest = (candidates: ReadonlyArray<Point>, others: ReadonlyArray<Point>): Point =>
  Array.reduce(candidates, { x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2 }, (best, candidate) =>
    nearestDistance(candidate, others) > nearestDistance(best, others) ? candidate : best,
  )

// The first random candidate clear of every die already on the stage; failing that, the roomiest one tried.
const landingSpot = (uniforms: ReadonlyArray<number>, offset: number, others: ReadonlyArray<Point>): Point => {
  const candidates = Array.makeBy(TRIES_PER_DIE, index => candidateAt(uniforms, offset + index * 2))
  return pipe(
    Array.findFirst(candidates, candidate => isFree(candidate, others)),
    Option.getOrElse(() => roomiest(candidates, others)),
  )
}

interface Landed {
  readonly placements: ReadonlyArray<Placement>
  readonly occupied: ReadonlyArray<Point>
}

// Places each rolled die at a random spot clear of the kept dice and of each other, thrown in from below the stage.
// The uniforms come from the caller, since the interface draws its randomness in a Command.
export const scatter = (
  dice: ReadonlyArray<number>,
  kept: ReadonlyArray<Point>,
  uniforms: ReadonlyArray<number>,
): ReadonlyArray<Placement> =>
  Array.reduce(dice, { placements: [], occupied: kept } as Landed, ({ placements, occupied }, die, index) => {
    const offset = index * UNIFORMS_PER_DIE
    const spot = landingSpot(uniforms, offset, occupied)
    const throwOffset = offset + TRIES_PER_DIE * 2
    const angle = (uniformAt(uniforms, throwOffset) - 0.5) * 0.9
    const spinTurns = SPIN_TURNS_MIN + uniformAt(uniforms, throwOffset + 2) * (SPIN_TURNS_MAX - SPIN_TURNS_MIN)
    const placement: Placement = {
      die,
      x: spot.x,
      y: spot.y,
      angle,
      fromX: MARGIN + uniformAt(uniforms, throwOffset + 1) * (STAGE_WIDTH - 2 * MARGIN),
      fromY: STAGE_HEIGHT + DIE_SIZE,
      fromAngle: angle - spinTurns * TAU,
    }
    return { placements: [...placements, placement], occupied: [...occupied, spot] }
  }).placements

interface Positioned extends Point {
  readonly id: number
}

// The die under a pointer, the last drawn winning where they touch.
export const dieAt = (dice: ReadonlyArray<Positioned>, pointer: Point): Option.Option<number> =>
  pipe(
    dice,
    Array.filter(die => Math.abs(die.x - pointer.x) <= DIE_SIZE / 2 && Math.abs(die.y - pointer.y) <= DIE_SIZE / 2),
    Array.last,
    Option.map(die => die.id),
  )
