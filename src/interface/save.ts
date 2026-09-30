// Saving a run: its seed and the actions the player took, which the deterministic engine replays to the same state.
// A saved run holds no state of its own, so a save can never disagree with the rules: it either replays or it is discarded.

import { Option } from 'effect'

import { apply, startRun, type Action, type RunState } from '../engine'

export const SAVE_KEY = 'curios.run'

// Bumped when the engine's rules change in a way that makes old actions mean something else.
export const SAVE_VERSION = 1

export interface Save {
  readonly version: number
  readonly seed: number
  readonly actions: ReadonlyArray<Action>
}

export const encodeSave = (seed: number, actions: ReadonlyArray<Action>): string => JSON.stringify({ version: SAVE_VERSION, seed, actions })

const isAction = (value: unknown): value is Action =>
  typeof value === 'object' && value !== null && typeof (value as { type?: unknown }).type === 'string'

// A save read back, or none when the text is not a save of this version.
export const decodeSave = (stored: Option.Option<string>): Option.Option<Save> =>
  Option.flatMap(stored, text => {
    try {
      const read: unknown = JSON.parse(text)
      if (typeof read !== 'object' || read === null) return Option.none()
      const { version, seed, actions } = read as Record<string, unknown>
      if (version !== SAVE_VERSION || typeof seed !== 'number' || !Number.isInteger(seed) || !Array.isArray(actions) || !actions.every(isAction)) return Option.none()
      return Option.some({ version, seed, actions })
    } catch {
      return Option.none()
    }
  })

export interface Resumed {
  readonly state: RunState
  readonly actions: ReadonlyArray<Action>
}

// Replays a save through the engine; none when the engine refuses an action, which means the save no longer fits the rules.
export const resume = (save: Save): Option.Option<Resumed> => {
  let state = startRun(save.seed).state
  for (const action of save.actions) {
    const step = apply(state, action)
    if (step.kind === 'rejected') return Option.none()
    state = step.state
  }
  return Option.some({ state, actions: save.actions })
}
