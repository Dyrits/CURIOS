// The player's settings, kept between sessions: what the screen does, not what the game is.

import { Option, Schema } from "effect";

export const Settings = Schema.Struct({
  // Whether the dice slide into one row for each act once they settle; off, they stay where they land.
  sortDice: Schema.Boolean,
  // Whether dice are drawn as flat coloured shapes rather than solids.
  flatDice: Schema.Boolean,
  muted: Schema.Boolean,
  // Whether animations run at once instead of over time.
  reducedMotion: Schema.Boolean,
});
export type Settings = typeof Settings.Type;

export const defaultSettings = (prefersReducedMotion: boolean): Settings => ({
  sortDice: true,
  flatDice: false,
  muted: false,
  reducedMotion: prefersReducedMotion,
});

export const SETTINGS_KEY = "curios.settings";

export const encodeSettings = (settings: Settings): string => JSON.stringify(settings);

// What the settings were when last saved, each setting missing or of the wrong kind falling back to its default.
export const decodeSettings = (stored: Option.Option<string>, prefersReducedMotion: boolean): Settings => {
  const fallback = defaultSettings(prefersReducedMotion);
  return Option.match(stored, {
    onNone: () => fallback,
    onSome: (text) => {
      try {
        const read: unknown = JSON.parse(text);
        if (typeof read !== "object" || read === null) return fallback;
        const pick = (key: keyof Settings): boolean => {
          const value = (read as Record<string, unknown>)[key];
          return typeof value === "boolean" ? value : fallback[key];
        };
        return { sortDice: pick("sortDice"), flatDice: pick("flatDice"), muted: pick("muted"), reducedMotion: pick("reducedMotion") };
      } catch {
        return fallback;
      }
    },
  });
};

// How much faster the clock runs when motion is reduced: a throw lands at once.
export const REDUCED_MOTION_SPEED = 60;
