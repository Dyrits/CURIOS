// The stage as a picture: a pure function from the Model to canvas shapes.
// Foldkit's canvas is declarative, so an animation is nothing more than the same function at a later clock.

import { Array, Option, pipe } from 'effect'
import { Canvas } from 'foldkit'

import { FLOATER_LIFE_MS } from './playback'
import type { DieSprite, Floater, Model, Tone } from './model'
import { DIE_SIZE, FLIGHT_MS, STAGE_HEIGHT, STAGE_WIDTH } from './stage'

export const PALETTE = {
  paper: '#ECE3CB',
  paperDeep: '#E1D3AE',
  paperDeeper: '#D6C59A',
  ink: '#000000',
  red: '#D52B1E',
  yellow: '#F2B705',
  blue: '#1C3F9C',
  violet: '#6B3D99',
  green: '#2E7A4E',
  grey: '#72695A',
} as const

// Act rows of the previewed line-up take these colours in order.
export const ACT_COLOURS: ReadonlyArray<string> = [PALETTE.red, PALETTE.blue, PALETTE.violet, PALETTE.green]

const FONT = '"Futura", "Futura PT", "Century Gothic", "Avenir Next", "Trebuchet MS", sans-serif'
const HALF = DIE_SIZE / 2
const CORNER = 18
const SELECTED_LIFT = 16
const HOP_HEIGHT = 70
const NUMERAL_VISIBLE_FROM = 0.8
const FLOATER_RISE = 70
const FLOATER_FADE_FROM = 0.65
const FLOATER_INSET_X = 90
const FLOATER_INSET_Y = 60

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value))

const roundedSquare = (fill: string, stroke: string, lineWidth: number): Canvas.Shape =>
  Canvas.Path({
    instructions: [
      Canvas.MoveTo({ x: -HALF + CORNER, y: -HALF }),
      Canvas.LineTo({ x: HALF - CORNER, y: -HALF }),
      Canvas.QuadTo({ cpx: HALF, cpy: -HALF, x: HALF, y: -HALF + CORNER }),
      Canvas.LineTo({ x: HALF, y: HALF - CORNER }),
      Canvas.QuadTo({ cpx: HALF, cpy: HALF, x: HALF - CORNER, y: HALF }),
      Canvas.LineTo({ x: -HALF + CORNER, y: HALF }),
      Canvas.QuadTo({ cpx: -HALF, cpy: HALF, x: -HALF, y: HALF - CORNER }),
      Canvas.LineTo({ x: -HALF, y: -HALF + CORNER }),
      Canvas.QuadTo({ cpx: -HALF, cpy: -HALF, x: -HALF + CORNER, y: -HALF }),
      Canvas.Close(),
    ],
    fill,
    stroke,
    lineWidth,
  })

const backdrop: ReadonlyArray<Canvas.Shape> = [
  Canvas.Rect({ x: 0, y: 0, width: STAGE_WIDTH, height: STAGE_HEIGHT, fill: PALETTE.paperDeep }),
  Canvas.Circle({ x: 990, y: 170, radius: 210, fill: PALETTE.paperDeeper }),
  Canvas.Circle({ x: 990, y: 170, radius: 210, stroke: PALETTE.ink, lineWidth: 2 }),
  Canvas.Path({
    instructions: [
      Canvas.MoveTo({ x: 70, y: STAGE_HEIGHT - 40 }),
      Canvas.LineTo({ x: 190, y: STAGE_HEIGHT - 40 }),
      Canvas.LineTo({ x: 130, y: STAGE_HEIGHT - 130 }),
      Canvas.Close(),
    ],
    fill: PALETTE.red,
  }),
  Canvas.Path({
    instructions: [Canvas.MoveTo({ x: 0, y: 60 }), Canvas.LineTo({ x: STAGE_WIDTH, y: 20 })],
    stroke: PALETTE.ink,
    lineWidth: 3,
  }),
]

interface Placed {
  readonly x: number
  readonly y: number
  readonly angle: number
  // How far through its throw the die is, from 0 in the air to 1 at rest.
  readonly progress: number
}

const easeOutCubic = (progress: number): number => 1 - Math.pow(1 - progress, 3)

// Where a die is drawn at the model's clock: on its way in, arcing over the stage, or at rest.
export const placedAt = (die: DieSprite, clock: number): Placed => {
  const progress = clamp((clock - die.thrownAt) / FLIGHT_MS, 0, 1)
  const eased = easeOutCubic(progress)
  return {
    x: die.fromX + (die.x - die.fromX) * eased,
    y: die.fromY + (die.y - die.fromY) * eased - 4 * HOP_HEIGHT * progress * (1 - progress),
    angle: die.fromAngle + (die.angle - die.fromAngle) * eased,
    progress,
  }
}

const dieShapes = (model: Model, ringOf: (id: number) => Option.Option<string>, die: DieSprite): ReadonlyArray<Canvas.Shape> => {
  const at = placedAt(die, model.clock)
  const isSelected = Array.contains(model.selected, die.id)
  const isHovered = Option.contains(model.hovered, die.id)
  const lift = isSelected ? SELECTED_LIFT : 0
  const body = die.lit ? PALETTE.yellow : isSelected ? '#F6E7A6' : PALETTE.paper
  const outline = isSelected ? PALETTE.blue : isHovered ? PALETTE.blue : PALETTE.ink
  const numeral: ReadonlyArray<Canvas.Shape> =
    at.progress >= NUMERAL_VISIBLE_FROM
      ? [
          Canvas.Text({
            x: 0,
            y: 4,
            content: `${die.value}`,
            font: `700 ${die.value >= 10 ? 46 : 58}px ${FONT}`,
            fill: PALETTE.ink,
            align: 'Center',
            baseline: 'Middle',
          }),
          Canvas.Text({
            x: HALF - 12,
            y: HALF - 9,
            content: `D${die.size}`,
            font: `700 15px ${FONT}`,
            fill: PALETTE.grey,
            align: 'Right',
            baseline: 'Bottom',
          }),
        ]
      : []
  const ring = pipe(
    ringOf(die.id),
    Option.match({
      onNone: (): ReadonlyArray<Canvas.Shape> => [],
      onSome: (colour): ReadonlyArray<Canvas.Shape> => [
        Canvas.Circle({ x: at.x, y: at.y - lift, radius: HALF * 1.06 + 12, stroke: colour, lineWidth: 7 }),
      ],
    }),
  )
  return [
    Canvas.Group({
      translate: { x: at.x + 8, y: at.y + 10 },
      rotate: at.angle,
      opacity: 0.22,
      shapes: [roundedSquare(PALETTE.ink, PALETTE.ink, 0)],
    }),
    ...ring,
    Canvas.Group({
      translate: { x: at.x, y: at.y - lift },
      rotate: at.angle,
      shapes: [roundedSquare(body, outline, isSelected || isHovered ? 7 : 5), ...numeral],
    }),
  ]
}

const toneFill = (tone: Tone): string =>
  tone === 'applause' ? PALETTE.yellow : tone === 'encore' ? PALETTE.red : tone === 'ensemble' || tone === 'eclat' ? PALETTE.blue : PALETTE.paper

const toneSize = (tone: Tone): number => (tone === 'score' ? 72 : tone === 'note' ? 34 : 46)

const floaterShape = (clock: number, floater: Floater): Canvas.Shape => {
  const age = clamp((clock - floater.bornAt) / FLOATER_LIFE_MS, 0, 1)
  const fade = age < FLOATER_FADE_FROM ? 1 : 1 - (age - FLOATER_FADE_FROM) / (1 - FLOATER_FADE_FROM)
  const at = {
    x: clamp(floater.x, FLOATER_INSET_X, STAGE_WIDTH - FLOATER_INSET_X),
    y: clamp(floater.y - FLOATER_RISE * age, FLOATER_INSET_Y, STAGE_HEIGHT - FLOATER_INSET_Y),
    content: floater.text,
    font: `700 ${toneSize(floater.tone)}px ${FONT}`,
    align: 'Center',
    baseline: 'Middle',
  } as const
  return Canvas.Group({
    opacity: fade,
    shapes: [
      Canvas.Text({ ...at, stroke: PALETTE.ink, lineWidth: 9 }),
      Canvas.Text({ ...at, fill: toneFill(floater.tone) }),
    ],
  })
}

export const stageShapes = (model: Model, ringOf: (id: number) => Option.Option<string>): ReadonlyArray<Canvas.Shape> => [
  ...backdrop,
  ...pipe(
    model.dice,
    Array.filter(die => die.placed),
    Array.flatMap(die => dieShapes(model, ringOf, die)),
  ),
  ...Array.map(model.floaters, floater => floaterShape(model.clock, floater)),
]
