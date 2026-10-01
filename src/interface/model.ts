// The screen's Model: the engine's state as the engine returned it, plus presentation state only.
// Presentation state is what the engine knows nothing about: sprites, selection, animation clocks and the queue of events still to replay.

import { DragAndDrop } from "@foldkit/ui";
import { Option, Schema } from "effect";

import { type Action, type GameEvent, type RunState, startRun } from "../engine";
import { isAction } from "./save";
import { defaultSettings, Settings } from "./settings";
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage";
import { designViewport, Viewport } from "./viewport";

// The engine's state is plain TypeScript; the Model must be a Schema, so the state enters it opaquely.
const isRunState = (value: unknown): value is RunState =>
  typeof value === "object" && value !== null && "pool" in value && "encounter" in value && "phase" in value;

const isGameEvent = (value: unknown): value is GameEvent => typeof value === "object" && value !== null && "type" in value;

const EngineState = Schema.declare<RunState>(isRunState);
const EngineEvent = Schema.declare<GameEvent>(isGameEvent);

const EngineAction = Schema.declare<Action>(isAction);

export const DieSprite = Schema.Struct({
  id: Schema.Number,
  // The number of faces, which names the die's size: 6 reads D6.
  size: Schema.Number,
  value: Schema.Number,
  // False from the moment the die is rolled until the stage has chosen where it lands.
  placed: Schema.Boolean,
  x: Schema.Number,
  y: Schema.Number,
  angle: Schema.Number,
  fromX: Schema.Number,
  fromY: Schema.Number,
  fromAngle: Schema.Number,
  // The clock reading at which the throw began.
  thrownAt: Schema.Number,
  // Set while the die's act is being scored.
  lit: Schema.Boolean,
});
export type DieSprite = typeof DieSprite.Type;

// Where a die goes when the dice sort into the line-up's act rows.
export const Slot = Schema.Struct({ id: Schema.Number, x: Schema.Number, y: Schema.Number, aside: Schema.Boolean });
export type Slot = typeof Slot.Type;

// What a purchase in the shop still needs from the player.
const ShopChoice = Schema.Struct({
  ware: Schema.Number,
  need: Schema.Literals(["replaceCharm", "copyDie", "discardDie"]),
  // The die already chosen to copy, when a full pool asks which die to discard for the copy.
  copy: Schema.optional(Schema.Number),
});
type ShopChoice = typeof ShopChoice.Type;

// A Trick or an Alteration the player has picked up and is choosing the dice for: the Trick's slot or the Sleeve, and the dice chosen so far in the order chosen.
const Armed = Schema.Struct({
  kind: Schema.Literals(["trick", "alteration"]),
  slot: Schema.Number,
  picks: Schema.Array(Schema.Number),
});
export type Armed = typeof Armed.Type;

// What a count is, which colours it: Applause yellow, Encore red, the Ensemble and Éclat blue, bouquets rose, a note or an effect without a count plain, a silenced die black.
export const Tone = Schema.Literals(["applause", "encore", "ensemble", "eclat", "score", "note", "bouquets", "info", "muted"]);
export type Tone = typeof Tone.Type;

export const Floater = Schema.Struct({
  id: Schema.Number,
  x: Schema.Number,
  y: Schema.Number,
  text: Schema.String,
  tone: Tone,
  bornAt: Schema.Number,
});
export type Floater = typeof Floater.Type;

// A count that pops beside the Charm that made it, in the Charms column.
export const CharmPop = Schema.Struct({
  id: Schema.Number,
  slot: Schema.Number,
  text: Schema.String,
  tone: Tone,
  bornAt: Schema.Number,
});
export type CharmPop = typeof CharmPop.Type;

export const ScoredActRow = Schema.Struct({
  act: Schema.String,
  values: Schema.Array(Schema.Number),
  applause: Schema.Number,
  encore: Schema.Number,
});
export type ScoredActRow = typeof ScoredActRow.Type;

// What the screen has shown so far. It lags the engine's state while a committed turn's events replay.
export const Shown = Schema.Struct({
  turn: Schema.Number,
  turns: Schema.Number,
  rerollsLeft: Schema.Number,
  // The rerolls the encounter started with, which the dots show the rest of.
  rerolls: Schema.Number,
  goal: Schema.Number,
  score: Schema.Number,
});
export type Shown = typeof Shown.Type;

const Cascade = Schema.Struct({
  acts: Schema.Array(ScoredActRow),
  // The position among the acts of the Lead act, which receives the hand-wide bonuses.
  lead: Schema.Option(Schema.Number),
  ensemble: Schema.Option(Schema.Number),
  eclat: Schema.Option(Schema.Number),
  turnScore: Schema.Option(Schema.Number),
  // The clock when the turn's total was told, which the Commit button counts up from.
  turnScoreAt: Schema.Option(Schema.Number),
});
type Cascade = typeof Cascade.Type;

export const Model = Schema.Struct({
  state: EngineState,
  dice: Schema.Array(DieSprite),
  selected: Schema.Array(Schema.Number),
  armed: Schema.Option(Armed),
  hovered: Schema.Option(Schema.Number),
  queue: Schema.Array(EngineEvent),
  clock: Schema.Number,
  // Replay waits until the clock reaches this.
  resumeAt: Schema.Number,
  shown: Shown,
  scoreCounter: Schema.Number,
  cascade: Cascade,
  floaters: Schema.Array(Floater),
  // The clock when the Éclat was last multiplied, which shakes the stage for a moment.
  shakenAt: Schema.Option(Schema.Number),
  charmPops: Schema.Array(CharmPop),
  // The slots the dice sort into once the screen has been idle for a moment, and the clock reading at which it became idle.
  slots: Schema.Array(Slot),
  arrangedAt: Schema.Option(Schema.Number),
  nextFloaterIdentifier: Schema.Number,
  rejection: Schema.Option(Schema.String),
  // Whether the curtain has been raised on this run: the title shows until it is.
  started: Schema.Boolean,
  // The run log, written from the events replayed, and whether it is open.
  log: Schema.Array(Schema.String),
  logOpen: Schema.Boolean,
  // Charms dragged into a new order in the shop.
  dragAndDrop: DragAndDrop.Model,
  // A ware whose purchase waits for a choice: the Charm stack to replace, the die The Twins copies, or the die it discards.
  shopChoice: Schema.Option(ShopChoice),
  settings: Settings,
  // The window the frame is fitted to.
  viewport: Viewport,
  settingsOpen: Schema.Boolean,
  // The actions the player has taken in this run, which the save replays.
  actions: Schema.Array(EngineAction),
  // Whether the run changed since it was last saved.
  dirty: Schema.Boolean,
  // The saved run found when the page opened, as written, if it still replays: the title offers to continue it.
  saved: Schema.Option(Schema.String),
});
export type Model = typeof Model.Type;

export const emptyCascade: Cascade = {
  acts: [],
  lead: Option.none(),
  ensemble: Option.none(),
  eclat: Option.none(),
  turnScore: Option.none(),
  turnScoreAt: Option.none(),
};

export const initialShown: Shown = { turn: 1, turns: 0, rerollsLeft: 0, rerolls: 0, goal: 0, score: 0 };

// A run's opening: the engine's first state and the events that led to it, still to be replayed.
export const modelForSeed = (seed: number, settings: Settings = defaultSettings(false), viewport: Viewport = designViewport): Model => {
  const started = startRun(seed);
  return {
    state: started.state,
    dice: [],
    selected: [],
    armed: Option.none(),
    hovered: Option.none(),
    queue: started.events,
    clock: 0,
    resumeAt: 0,
    shown: initialShown,
    scoreCounter: 0,
    cascade: emptyCascade,
    floaters: [],
    shakenAt: Option.none(),
    charmPops: [],
    slots: [],
    arrangedAt: Option.none(),
    nextFloaterIdentifier: 0,
    rejection: Option.none(),
    started: true,
    log: [],
    logOpen: false,
    dragAndDrop: DragAndDrop.init({ id: "charms", orientation: "Horizontal" }),
    shopChoice: Option.none(),
    settings,
    viewport,
    settingsOpen: false,
    actions: [],
    dirty: false,
    saved: Option.none(),
  };
};

// A saved run resumed: the state its actions replay to, shown at once, with the dice thrown again onto the stage.
export const restoredModel = (
  seed: number,
  state: RunState,
  actions: ReadonlyArray<Action>,
  settings: Settings,
  viewport: Viewport = designViewport,
): Model => {
  const base = modelForSeed(seed, settings, viewport);
  const { encounter, phase } = state;
  const onStage = phase.kind === "encounter" || phase.kind === "pending" || phase.kind === "bowChoice";
  return {
    ...base,
    state,
    actions,
    queue: onStage
      ? [
          {
            type: "diceRolled",
            rolls: state.pool.map((die) => ({ die: die.id, value: die.faces[die.showing]?.borrowed ?? die.faces[die.showing]?.value ?? 0 })),
          },
        ]
      : [],
    shown:
      onStage || phase.kind === "cleared" || phase.kind === "shop"
        ? {
            turn: encounter.turn,
            turns: encounter.turns,
            rerollsLeft: encounter.rerollsLeft,
            rerolls: state.tuning.rerolls,
            goal: encounter.goal,
            score: encounter.score,
          }
        : initialShown,
    scoreCounter: onStage ? encounter.score : 0,
    log: ["The run is resumed from where it was left."],
    started: true,
  };
};

export const STAGE_CENTRE = { x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2 };
