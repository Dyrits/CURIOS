// Helpers for driving the screen headlessly: messages dispatched with their Commands resolved, frames passing, and a run's first turns played.
import { Component, type Mount, type View } from "@effect/ui";
import { Canvas } from "@effect/ui/html";
import { HtmlScene } from "@effect/ui/html/testing";
import { Array, Effect, Option } from "effect";

import { Message } from "../../src/interface/message";
import { type Model, modelForSeed } from "../../src/interface/model";
import { update } from "../../src/interface/update";
import { App } from "../../src/interface/view";
import { designViewport } from "../../src/interface/viewport";

export const SEED = 7;
export const FRAME_MS = 32;

export const defaultFlags = {
  seed: SEED,
  saved: Option.none<string>(),
  settings: Option.none<string>(),
  prefersReducedMotion: false,
  viewport: designViewport,
};

// Sends a Message, then feeds back the result of every Command it asks for, as the runtime does.
export const dispatch = (screen: Model, sent: Message): Model => {
  const result = update(screen, sent);
  return Array.reduce(result.commands ?? [], result.model, (current, command) => {
    const produced = Effect.runSync(command.effect);
    return Component.isNoop(produced) ? current : dispatch(current, produced);
  });
};

export const afterFrames = (screen: Model, count: number): Model =>
  Array.reduce(
    Array.makeBy(count, () => Message.TickedFrame({ deltaTime: FRAME_MS })),
    screen,
    dispatch,
  );

export const settled = (screen: Model): Model => afterFrames(screen, 400);

// Finds a mount by name in a rendered View.Node tree so Scene tests can acknowledge the stage canvas paint mount.
const findMount = (node: View.Node<Message, unknown>, name: string): Mount.Any | undefined => {
  if (node._tag !== "Element") return undefined;
  if (node.mount !== undefined && node.mount.name === name) return node.mount;
  for (const child of node.children) {
    const found = findMount(child, name);
    if (found !== undefined) return found;
  }
  return undefined;
};

// Runs an HtmlScene assertion block starting from a given Model, acknowledging the stage canvas paint mount when shown.
export const runScene = (initial: Model, run: (scene: HtmlScene.Steps<typeof App>) => void): void => {
  Effect.gen(function* () {
    const s = yield* HtmlScene.make(App, defaultFlags);
    s.given(initial);
    const paint = findMount(s.view, Canvas.Paint.name);
    if (paint !== undefined) s.expectMount(paint);
    run(s);
  }).pipe(Effect.scoped, Effect.runSync);
};

// The run's first round, its encounters on offer.
export const offeredWith = (seed: number): Model => settled(modelForSeed(seed));

// The first offered encounter, chosen and its opening roll landed.
export const openedWith = (seed: number): Model => settled(dispatch(offeredWith(seed), Message.ClickedOffer({ index: 0 })));

export const opened = (): Model => openedWith(SEED);

export const phaseOf = (screen: Model): string => screen.state.phase.kind;

// Plays a run's encounter to its end the way a player would: commit every turn and take the first answer to every choice.
export const playedOut = (start: Model): Model => {
  let screen = start;
  while (phaseOf(screen) === "encounter" || phaseOf(screen) === "pending" || phaseOf(screen) === "bowChoice") {
    const phase = screen.state.phase;
    const first = phase.kind === "pending" ? phase.choices[0] : undefined;
    const send =
      phase.kind === "bowChoice"
        ? Message.ClickedBow()
        : first === undefined
          ? Message.ClickedCommit()
          : first.type === "momentum"
            ? first.canUpgrade
              ? Message.ChoseUpgrade({ die: screen.state.pool[0]?.id ?? 0 })
              : Message.ChoseRevive()
            : first.type === "heckle"
              ? Message.ChoseHeckleDie({ die: screen.state.pool[0]?.id ?? 0 })
              : first.type === "ovation"
                ? Message.ChoseOvation({ take: "bouquets" })
                : first.type === "dieUpgrade"
                  ? Message.DeclinedDieUpgrade()
                  : first.type === "trick"
                    ? Message.ChoseTrick({ trick: first.options[0] ?? "nudge" })
                    : Message.ChoseDecline();
    screen = settled(dispatch(screen, send));
  }
  return screen;
};
