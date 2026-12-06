// The screen's update: player input becomes engine actions, and the engine's answers become events to replay.
// The Model holds no rule. A refused action leaves the engine's state as it was and only shows the refusal.

import { Subscription, UiStruct } from "@effect/ui";
import { HtmlSubscription } from "@effect/ui/html";
import { Array, Effect, Match, Option, pipe, Queue, Schema, Stream } from "effect";

import {
  type Action,
  type ActKind,
  type AlterationIdentifier,
  alterationDice,
  apply,
  type Rejection,
  type TrickStack,
  type TrickTargets,
  trickCost,
} from "../engine";
import { DrawSeed, ForgetKey, SaveText } from "./command";
import { Message } from "./message";
import { type DieSprite, type Model, modelForSeed, restoredModel } from "./model";
import { advanceClock, arranged, hasLanded, isAnimating, isIdle, replayNext, shownDice, type Transition } from "./playback";
import { decodeSave, encodeSave, resume, SAVE_KEY } from "./save";
import { decodeSettings, encodeSettings, SETTINGS_KEY } from "./settings";
import { dieAt } from "./stage";
import { Viewport } from "./viewport";

export const Flags = Schema.Struct({
  seed: Schema.Number,
  // What the browser's storage held: the saved run and the settings, as written.
  saved: Schema.Option(Schema.String),
  settings: Schema.Option(Schema.String),
  prefersReducedMotion: Schema.Boolean,
  viewport: Viewport,
});
export type Flags = typeof Flags.Type;

// The run opens on the title, its curtain down, until the player raises it; a saved run that still replays can be continued from there.
export const init = (flags: Flags): Model => {
  const settings = decodeSettings(flags.settings, flags.prefersReducedMotion);
  const replays = Option.isSome(Option.flatMap(decodeSave(flags.saved), resume));
  return UiStruct.evolve(modelForSeed(flags.seed, settings, flags.viewport), {
    started: false,
    saved: replays ? flags.saved : Option.none(),
  });
};

// What each refusal says; a refusal added to the engine fails to compile here until it is worded.
const REJECTION_TEXT: Readonly<Record<Rejection, string>> = {
  outOfPhase: "That is not possible right now.",
  choicePending: "A choice must be made first.",
  wrongAnswer: "That is not an answer to the choice.",
  fitUnavailable: "There is nothing to fit.",
  noSuchOffer: "That encounter is not on offer.",
  dieAtLargestSize: "That die is already a D12.",
  nothingToRevive: "No die is waiting for a revival.",
  noRerollsLeft: "No rerolls left in this encounter.",
  noDiceChosen: "Choose the dice to reroll first.",
  dieNotInPool: "That die is not in the pool.",
  dieChosenTwice: "A die was chosen twice.",
  unskippableRound: "This round cannot be skipped.",
  sleevesFull: "Both Sleeves are full: choose the one to replace.",
  noSuchCharm: "There is no Charm in that slot.",
  sleeveEmpty: "That Sleeve is empty.",
  noSuchSleeve: "There is no such Sleeve.",
  notAnAlteration: "That Sleeve holds a Claque, not an Alteration.",
  notAClaque: "That Sleeve holds an Alteration, not a Claque.",
  wrongDiceCount: "Choose as many dice as the Alteration takes.",
  noRequest: "The crowd asks nothing of this turn.",
  claqueSpent: "A Claque already answers this turn.",
  requestCovered: "Mastery already covers this request.",
  noSuchTrick: "There is no Trick there.",
  trickNeedsBouquets: "This use costs more bouquets than you hold.",
  wrongTargets: "Choose different dice for this Trick.",
  noFaceThatWay: "No active face lies that way.",
  requestNamesNoValues: "This request names no values to shift.",
  noSuchWare: "There is no such ware.",
  wareSold: "That ware is sold.",
  notEnoughBouquets: "You do not hold enough bouquets.",
  choiceNeeded: "Make the choice this ware needs first.",
  cannotReserve: "Nest Egg reserves any ware but a Patronage.",
  curtainUnavailable: "No request is left to play: only the Bow is open.",
  noRansom: "No Charm lets you pay instead of the decay.",
};

const rejectionText = (reason: Rejection): string => REJECTION_TEXT[reason];

// Sends one action to the engine and queues the events it answers with, or keeps the refusal to show.
const perform = (model: Model, action: Action): Model => {
  const step = apply(model.state, action);
  return Match.value(step).pipe(
    Match.discriminatorsExhaustive("kind")({
      applied: (applied) =>
        UiStruct.evolve(model, {
          state: applied.state,
          queue: (queue) => [...queue, ...applied.events],
          selected: [],
          armed: Option.none(),
          rejection: Option.none(),
          actions: (actions) => [...actions, action],
          dirty: true,
        }),
      rejected: (rejected) => UiStruct.evolve(model, { rejection: Option.some(rejectionText(rejected.reason)) }),
    }),
  );
};

// The player may act only once the previous action's events have been shown; the engine decides whether the action is legal.
// The command that keeps the run: its seed and actions, or nothing once it has ended.
const persist = (model: Model) => {
  const ended = model.state.phase.kind === "defeat" || model.state.phase.kind === "victory";
  return ended ? ForgetKey.make({ key: SAVE_KEY }) : SaveText.make({ key: SAVE_KEY, text: encodeSave(model.state.seed, model.actions, model.state.tuning) });
};

const whenIdle = (model: Model, act: () => Model): Model => (isIdle(model) ? act() : model);

const whenShopReady = (model: Model, act: () => Model): Model => whenIdle(model, () => (Option.isSome(model.shopChoice) ? model : act()));

const whenShopAllowsWare = (model: Model, ware: number, act: () => Model): Model =>
  whenIdle(model, () => (Option.isSome(model.shopChoice) && model.shopChoice.value.ware !== ware ? model : act()));

// The dice at rest, where the stage draws them, so a click meets a die where the player sees it.
const landedDice = (model: Model): ReadonlyArray<{ readonly id: number; readonly x: number; readonly y: number }> => {
  const landed = Array.filter(model.dice, (die) => hasLanded(model, die)).map((die) => die.id);
  return Array.filter(shownDice(model), (die) => Array.contains(landed, die.id));
};

// How many dice a Trick takes before it can be used: one for a Nudge, a source and a target for each copy of an Echo, a pair for each copy of an Exchange, and none for a Whistle.
const diceTaken = (stack: TrickStack): number | undefined =>
  stack.id === "nudge" ? 1 : stack.id === "echo" ? 1 + stack.copies : stack.id === "exchange" ? 2 * stack.copies : undefined;

// What a Trick is used on, from the dice chosen for it and the direction asked.
const trickTargets = (stack: TrickStack, dice: ReadonlyArray<number>, direction: "up" | "down", steps: number | undefined): TrickTargets => {
  const [first = 0, ...rest] = dice;
  const pairs = Array.makeBy(Math.floor(dice.length / 2), (index) => [dice[2 * index] ?? 0, dice[2 * index + 1] ?? 0] as const);
  return stack.id === "nudge"
    ? { trick: "nudge", die: first, direction, ...(steps === undefined ? {} : { steps }) }
    : stack.id === "echo"
      ? { trick: "echo", source: first, targets: rest }
      : stack.id === "exchange"
        ? { trick: "exchange", swaps: pairs }
        : { trick: "whistle", direction, ...(steps === undefined ? {} : { steps }) };
};

type Armed = NonNullable<ReturnType<typeof armedOf>>;

const armedOf = (model: Model) => Option.getOrUndefined(model.armed);

// Uses the armed Trick or Alteration on the dice picked; a refusal keeps it armed, with the picks of a Trick that took several dice cleared.
const useArmed = (model: Model, direction: "up" | "down", steps: number | undefined): Model => {
  const armed = armedOf(model);
  if (armed === undefined) return model;
  const done = (action: Action): Model => {
    const next = perform(model, action);
    return next.actions.length === model.actions.length
      ? UiStruct.evolve(next, {
          armed: Option.some({ ...armed, picks: armed.kind === "trick" && model.state.tricks[armed.slot]?.id === "nudge" ? armed.picks : [] }),
        })
      : next;
  };
  if (armed.kind === "alteration") return done({ type: "useAlteration", sleeve: armed.slot, dice: armed.picks });
  const stack = model.state.tricks[armed.slot];
  if (stack === null || stack === undefined) return model;
  return done({ type: "useTrick", slot: armed.slot, targets: trickTargets(stack, armed.picks, direction, steps) });
};

// A Trick or an Alteration is picked up: the dice already chosen become its first picks, and a Trick that has all the dice it takes is used at once.
const arm = (model: Model, kind: "trick" | "alteration", slot: number): Model => {
  if (!isIdle(model) || model.state.phase.kind !== "encounter") return model;
  const armed = armedOf(model);
  if (armed !== undefined && armed.kind === kind && armed.slot === slot) return UiStruct.evolve(model, { armed: Option.none() });
  const stack = kind === "trick" ? model.state.tricks[slot] : undefined;
  if (kind === "trick" && (stack === null || stack === undefined)) return model;
  if (stack !== null && stack !== undefined && model.state.bouquets < trickCost(stack)) {
    return UiStruct.evolve(model, { rejection: Option.some(REJECTION_TEXT.trickNeedsBouquets), armed: Option.none() });
  }
  const alteration = heldAlteration(model, slot);
  if (kind === "alteration" && Option.isNone(alteration)) return model;
  const wanted =
    stack === null || stack === undefined
      ? Option.match(alteration, { onNone: () => undefined, onSome: (held) => alterationDice(held).max })
      : diceTaken(stack);
  const picks = wanted === undefined ? [] : Array.take(model.selected, wanted);
  const next = UiStruct.evolve(model, { armed: Option.some({ kind, slot, picks }), selected: [], rejection: Option.none() });
  return stack !== null && stack !== undefined && diceTaken(stack) === picks.length && stack.id !== "nudge" ? useArmed(next, "up", undefined) : next;
};

// The Alteration in a Sleeve; none when it is empty or holds the Claque, which is not an Alteration.
const heldAlteration = (model: Model, sleeve: number): Option.Option<AlterationIdentifier> => {
  const held = model.state.sleeves[sleeve];
  return held === null || held === undefined || held === "claque" ? Option.none() : Option.some(held);
};

// A die is clicked while a Trick or Alteration is armed: it is picked, or put back.
const pickDie = (model: Model, armed: Armed, die: number): Model => {
  if (Array.contains(armed.picks, die))
    return UiStruct.evolve(model, { armed: Option.some({ ...armed, picks: Array.filter(armed.picks, (other) => other !== die) }) });
  const withPicks = (picks: ReadonlyArray<number>): Model => UiStruct.evolve(model, { armed: Option.some({ ...armed, picks }), rejection: Option.none() });
  if (armed.kind === "alteration") {
    const held = heldAlteration(model, armed.slot);
    if (Option.isNone(held)) return model;
    const most = alterationDice(held.value).max;
    return armed.picks.length >= most
      ? UiStruct.evolve(model, { rejection: Option.some(`That Alteration takes at most ${most}.`) })
      : withPicks([...armed.picks, die]);
  }
  const stack = model.state.tricks[armed.slot];
  if (stack === null || stack === undefined) return model;
  const wanted = diceTaken(stack);
  if (wanted === undefined) return model;
  if (stack.id === "nudge") return withPicks([die]);
  const picked = withPicks([...armed.picks, die]);
  return armed.picks.length + 1 === wanted ? useArmed(picked, "up", undefined) : picked;
};

const toggleDie = (model: Model, die: number): Model => {
  if (!isIdle(model)) return model;
  const armed = armedOf(model);
  if (armed !== undefined) return pickDie(model, armed, die);
  return UiStruct.evolve(model, {
    selected: (selected) => (Array.contains(selected, die) ? Array.filter(selected, (other) => other !== die) : [...selected, die]),
    rejection: Option.none(),
  });
};

export const update = (model: Model, message: Message): Transition =>
  Message.match(message, {
    TickedFrame: ({ deltaTime }) => {
      const ticked = replayNext(arranged(advanceClock(model, deltaTime)));
      // The run is saved once after each action, the moment its first frame ticks; an ended run is forgotten.
      return model.dirty
        ? { ...ticked, model: UiStruct.evolve(ticked.model, { dirty: false }), commands: [...(ticked.commands ?? []), persist(model)] }
        : ticked;
    },

    ClickedContinue: () =>
      pipe(
        Option.flatMap(model.saved, (text) =>
          Option.flatMap(decodeSave(Option.some(text)), (save) => Option.map(resume(save), (resumed) => ({ save, resumed }))),
        ),
        Option.match({
          onNone: () => ({ model: UiStruct.evolve(model, { saved: Option.none() }) }),
          onSome: ({ save, resumed }) => ({ model: restoredModel(save.seed, resumed.state, resumed.actions, model.settings, model.viewport) }),
        }),
      ),

    ResizedWindow: ({ width, height, pixelRatio }) => ({ model: UiStruct.evolve(model, { viewport: { width, height, pixelRatio } }) }),

    ClickedSettings: () => ({ model: UiStruct.evolve(model, { settingsOpen: (open) => !open }) }),

    ToggledSetting: ({ setting }) => {
      const settings = { ...model.settings, [setting]: !model.settings[setting] };
      return {
        model: UiStruct.evolve(model, {
          settings,
          arrangedAt: (arrangedAt) => (setting === "sortDice" ? Option.none() : arrangedAt),
          slots: (slots) => (setting === "sortDice" ? [] : slots),
        }),
        commands: [SaveText.make({ key: SETTINGS_KEY, text: encodeSettings(settings) })],
      };
    },

    ClickedStage: ({ x, y }) =>
      pipe(dieAt(landedDice(model), { x, y }), Option.match({ onNone: () => ({ model }), onSome: (die) => ({ model: toggleDie(model, die) }) })),

    MovedPointerOverStage: ({ x, y }) => ({
      model: UiStruct.evolve(model, { hovered: dieAt(landedDice(model), { x, y }) }),
    }),

    LeftStage: () => ({ model: UiStruct.evolve(model, { hovered: Option.none() }) }),

    ToggledDie: ({ die }) => ({ model: toggleDie(model, die) }),

    ClickedReroll: () => ({ model: whenIdle(model, () => perform(model, { type: "reroll", dice: model.selected })) }),

    ClickedCommit: () => ({ model: whenIdle(model, () => perform(model, { type: "commit" })) }),

    ClickedOffer: ({ index }) => ({ model: whenIdle(model, () => perform(model, { type: "chooseEncounter", index })) }),

    ChoseTrick: ({ trick }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "trick", take: trick } })),
    }),

    ChoseTrickReplaced: ({ slot }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "trickSlot", replace: slot } })),
    }),

    DeclinedTrick: () => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "trickSlot", decline: true } })),
    }),

    ClickedToShop: () => ({ model: whenIdle(model, () => perform(model, { type: "toShop" })) }),

    ClickedBuy: ({ ware, act, replaceCharm, copy, discard }) => ({
      model: whenShopAllowsWare(model, ware, () =>
        perform(UiStruct.evolve(model, { shopChoice: Option.none() }), {
          type: "buy",
          ware,
          ...(act === undefined ? {} : { act: act as ActKind }),
          ...(replaceCharm === undefined ? {} : { replaceCharm }),
          ...(copy === undefined ? {} : { copy }),
          ...(discard === undefined ? {} : { discard }),
        }),
      ),
    }),

    WantedShopChoice: ({ ware, need, copy }) => ({
      model: whenShopAllowsWare(model, ware, () =>
        UiStruct.evolve(model, { shopChoice: Option.some({ ware, need, ...(copy === undefined ? {} : { copy }) }), rejection: Option.none() }),
      ),
    }),

    DroppedShopChoice: () => ({ model: UiStruct.evolve(model, { shopChoice: Option.none() }) }),

    ClickedRaiseCurtain: () => ({ model: UiStruct.evolve(model, { started: true }) }),

    ToggledLog: () => ({ model: UiStruct.evolve(model, { logOpen: (open) => !open }) }),

    ClickedSell: ({ slot }) => ({ model: whenShopReady(model, () => perform(model, { type: "sell", slot })) }),

    ClickedRefresh: () => ({ model: whenShopReady(model, () => perform(model, { type: "refresh" })) }),

    ClickedReserve: ({ ware }) => ({ model: whenShopReady(model, () => perform(model, { type: "reserve", ware })) }),

    ClickedLeaveShop: () => ({ model: whenShopReady(model, () => perform(model, { type: "leaveShop" })) }),

    ClickedBow: () => ({ model: whenIdle(model, () => perform(model, { type: "bow" })) }),

    ClickedCurtainCall: () => ({ model: whenIdle(model, () => perform(model, { type: "curtainCall" })) }),

    ChoseOvation: ({ take }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "ovation", take } })),
    }),

    ClickedSkipShop: () => ({ model: whenIdle(model, () => perform(model, { type: "skipShop" })) }),

    ChoseUpgrade: ({ die }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "momentum", upgrade: die } })),
    }),

    ChoseRevive: () => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "momentum", revive: true } })),
    }),

    ChoseDiscard: ({ die }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "fullPool", discard: die } })),
    }),

    ChoseDecline: () => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "fullPool", decline: true } })),
    }),

    ClickedSkipRound: () => ({ model: whenIdle(model, () => perform(model, { type: "skipRound" })) }),

    ChoseAlteration: ({ take }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "alteration", take } })),
    }),

    ChoseAlterationReplacing: ({ take, sleeve }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "alteration", take, replace: sleeve } })),
    }),

    DeclinedAlteration: () => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "alteration", decline: true } })),
    }),

    // The choice's options come from the engine, so the act is one of its ActKinds.
    ChoseActLevel: ({ act }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "actLevel", act: act as ActKind } })),
    }),

    ChoseDieUpgrade: ({ die }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "dieUpgrade", die } })),
    }),

    DeclinedDieUpgrade: () => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "dieUpgrade", decline: true } })),
    }),

    ChoseCharmReplaced: ({ slot }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "charmSlot", replace: slot } })),
    }),

    DeclinedCharm: () => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "charmSlot", decline: true } })),
    }),

    PaidRansom: () => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "heckle", ransom: true } })),
    }),

    ChoseHeckleDie: ({ die }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "heckle", die } })),
    }),

    ClickedFit: ({ toRequest }) => ({ model: whenIdle(model, () => perform(model, { type: "fit", toRequest })) }),

    MovedCharm: ({ from, to }) => ({ model: whenShopReady(model, () => perform(model, { type: "moveCharm", from, to })) }),

    ArmedTrick: ({ slot }) => ({ model: arm(model, "trick", slot) }),

    ArmedAlteration: ({ sleeve }) => ({ model: arm(model, "alteration", sleeve) }),

    Disarmed: () => ({ model: UiStruct.evolve(model, { armed: Option.none() }) }),

    ChoseArmedDirection: ({ direction, steps }) => ({ model: whenIdle(model, () => useArmed(model, direction, steps)) }),

    // An Alteration, or a Trick that took fewer dice than its copies allow, is used on the dice picked so far.
    AppliedArmed: () => ({ model: whenIdle(model, () => useArmed(model, "up", undefined)) }),

    ClickedUseClaque: ({ sleeve }) => ({ model: whenIdle(model, () => perform(model, { type: "useClaque", sleeve })) }),

    ChoseSleeveReplaced: ({ sleeve }) => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "fullSleeves", replace: sleeve } })),
    }),

    LetSleeveItemGo: () => ({
      model: whenIdle(model, () => perform(model, { type: "answer", choice: { kind: "fullSleeves", letGo: true } })),
    }),

    ClickedNewRun: () => ({ model, commands: [DrawSeed.make()] }),

    CompletedDrawSeed: ({ seed }) => ({ model: UiStruct.evolve(modelForSeed(seed, model.settings, model.viewport), { dirty: true }) }),

    CompletedPlaceDice: ({ placements }) => ({
      model: UiStruct.evolve(model, {
        dice: Array.map((die) =>
          pipe(
            Array.findFirst(placements, (placement) => placement.die === die.id),
            Option.match({
              onNone: () => die,
              onSome: (placement): DieSprite => ({
                ...die,
                x: placement.x,
                y: placement.y,
                angle: placement.angle,
                fromX: placement.fromX,
                fromY: placement.fromY,
                fromAngle: placement.fromAngle,
                placed: true,
                thrownAt: model.clock,
              }),
            }),
          ),
        ),
      }),
    }),
  });

const resizeSubscription = (): Subscription.Subscription<Message> =>
  Subscription.make(
    "resize",
    Stream.callback<Message>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          if (typeof window === "undefined") return () => {};
          const onResize = () => {
            Queue.offerUnsafe(queue, Message.ResizedWindow({ width: window.innerWidth, height: window.innerHeight, pixelRatio: window.devicePixelRatio }));
          };
          window.addEventListener("resize", onResize);
          return () => window.removeEventListener("resize", onResize);
        }),
        (remove) => Effect.sync(remove),
      ),
    ),
  );

export const subscriptions = ({ model }: { readonly model: Model }): ReadonlyArray<Subscription.Subscription<Message> | false> => [
  isAnimating(model) && HtmlSubscription.onAnimationFrame((deltaTime) => Message.TickedFrame({ deltaTime })),
  resizeSubscription(),
];
