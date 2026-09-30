// The screen's Model: the engine's state as the engine returned it, plus presentation state only.
// Presentation state is what the engine knows nothing about: sprites, selection, animation clocks and the queue of events still to replay.

import { DragAndDrop } from '@foldkit/ui'
import { Option, Schema } from 'effect'

import { type GameEvent, type RunState, startRun } from '../engine'
import { STAGE_HEIGHT, STAGE_WIDTH } from './stage'

// The engine's state is plain TypeScript; the Model must be a Schema, so the state enters it opaquely.
const isRunState = (value: unknown): value is RunState =>
  typeof value === 'object' && value !== null && 'pool' in value && 'encounter' in value && 'phase' in value

const isGameEvent = (value: unknown): value is GameEvent =>
  typeof value === 'object' && value !== null && 'type' in value

export const EngineState = Schema.declare<RunState>(isRunState)
export const EngineEvent = Schema.declare<GameEvent>(isGameEvent)

export const DieSprite = Schema.Struct({
  id: Schema.Number,
  // The number of faces, which names the die's size: 6 reads D6.
  size: Schema.Number,
  value: Schema.Number,
  // False from the moment the die is rolled until the stage has chosen where it lands.
  placed: Schema.Boolean,
  x: Schema.Number,
  y: Schema.Number,
  angle: Schema.Number,
  fromX: Schema.Number,
  fromY: Schema.Number,
  fromAngle: Schema.Number,
  // The clock reading at which the throw began.
  thrownAt: Schema.Number,
  // Set while the die's act is being scored.
  lit: Schema.Boolean,
})
export type DieSprite = typeof DieSprite.Type

// Where a die goes when the dice sort into the line-up's act rows.
export const Slot = Schema.Struct({ id: Schema.Number, x: Schema.Number, y: Schema.Number, aside: Schema.Boolean })
export type Slot = typeof Slot.Type

// What a purchase in the shop still needs from the player.
export const ShopChoice = Schema.Struct({
  ware: Schema.Number,
  need: Schema.Literals(['replaceCharm', 'copyDie', 'discardDie']),
  // The die already chosen to copy, when a full pool asks which die to discard for the copy.
  copy: Schema.optional(Schema.Number),
})
export type ShopChoice = typeof ShopChoice.Type

export const Tone = Schema.Literals(['applause', 'encore', 'ensemble', 'eclat', 'score', 'note'])
export type Tone = typeof Tone.Type

export const Floater = Schema.Struct({
  id: Schema.Number,
  x: Schema.Number,
  y: Schema.Number,
  text: Schema.String,
  tone: Tone,
  bornAt: Schema.Number,
})
export type Floater = typeof Floater.Type

export const ScoredActRow = Schema.Struct({
  act: Schema.String,
  values: Schema.Array(Schema.Number),
  applause: Schema.Number,
  encore: Schema.Number,
})
export type ScoredActRow = typeof ScoredActRow.Type

// What the screen has shown so far. It lags the engine's state while a committed turn's events replay.
export const Shown = Schema.Struct({
  turn: Schema.Number,
  turns: Schema.Number,
  rerollsLeft: Schema.Number,
  // The rerolls the encounter started with, which the dots show the rest of.
  rerolls: Schema.Number,
  goal: Schema.Number,
  score: Schema.Number,
})
export type Shown = typeof Shown.Type

export const Cascade = Schema.Struct({
  acts: Schema.Array(ScoredActRow),
  ensemble: Schema.Option(Schema.Number),
  eclat: Schema.Option(Schema.Number),
  turnScore: Schema.Option(Schema.Number),
})
export type Cascade = typeof Cascade.Type

export const Model = Schema.Struct({
  state: EngineState,
  dice: Schema.Array(DieSprite),
  selected: Schema.Array(Schema.Number),
  hovered: Schema.Option(Schema.Number),
  queue: Schema.Array(EngineEvent),
  clock: Schema.Number,
  // Replay waits until the clock reaches this.
  resumeAt: Schema.Number,
  shown: Shown,
  scoreCounter: Schema.Number,
  cascade: Cascade,
  floaters: Schema.Array(Floater),
  // The slots the dice sort into once the screen has been idle for a moment, and the clock reading at which it became idle.
  slots: Schema.Array(Slot),
  arrangedAt: Schema.Option(Schema.Number),
  nextFloaterId: Schema.Number,
  rejection: Schema.Option(Schema.String),
  // Whether the curtain has been raised on this run: the title shows until it is.
  started: Schema.Boolean,
  // The run log, written from the events replayed, and whether it is open.
  log: Schema.Array(Schema.String),
  logOpen: Schema.Boolean,
  // Charms dragged into a new order in the shop.
  dragAndDrop: DragAndDrop.Model,
  // A ware whose purchase waits for a choice: the Charm stack to replace, the die The Twins copies, or the die it discards.
  shopChoice: Schema.Option(ShopChoice),
})
export type Model = typeof Model.Type

export const emptyCascade: Cascade = { acts: [], ensemble: Option.none(), eclat: Option.none(), turnScore: Option.none() }

export const initialShown: Shown = { turn: 1, turns: 0, rerollsLeft: 0, rerolls: 0, goal: 0, score: 0 }

// A run's opening: the engine's first state and the events that led to it, still to be replayed.
export const modelForSeed = (seed: number): Model => {
  const started = startRun(seed)
  return {
    state: started.state,
    dice: [],
    selected: [],
    hovered: Option.none(),
    queue: started.events,
    clock: 0,
    resumeAt: 0,
    shown: initialShown,
    scoreCounter: 0,
    cascade: emptyCascade,
    floaters: [],
    slots: [],
    arrangedAt: Option.none(),
    nextFloaterId: 0,
    rejection: Option.none(),
    started: true,
    log: [],
    logOpen: false,
    dragAndDrop: DragAndDrop.init({ id: 'charms', orientation: 'Horizontal' }),
    shopChoice: Option.none(),
  }
}

export const STAGE_CENTRE = { x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2 }
