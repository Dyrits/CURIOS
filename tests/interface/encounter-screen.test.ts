// The encounter screen against the real engine: input becomes engine actions, and the screen shows what the engine's events say.
// Every test runs the screen's update with no DOM and no canvas.
// The first two use Foldkit's story steps, which make the opening's Commands explicit; the rest run the Commands for real, as the runtime would, and let frames pass.

import { Array, Effect, Option } from 'effect'
import { Command, given, message, model, story } from 'foldkit/story'
import { describe, expect, test } from 'vitest'

import { PlaceDice } from '../../src/interface/command'
import { Message } from '../../src/interface/message'
import { modelForSeed, type Model } from '../../src/interface/model'
import { isIdle } from '../../src/interface/playback'
import { scatter } from '../../src/interface/stage'
import { update } from '../../src/interface/update'

const SEED = 7
const FRAME_MS = 32

// Sends a Message, then feeds back the result of every Command it asks for, as the runtime does.
const dispatch = (screen: Model, sent: Message): Model => {
  const result = update(screen, sent)
  return Array.reduce(result.commands ?? [], result.model, (current, command) =>
    // The Command's Effect resolves to one of this screen's Messages.
    dispatch(current, Effect.runSync(command.effect) as Message),
  )
}

const afterFrames = (screen: Model, count: number): Model =>
  Array.reduce(Array.makeBy(count, () => Message.TickedFrame({ deltaTime: FRAME_MS })), screen, dispatch)

const settled = (screen: Model): Model => afterFrames(screen, 400)

const openedWith = (seed: number): Model => settled(modelForSeed(seed))

const opened = (): Model => openedWith(SEED)

const spotOf = (screen: Model, die: number) => {
  const sprite = Array.findFirst(screen.dice, candidate => candidate.id === die)
  return Option.getOrThrow(sprite)
}

describe('opening a run', () => {
  test('replays the engine opening and lands the four dice before the player may act', () => {
    const uniforms = Array.makeBy(800, index => ((index * 37) % 101) / 101)
    story(
      update,
      given(modelForSeed(SEED)),
      // runStarted, encounterStarted, turnStarted, diceRolled
      ...Array.makeBy(4, () => message(Message.TickedFrame({ deltaTime: FRAME_MS }))),
      Command.expectHas(PlaceDice),
      Command.resolve(PlaceDice, Message.CompletedPlaceDice({ placements: scatter([1, 2, 3, 4], [], uniforms) })),
      // A throw takes 700 ms to land.
      ...Array.makeBy(24, () => message(Message.TickedFrame({ deltaTime: FRAME_MS }))),
      model(screen => {
        expect(isIdle(screen)).toBe(true)
        expect(screen.dice).toHaveLength(4)
        expect(screen.shown.goal).toBe(screen.state.encounter.goal)
        expect(screen.shown.rerollsLeft).toBe(screen.state.encounter.rerollsLeft)
      }),
    )
  })

  test('shows each die with the value the engine rolled, never one of its own', () => {
    const screen = opened()
    const engineValues = screen.state.pool.map(die => die.faces[die.showing]?.value)
    expect(screen.dice.map(die => die.value)).toEqual(engineValues)
  })

  test('lands the dice without overlapping, whatever the seed', () => {
    const overlapping = Array.makeBy(40, seed => openedWith(seed + 1)).filter(screen =>
      Array.some(screen.dice, (die, index) =>
        Array.some(screen.dice, (other, otherIndex) => index < otherIndex && Math.hypot(die.x - other.x, die.y - other.y) < 100),
      ),
    )
    expect(overlapping).toHaveLength(0)
  })
})

describe('choosing dice and rerolling', () => {
  test('sends a reroll of the chosen dice to the engine and spends one reroll', () => {
    const start = opened()
    const chosen = dispatch(dispatch(start, Message.ToggledDie({ die: 2 })), Message.ToggledDie({ die: 3 }))
    const rerolled = dispatch(chosen, Message.ClickedReroll())
    expect(rerolled.state.encounter.rerollsLeft).toBe(start.state.encounter.rerollsLeft - 1)
    expect(rerolled.selected).toEqual([])
    expect(rerolled.queue.map(event => event.type)).toEqual(['rerollSpent', 'diceRolled'])

    const landed = settled(rerolled)
    expect(isIdle(landed)).toBe(true)
    expect(landed.shown.rerollsLeft).toBe(start.state.encounter.rerollsLeft - 1)
  })

  test('keeps the dice that were not rerolled exactly where they lay', () => {
    const start = opened()
    const rerolled = settled(dispatch(dispatch(start, Message.ToggledDie({ die: 2 })), Message.ClickedReroll()))
    for (const die of [1, 3, 4]) {
      expect(spotOf(rerolled, die)).toMatchObject({ x: spotOf(start, die).x, y: spotOf(start, die).y })
    }
  })

  test('lands a rerolled die clear of the dice that stayed', () => {
    const start = opened()
    const rerolled = settled(dispatch(dispatch(start, Message.ToggledDie({ die: 2 })), Message.ClickedReroll()))
    const moved = spotOf(rerolled, 2)
    for (const die of [1, 3, 4]) {
      const kept = spotOf(rerolled, die)
      expect(Math.hypot(moved.x - kept.x, moved.y - kept.y)).toBeGreaterThanOrEqual(100)
    }
  })

  test('leaves the engine untouched when a reroll names no dice, and says why', () => {
    const start = opened()
    const refused = dispatch(start, Message.ClickedReroll())
    expect(refused.state).toBe(start.state)
    expect(Option.isSome(refused.rejection)).toBe(true)
  })

  test('ignores input while the turn is still being replayed', () => {
    const start = opened()
    const rerolling = dispatch(dispatch(start, Message.ToggledDie({ die: 1 })), Message.ClickedReroll())
    const meanwhile = [Message.ToggledDie({ die: 2 }), Message.ClickedReroll(), Message.ClickedCommit()].reduce(dispatch, rerolling)
    expect(meanwhile.selected).toEqual([])
    expect(Option.isNone(meanwhile.rejection)).toBe(true)
    expect(meanwhile.state.encounter.turn).toBe(start.state.encounter.turn)
    expect(meanwhile.state.encounter.rerollsLeft).toBe(start.state.encounter.rerollsLeft - 1)
  })
})

describe('committing a turn', () => {
  test('moves the score and the goal bar to the score the engine reports, not one the screen computed', () => {
    const start = opened()
    const committed = settled(dispatch(start, Message.ClickedCommit()))
    expect(committed.shown.score).toBe(committed.state.encounter.score)
    expect(Math.round(committed.scoreCounter)).toBe(committed.state.encounter.score)
    expect(Option.isSome(committed.cascade.turnScore) || committed.cascade.acts.length === 0).toBe(true)
    expect(committed.shown.turn).toBe(committed.state.encounter.turn)
  })

  test('replays one act row per act the engine scored, with the engine numbers', () => {
    const start = opened()
    const committed = dispatch(start, Message.ClickedCommit())
    const scored = committed.queue.flatMap(event => (event.type === 'actScored' ? [event] : []))
    const midway = afterFrames(committed, 80)
    expect(midway.cascade.acts.length).toBeGreaterThan(0)
    expect(midway.cascade.acts.map(row => [row.applause, row.encore])).toEqual(
      scored.slice(0, midway.cascade.acts.length).map(event => [event.applause, event.encore]),
    )
  })

  test('offers a new run once the encounter is over', () => {
    const played = Array.reduce(Array.makeBy(6, () => Message.ClickedCommit()), opened(), (screen, commit) =>
      settled(dispatch(settled(screen), commit)),
    )
    expect(played.shown.outcome).not.toBe('performing')
    expect(played.state.phase.kind).not.toBe('encounter')
    const again = dispatch(played, Message.ClickedNewRun())
    expect(again.shown.outcome).toBe('performing')
  })
})
