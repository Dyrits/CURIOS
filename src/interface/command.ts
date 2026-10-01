// The interface's side effects: drawing the randomness that only presentation needs.
// The engine's own randomness stays inside its state, so a run replays from its seed however the dice happened to land on the stage.

import { Array, Effect, Random, Schema } from "effect";
import { Command } from "foldkit";

import { Message } from "./message";
import { scatter, UNIFORMS_PER_DIE } from "./stage";

const Point = Schema.Struct({ x: Schema.Number, y: Schema.Number });

export const PlaceDice = Command.define("PlaceDice", {
  args: { dice: Schema.Array(Schema.Number), kept: Schema.Array(Point) },
  messages: [Message.CompletedPlaceDice],
  execute: ({ dice, kept }) =>
    Effect.gen(function* () {
      const uniforms = yield* Effect.all(Array.makeBy(dice.length * UNIFORMS_PER_DIE, () => Random.next));
      return Message.CompletedPlaceDice({ placements: scatter(dice, kept, uniforms) });
    }),
});

export const DrawSeed = Command.define("DrawSeed", {
  messages: [Message.CompletedDrawSeed],
  execute: Effect.gen(function* () {
    const seed = yield* Random.nextIntBetween(1, 2 ** 31 - 1);
    return Message.CompletedDrawSeed({ seed });
  }),
});

// Writes to the browser's storage, where the saved run and the settings live; a full or refused storage is not the game's concern.
const store = (key: string, text: string): void => {
  try {
    globalThis.localStorage.setItem(key, text);
  } catch {
    // Saving is a comfort, not a rule.
  }
};

export const SaveText = Command.define("SaveText", {
  args: { key: Schema.String, text: Schema.String },
  messages: [Message.CompletedSave],
  execute: ({ key, text }) =>
    Effect.sync(() => {
      store(key, text);
      return Message.CompletedSave();
    }),
});

export const ForgetKey = Command.define("ForgetKey", {
  args: { key: Schema.String },
  messages: [Message.CompletedSave],
  execute: ({ key }) =>
    Effect.sync(() => {
      try {
        globalThis.localStorage.removeItem(key);
      } catch {
        // Nothing to forget.
      }
      return Message.CompletedSave();
    }),
});
