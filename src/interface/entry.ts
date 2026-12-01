// Boots the runtime. The seed comes from the address, `?seed=42`, so a run can be replayed, or from the clock.

import { BrowserHost } from "@effect/ui/html";
import { DevTools } from "@effect/ui-devtools";
import { Effect, Layer, Option } from "effect";

import { SAVE_KEY } from "./save";
import { SETTINGS_KEY } from "./settings";
import { App } from "./view";

const seedFromAddress = (): number => {
  const asked = Number(new URLSearchParams(window.location.search).get("seed"));
  return Number.isInteger(asked) && asked > 0 ? asked : Date.now() % 2 ** 31;
};

const stored = (key: string): Option.Option<string> => {
  try {
    return Option.fromNullishOr(window.localStorage.getItem(key));
  } catch {
    return Option.none();
  }
};

const container = document.getElementById("root");
if (container !== null) {
  const Main = BrowserHost.mount(
    App,
    {
      seed: seedFromAddress(),
      saved: stored(SAVE_KEY),
      settings: stored(SETTINGS_KEY),
      prefersReducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      viewport: { width: window.innerWidth, height: window.innerHeight, pixelRatio: window.devicePixelRatio },
    },
    container,
  ).pipe(Layer.provide(import.meta.env.DEV ? DevTools.layer({ exclude: ["TickedFrame", "MovedPointerOverStage"] }) : Layer.empty));

  Effect.runFork(Layer.launch(Main));
}
