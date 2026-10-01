// Helpers for driving the screen headlessly: messages dispatched with their Commands resolved, frames passing, and a run's first turns played.
import { Array, Effect } from "effect";

import { Message } from "../../src/interface/message";
import { type Model, modelForSeed } from "../../src/interface/model";
import { update } from "../../src/interface/update";

export const SEED = 7;
export const FRAME_MS = 32;

// Sends a Message, then feeds back the result of every Command it asks for, as the runtime does.
export const dispatch = (screen: Model, sent: Message): Model => {
  const result = update(screen, sent);
  return Array.reduce(result.commands ?? [], result.model, (current, command) =>
    // The Command's Effect resolves to one of this screen's Messages.
    dispatch(current, Effect.runSync(command.effect) as Message),
  );
};

export const afterFrames = (screen: Model, count: number): Model =>
  Array.reduce(
    Array.makeBy(count, () => Message.TickedFrame({ deltaTime: FRAME_MS })),
    screen,
    dispatch,
  );

export const settled = (screen: Model): Model => afterFrames(screen, 400);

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
