// The interface's side effects: drawing the randomness that only presentation needs.
// The engine's own randomness stays inside its state, so a run replays from its seed however the dice happened to land on the stage.

import { Array, Effect, Random, Schema } from 'effect'
import { Command } from 'foldkit'

import { Message } from './message'
import { UNIFORMS_PER_DIE, scatter } from './stage'

const Point = Schema.Struct({ x: Schema.Number, y: Schema.Number })

export const PlaceDice = Command.define('PlaceDice', {
  args: { dice: Schema.Array(Schema.Number), kept: Schema.Array(Point) },
  messages: [Message.CompletedPlaceDice],
  execute: ({ dice, kept }) =>
    Effect.gen(function* () {
      const uniforms = yield* Effect.all(Array.makeBy(dice.length * UNIFORMS_PER_DIE, () => Random.next))
      return Message.CompletedPlaceDice({ placements: scatter(dice, kept, uniforms) })
    }),
})

export const DrawSeed = Command.define('DrawSeed', {
  messages: [Message.CompletedDrawSeed],
  execute: Effect.gen(function* () {
    const seed = yield* Random.nextIntBetween(1, 2 ** 31 - 1)
    return Message.CompletedDrawSeed({ seed })
  }),
})
