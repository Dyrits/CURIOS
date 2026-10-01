// Boots the runtime. The seed comes from the address, `?seed=42`, so a run can be replayed, or from the clock.

import { Effect, Option } from "effect";
import { Runtime } from "foldkit";

import { Message } from "./message";
import { Model } from "./model";
import { SAVE_KEY } from "./save";
import { SETTINGS_KEY } from "./settings";
import { Flags, init, subscriptions, update } from "./update";
import { view } from "./view";

const seedFromAddress = (): number => {
  const asked = Number(new URLSearchParams(window.location.search).get("seed"));
  return Number.isInteger(asked) && asked > 0 ? asked : Date.now() % 2 ** 31;
};

const application = Runtime.makeApplication({
  Model,
  Flags,
  init,
  update,
  view,
  subscriptions,
  container: document.getElementById("root"),
  devTools: { Message, excludeFromHistory: ["TickedFrame", "MovedPointerOverStage"] },
});

const stored = (key: string): Option.Option<string> => {
  try {
    return Option.fromNullishOr(window.localStorage.getItem(key));
  } catch {
    return Option.none();
  }
};

Runtime.run(application, {
  flags: Effect.sync(() => ({
    seed: seedFromAddress(),
    saved: stored(SAVE_KEY),
    settings: stored(SETTINGS_KEY),
    prefersReducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    viewport: { width: window.innerWidth, height: window.innerHeight, pixelRatio: window.devicePixelRatio },
  })),
});
