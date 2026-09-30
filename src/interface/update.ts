// The screen's update: player input becomes engine actions, and the engine's answers become events to replay.
// The Model holds no rule. A refused action leaves the engine's state as it was and only shows the refusal.

import { Array, Match, Option, Schema, pipe } from 'effect'
import { Subscription, type Update } from 'foldkit'
import { modifyFields } from 'foldkit/struct'

import { apply, type Action, type Rejection } from '../engine'
import { DrawSeed } from './command'
import { Message } from './message'
import { modelForSeed, type DieSprite, type Model } from './model'
import { advanceClock, hasLanded, isAnimating, isIdle, replayNext } from './playback'
import { dieAt } from './stage'

export const Flags = Schema.Struct({ seed: Schema.Number })
export type Flags = typeof Flags.Type

export const init = (flags: Flags): Update.Return<Model, Message> => ({ model: modelForSeed(flags.seed) })

const rejectionText = (reason: Rejection): string =>
  Match.value(reason).pipe(
    Match.withReturnType<string>(),
    Match.when('outOfPhase', () => 'The encounter is over.'),
    Match.when('noRerollsLeft', () => 'No rerolls left in this encounter.'),
    Match.when('noDiceChosen', () => 'Choose the dice to reroll first.'),
    Match.when('dieNotInPool', () => 'That die is not in the pool.'),
    Match.when('dieChosenTwice', () => 'A die was chosen twice.'),
    Match.exhaustive,
  )

// Sends one action to the engine and queues the events it answers with, or keeps the refusal to show.
const perform = (model: Model, action: Action): Model => {
  const step = apply(model.state, action)
  return Match.value(step).pipe(
    Match.discriminatorsExhaustive('kind')({
      applied: applied =>
        modifyFields(model, {
          state: () => applied.state,
          queue: queue => [...queue, ...applied.events],
          selected: () => [],
          rejection: () => Option.none(),
        }),
      rejected: rejected => modifyFields(model, { rejection: () => Option.some(rejectionText(rejected.reason)) }),
    }),
  )
}

const landedDice = (model: Model): ReadonlyArray<DieSprite> => Array.filter(model.dice, die => hasLanded(model, die))

const toggleDie = (model: Model, die: number): Model =>
  isIdle(model)
    ? modifyFields(model, {
        selected: selected => (Array.contains(selected, die) ? Array.filter(selected, other => other !== die) : [...selected, die]),
        rejection: () => Option.none(),
      })
    : model

export const update = (model: Model, message: Message): Update.Return<Model, Message> =>
  Message.match<Update.Return<Model, Message>>(message, {
    TickedFrame: ({ deltaTime }) => replayNext(advanceClock(model, deltaTime)),

    ClickedStage: ({ x, y }) =>
      pipe(
        dieAt(landedDice(model), { x, y }),
        Option.match({ onNone: () => ({ model }), onSome: die => ({ model: toggleDie(model, die) }) }),
      ),

    MovedPointerOverStage: ({ x, y }) => ({
      model: modifyFields(model, { hovered: () => dieAt(landedDice(model), { x, y }) }),
    }),

    ToggledDie: ({ die }) => ({ model: toggleDie(model, die) }),

    ClickedReroll: () => ({
      model: isIdle(model) ? perform(model, { type: 'reroll', dice: model.selected }) : model,
    }),

    ClickedCommit: () => ({ model: isIdle(model) ? perform(model, { type: 'commit' }) : model }),

    ClickedNewRun: () => ({ model, commands: [DrawSeed()] }),

    CompletedDrawSeed: ({ seed }) => ({ model: modelForSeed(seed) }),

    CompletedPlaceDice: ({ placements }) => ({
      model: modifyFields(model, {
        dice: Array.map(die =>
          pipe(
            Array.findFirst(placements, placement => placement.die === die.id),
            Option.match({
              onNone: () => die,
              onSome: (placement): DieSprite => ({
                ...die,
                x: placement.x,
                y: placement.y,
                angle: placement.angle,
                fromX: placement.fromX,
                fromY: placement.fromY,
                fromAngle: placement.fromAngle,
                placed: true,
                thrownAt: model.clock,
              }),
            }),
          ),
        ),
      }),
    }),
  })

export const subscriptions = Subscription.make<Model, Message>()(_entry => ({
  frame: Subscription.animationFrame({
    isActive: isAnimating,
    toMessage: deltaTime => Message.TickedFrame({ deltaTime }),
  }),
}))
