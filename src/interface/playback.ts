// Replays the engine's events on the screen, one at a time, at the pace of an animation.
// The engine returns a whole turn at once; this module is what turns those events into things the player watches.
// Every number shown here is read from an event, never recomputed from the rules.

import { Array, Match, Option, pipe } from 'effect'
import type { Update } from 'foldkit'
import { modifyFields } from 'foldkit/struct'

import type { GameEvent } from '../engine'
import { PlaceDice } from './command'
import type { Message } from './message'
import { emptyCascade, STAGE_CENTRE, type DieSprite, type Model, type Tone } from './model'
import { FLIGHT_MS } from './stage'

export const MAX_FRAME_MS = 32
const ACT_MS = 700
const ENSEMBLE_MS = 550
const TURN_SCORED_MS = 950
export const FLOATER_LIFE_MS = 1300
const COUNTER_HALF_LIFE_MS = 110
const COUNTER_SNAP = 0.5

const isThrown = (model: Model, die: DieSprite): boolean => model.clock < die.thrownAt + FLIGHT_MS

export const hasLanded = (model: Model, die: DieSprite): boolean => die.placed && !isThrown(model, die)

const isSettled = (model: Model): boolean =>
  model.clock >= model.resumeAt && Array.every(model.dice, die => hasLanded(model, die))

// Nothing is being replayed or thrown: the player may act.
export const isIdle = (model: Model): boolean => Array.isReadonlyArrayEmpty(model.queue) && isSettled(model)

// The animation loop runs only while something moves, so a resting screen costs nothing.
export const isAnimating = (model: Model): boolean =>
  !isIdle(model) ||
  Array.isReadonlyArrayNonEmpty(model.floaters) ||
  Math.abs(model.shown.score - model.scoreCounter) > COUNTER_SNAP

const followScore = (counter: number, target: number, deltaTime: number): number => {
  const gap = target - counter
  return Math.abs(gap) <= COUNTER_SNAP ? target : counter + gap * (1 - Math.pow(0.5, deltaTime / COUNTER_HALF_LIFE_MS))
}

export const advanceClock = (model: Model, deltaTime: number): Model => {
  const clock = model.clock + Math.min(deltaTime, MAX_FRAME_MS)
  return modifyFields(model, {
    clock: () => clock,
    scoreCounter: counter => followScore(counter, model.shown.score, Math.min(deltaTime, MAX_FRAME_MS)),
    floaters: Array.filter(floater => clock - floater.bornAt < FLOATER_LIFE_MS),
  })
}

const canReplay = (model: Model): boolean => Array.isReadonlyArrayNonEmpty(model.queue) && isSettled(model)

const float = (model: Model, x: number, y: number, text: string, tone: Tone): Model =>
  modifyFields(model, {
    floaters: Array.append({ id: model.nextFloaterId, x, y, text, tone, bornAt: model.clock }),
    nextFloaterId: id => id + 1,
  })

const holdFor = (model: Model, milliseconds: number): Model =>
  modifyFields(model, { resumeAt: () => model.clock + milliseconds })

const centroid = (model: Model, ids: ReadonlyArray<number>): { readonly x: number; readonly y: number } => {
  const dice = Array.filter(model.dice, die => Array.contains(ids, die.id))
  return Array.isReadonlyArrayNonEmpty(dice)
    ? {
        x: Array.reduce(dice, 0, (sum, die) => sum + die.x) / dice.length,
        y: Array.reduce(dice, 0, (sum, die) => sum + die.y) / dice.length,
      }
    : STAGE_CENTRE
}

const spriteFor = (model: Model, id: number, value: number): DieSprite => {
  const known = Array.findFirst(model.dice, die => die.id === id)
  const faces = pipe(
    Array.findFirst(model.state.pool, die => die.id === id),
    Option.match({ onNone: () => 6, onSome: die => die.faces.length }),
  )
  return pipe(
    known,
    Option.match({
      onNone: (): DieSprite => ({
        id,
        size: faces,
        value,
        placed: false,
        x: STAGE_CENTRE.x,
        y: STAGE_CENTRE.y,
        angle: 0,
        fromX: STAGE_CENTRE.x,
        fromY: STAGE_CENTRE.y,
        fromAngle: 0,
        thrownAt: model.clock,
        lit: false,
      }),
      onSome: (die): DieSprite => modifyFields(die, { value: () => value, placed: () => false, lit: () => false }),
    }),
  )
}

const rollDice = (model: Model, rolls: ReadonlyArray<{ readonly die: number; readonly value: number }>): Update.Return<Model, Message> => {
  const rolledIds = Array.map(rolls, roll => roll.die)
  const rolled = Array.map(rolls, roll => spriteFor(model, roll.die, roll.value))
  const kept = Array.filter(model.dice, die => !Array.contains(rolledIds, die.id))
  const nextModel = modifyFields(model, { dice: () => [...kept, ...rolled] })
  return {
    model: nextModel,
    commands: [PlaceDice({ dice: rolledIds, kept: Array.map(kept, die => ({ x: die.x, y: die.y })) })],
  }
}

const playEvent = (model: Model, event: GameEvent): Update.Return<Model, Message> =>
  Match.value(event).pipe(
    Match.discriminatorsExhaustive('type')({
      runStarted: () => ({ model }),
      encounterStarted: ({ goal, turns, rerolls }) => ({
        model: modifyFields(model, {
          shown: shown => ({ ...shown, goal, turns, rerollsLeft: rerolls, turn: 1 }),
        }),
      }),
      turnStarted: ({ turn }) => ({
        model: modifyFields(model, {
          shown: shown => ({ ...shown, turn }),
          cascade: () => emptyCascade,
          selected: () => [],
          dice: Array.map(die => modifyFields(die, { lit: () => false })),
        }),
      }),
      diceRolled: ({ rolls }) => rollDice(model, rolls),
      rerollSpent: ({ rerollsLeft }) => ({
        model: modifyFields(model, { shown: shown => ({ ...shown, rerollsLeft }) }),
      }),
      actScored: ({ act, dice, applause, encore }) => {
        const ids = Array.map(dice, actDie => actDie.die)
        const middle = centroid(model, ids)
        const row = { act, values: Array.map(dice, actDie => actDie.value), applause, encore }
        const lit = modifyFields(model, {
          dice: Array.map(die => (Array.contains(ids, die.id) ? modifyFields(die, { lit: () => true }) : die)),
          cascade: cascade => ({ ...cascade, acts: [...cascade.acts, row] }),
        })
        const withApplause = float(lit, middle.x - 46, middle.y - 76, `+${applause}`, 'applause')
        return { model: holdFor(float(withApplause, middle.x + 46, middle.y - 76, `×${encore}`, 'encore'), ACT_MS) }
      },
      ensembleCounted: ({ ensemble }) => ({
        model: holdFor(
          float(
            modifyFields(model, { cascade: cascade => ({ ...cascade, ensemble: Option.some(ensemble) }) }),
            STAGE_CENTRE.x,
            STAGE_CENTRE.y - 70,
            `×${ensemble}`,
            'ensemble',
          ),
          ENSEMBLE_MS,
        ),
      }),
      turnScored: ({ score, encounterScore }) => ({
        model: holdFor(
          float(
            modifyFields(model, {
              cascade: cascade => ({ ...cascade, turnScore: Option.some(score) }),
              shown: shown => ({ ...shown, score: encounterScore }),
            }),
            STAGE_CENTRE.x,
            STAGE_CENTRE.y + 10,
            `+${score}`,
            'score',
          ),
          TURN_SCORED_MS,
        ),
      }),
      encounterWon: () => ({ model: modifyFields(model, { shown: shown => ({ ...shown, outcome: 'cleared' }) }) }),
      encounterLost: () => ({ model: modifyFields(model, { shown: shown => ({ ...shown, outcome: 'missed' }) }) }),
      defeat: () => ({ model }),
    }),
  )

// Replays the next queued event once the previous one has had its time.
export const replayNext = (model: Model): Update.Return<Model, Message> =>
  canReplay(model)
    ? pipe(
        Array.head(model.queue),
        Option.match({
          onNone: () => ({ model }),
          onSome: event => playEvent(modifyFields(model, { queue: Array.drop(1) }), event),
        }),
      )
    : { model }
