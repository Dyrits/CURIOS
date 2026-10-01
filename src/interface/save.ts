// Saving a run: its seed, its tuning table and the actions the player took, which the deterministic engine replays to the same state.
// A saved run holds no state of its own, so a save can never disagree with the rules: it either replays or it is discarded.

import { Option } from "effect";

import { type Action, apply, defaultTuning, type RunState, startRun, type Tuning } from "../engine";

export const SAVE_KEY = "curios.run";

// Bumped when the engine's rules change in a way that makes old actions mean something else.
export const SAVE_VERSION = 2;

interface Save {
  readonly version: number;
  readonly seed: number;
  // The tuning table the run started with, so a change to the defaults cannot change an old run.
  readonly tuning: Tuning;
  readonly actions: ReadonlyArray<Action>;
}

export const encodeSave = (seed: number, actions: ReadonlyArray<Action>, tuning: Tuning = defaultTuning()): string =>
  JSON.stringify({ version: SAVE_VERSION, seed, tuning, actions });

export const isAction = (value: unknown): value is Action =>
  typeof value === "object" && value !== null && typeof (value as { type?: unknown }).type === "string";

// A save read back, or none when the text is not a save of this version.
export const decodeSave = (stored: Option.Option<string>): Option.Option<Save> =>
  Option.flatMap(stored, (text) => {
    try {
      const read: unknown = JSON.parse(text);
      if (typeof read !== "object" || read === null) return Option.none();
      const { version, seed, tuning, actions } = read as Record<string, unknown>;
      if (version !== SAVE_VERSION || typeof seed !== "number" || !Number.isInteger(seed) || typeof tuning !== "object" || tuning === null)
        return Option.none();
      if (!Array.isArray(actions) || !actions.every(isAction)) return Option.none();
      return Option.some({ version, seed, tuning: tuning as Tuning, actions });
    } catch {
      return Option.none();
    }
  });

interface Resumed {
  readonly state: RunState;
  readonly actions: ReadonlyArray<Action>;
}

// Replays a save through the engine; none when the engine refuses an action, which means the save no longer fits the rules.
export const resume = (save: Save): Option.Option<Resumed> => {
  try {
    let state = startRun(save.seed, save.tuning).state;
    for (const action of save.actions) {
      const step = apply(state, action);
      if (step.kind === "rejected") return Option.none();
      state = step.state;
    }
    return Option.some({ state, actions: save.actions });
  } catch {
    // A save whose tuning or actions are not what the engine expects is discarded, not a crash.
    return Option.none();
  }
};
