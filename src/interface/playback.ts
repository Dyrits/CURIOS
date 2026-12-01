// Replays the engine's events on the screen, one at a time, at the pace of an animation.
// The engine returns a whole turn at once; this module is what turns those events into things the player watches.
// Every number shown here is read from an event, never recomputed from the rules.

import { type Command, type Component, UiStruct } from "@effect/ui";
import { Array, Match, Option, Order, pipe } from "effect";

import {
  type CharmEffect,
  charmByIdentifier,
  favourCatalogue,
  type GameEvent,
  previewLineUp,
  RULES,
  type RunState,
  type TraitEffectValue,
  trickCatalogue,
} from "../engine";
import { PlaceDice } from "./command";
import { logLine } from "./log";
import type { Message } from "./message";
import { type DieSprite, emptyCascade, initialShown, type Model, type ScoredActRow, STAGE_CENTRE, type Tone } from "./model";
import { REDUCED_MOTION_SPEED } from "./settings";
import { PlaySound, soundOf } from "./sound";
import { arrange, FLIGHT_MS, SORT_DELAY_MS, SORT_MS, STAGE_HEIGHT, STAGE_WIDTH, shownAt } from "./stage";

// The result of one step of update or replay: the next Model and any Commands to run.
export interface Transition {
  readonly model: Model;
  readonly commands?: ReadonlyArray<Command.Issued<Message | Component.Noop, never, never, "Effect">>;
}

const MAX_FRAME_MS = 32;
const ACT_MS = 300;
const ENSEMBLE_MS = 280;
const ECLAT_MS = 400;
const NOTE_MS = 500;
const TURN_SCORED_MS = 950;
// How long each count of the cascade holds the replay: a Charm's addition, its multiplication, a retriggered die, a trait.
const ADDED_MS = 210;
const MULTIPLIED_MS = 380;
const MUTED_MS = 260;
const TRAIT_MS = 190;
const LEAD_MS = 100;
export const FLOATER_LIFE_MS = 1100;
export const CHARM_POP_LIFE_MS = 800;
// The Commit button's total climbs to the turn's score in this many steps, one every RAMP_STEP_MS.
const RAMP_STEPS = 14;
const RAMP_STEP_MS = 18;
// A count floats this far over a die's centre, and a count already floating there pushes the next one up.
const FLOAT_OVER_DIE = 52;
const FLOAT_STACK = 26;
const FLOAT_STACK_WITHIN_MS = 450;
const COUNTER_HALF_LIFE_MS = 110;
const COUNTER_SNAP = 0.5;

const isThrown = (model: Model, die: DieSprite): boolean => model.clock < die.thrownAt + FLIGHT_MS;

export const hasLanded = (model: Model, die: DieSprite): boolean => die.placed && !isThrown(model, die);

const isSettled = (model: Model): boolean => model.clock >= model.resumeAt && Array.every(model.dice, (die) => hasLanded(model, die));

// Nothing is being replayed or thrown: the player may act.
export const isIdle = (model: Model): boolean => Array.isReadonlyArrayEmpty(model.queue) && isSettled(model);

// What the player can see: the state without the dice that landed hidden (Stage fright, The Fog), whose values the screen keeps back.
// Nothing is previewed for a hidden die, so a preview cannot give its value away; committing counts it all the same.
export const seenState = (model: Model): RunState | undefined => {
  const { hidden } = model.state.encounter;
  const pool = Array.filter(model.state.pool, (die) => !Array.contains(hidden, die.id));
  return Array.isReadonlyArrayEmpty(pool) ? undefined : { ...model.state, pool };
};

const isEncounter = (model: Model): boolean => model.state.phase.kind === "encounter";

const sortDone = (model: Model): boolean =>
  !model.settings.sortDice || Option.match(model.arrangedAt, { onNone: () => false, onSome: (at) => model.clock >= at + SORT_DELAY_MS + SORT_MS });

// The dice as the stage draws them now, at rest, in flight or sliding into their rows.
export const shownDice = (model: Model): ReadonlyArray<{ readonly id: number; readonly x: number; readonly y: number }> =>
  pipe(
    model.dice,
    Array.filter((die) => die.placed),
    Array.map((die) => {
      const at = shownAt(
        die,
        model.clock,
        Array.findFirst(model.slots, (slot) => slot.id === die.id),
        model.arrangedAt,
      );
      return { id: die.id, x: at.x, y: at.y };
    }),
  );

// The animation loop runs only while something moves, so a resting screen costs nothing.
export const isAnimating = (model: Model): boolean =>
  !isIdle(model) ||
  (isEncounter(model) && !sortDone(model)) ||
  model.dirty ||
  Array.isReadonlyArrayNonEmpty(model.floaters) ||
  Array.isReadonlyArrayNonEmpty(model.charmPops) ||
  Math.abs(model.shown.score - model.scoreCounter) > COUNTER_SNAP;

const followScore = (counter: number, target: number, deltaTime: number): number => {
  const gap = target - counter;
  return Math.abs(gap) <= COUNTER_SNAP ? target : counter + gap * (1 - 0.5 ** (deltaTime / COUNTER_HALF_LIFE_MS));
};

// With motion reduced the clock runs fast, so every throw, slide and count is over at once.
export const advanceClock = (model: Model, deltaTime: number): Model => {
  const step = Math.min(deltaTime, MAX_FRAME_MS) * (model.settings.reducedMotion ? REDUCED_MOTION_SPEED : 1);
  const clock = model.clock + step;
  return UiStruct.evolve(model, {
    clock,
    scoreCounter: (counter) => followScore(counter, model.shown.score, step),
    floaters: Array.filter((floater) => clock - floater.bornAt < FLOATER_LIFE_MS),
    charmPops: Array.filter((pop) => clock - pop.bornAt < CHARM_POP_LIFE_MS),
  });
};

// Once the screen has been idle a moment the dice sort into the line-up's act rows; when something moves again, they stay where they are.
export const arranged = (model: Model): Model => {
  if (model.settings.sortDice && isEncounter(model) && isIdle(model) && Array.isReadonlyArrayNonEmpty(model.dice)) {
    if (Option.isSome(model.arrangedAt)) return model;
    const seen = seenState(model);
    // Each row reads from the lowest value to the highest, a Wild by the value it counts as.
    const rows =
      seen === undefined
        ? []
        : Array.map(previewLineUp(seen).acts, (act) =>
            pipe(
              act.dice,
              Array.sort(Order.mapInput(Order.Number, (die: { readonly value: number }) => die.value)),
              Array.map((die) => die.die),
            ),
          );
    const inRows = Array.flatten(rows);
    const rest = pipe(
      model.dice,
      Array.map((die) => die.id),
      Array.filter((id) => !Array.contains(inRows, id)),
    );
    return UiStruct.evolve(model, { slots: arrange(rows, rest), arrangedAt: Option.some(model.clock) });
  }
  if (Array.isReadonlyArrayEmpty(model.slots) && Option.isNone(model.arrangedAt)) return model;
  const baked = Array.map(model.dice, (die) => {
    const at = shownAt(
      die,
      model.clock,
      Array.findFirst(model.slots, (slot) => slot.id === die.id),
      model.arrangedAt,
    );
    return UiStruct.evolve(die, { x: at.x, y: at.y, angle: at.angle, fromAngle: at.angle, fromX: at.x, fromY: at.y });
  });
  return UiStruct.evolve(model, { dice: baked, slots: [], arrangedAt: Option.none() });
};

const canReplay = (model: Model): boolean => Array.isReadonlyArrayNonEmpty(model.queue) && isSettled(model);

// The turn's total as the Commit button shows it, climbing to the score in steps.
export const rampedTotal = (total: number, elapsed: number): number =>
  Math.round((total * Math.min(RAMP_STEPS, Math.floor(Math.max(0, elapsed) / RAMP_STEP_MS) + 1)) / RAMP_STEPS);

// Counts stay inside the stage, however near its edge their die lies.
const FLOAT_MARGIN = 24;
const insideStage = (value: number, extent: number): number => Math.min(extent - FLOAT_MARGIN, Math.max(FLOAT_MARGIN, value));

const float = (model: Model, x: number, y: number, text: string, tone: Tone): Model => {
  // Counts that land together over one spot stack upwards, so each can be read.
  const crowd = Array.length(Array.filter(model.floaters, (other) => Math.abs(other.x - x) < 40 && model.clock - other.bornAt < FLOAT_STACK_WITHIN_MS));
  return UiStruct.evolve(model, {
    floaters: Array.append({
      id: model.nextFloaterIdentifier,
      x: insideStage(x, STAGE_WIDTH),
      y: insideStage(y - crowd * FLOAT_STACK, STAGE_HEIGHT),
      text,
      tone,
      bornAt: model.clock,
    }),
    nextFloaterIdentifier: (id) => id + 1,
  });
};

// A count beside the Charm that made it, in the Charms column.
const popCharm = (model: Model, slot: number, text: string, tone: Tone): Model =>
  UiStruct.evolve(model, {
    charmPops: Array.append({ id: model.nextFloaterIdentifier, slot, text, tone, bornAt: model.clock }),
    nextFloaterIdentifier: (id) => id + 1,
  });

// The stage shaking, as a multiplied Éclat makes it.
const shaken = (model: Model): Model => UiStruct.evolve(model, { shakenAt: Option.some(model.clock) });

// A count over a die, where it sits on the stage; nothing when the die is not there.
const floatOverDie = (model: Model, id: number, text: string, tone: Tone): Model =>
  pipe(
    Array.findFirst(model.dice, (die) => die.id === id),
    Option.match({ onNone: () => model, onSome: (die) => float(model, die.x, die.y - FLOAT_OVER_DIE, text, tone) }),
  );

// A count that has no decimals to show when it is whole: ×1.5 and +0.5, but ×2.
const counted = (value: number): string => `${Math.round(value * 100) / 100}`;

// The act row, among those the cascade has told, that a count adds to.
const creditRow = (model: Model, index: number | undefined, change: (row: ScoredActRow) => ScoredActRow): Model =>
  index === undefined
    ? model
    : UiStruct.evolve(model, { cascade: (cascade) => ({ ...cascade, acts: Array.map(cascade.acts, (row, at) => (at === index ? change(row) : row)) }) });

const holdFor = (model: Model, milliseconds: number): Model => UiStruct.evolve(model, { resumeAt: model.clock + milliseconds });

const centroid = (model: Model, ids: ReadonlyArray<number>): { readonly x: number; readonly y: number } => {
  const dice = Array.filter(model.dice, (die) => Array.contains(ids, die.id));
  return Array.isReadonlyArrayNonEmpty(dice)
    ? {
        x: Array.reduce(dice, 0, (sum, die) => sum + die.x) / dice.length,
        y: Array.reduce(dice, 0, (sum, die) => sum + die.y) / dice.length,
      }
    : STAGE_CENTRE;
};

const spriteFor = (model: Model, id: number, value: number): DieSprite => {
  const known = Array.findFirst(model.dice, (die) => die.id === id);
  const faces = pipe(
    Array.findFirst(model.state.pool, (die) => die.id === id),
    Option.match({ onNone: () => 6, onSome: (die) => Array.filter(die.faces, (face) => face.active).length }),
  );
  return pipe(
    known,
    Option.match({
      onNone: (): DieSprite => ({
        id,
        size: faces,
        value,
        placed: false,
        x: STAGE_CENTRE.x,
        y: STAGE_CENTRE.y,
        angle: 0,
        fromX: STAGE_CENTRE.x,
        fromY: STAGE_CENTRE.y,
        fromAngle: 0,
        thrownAt: model.clock,
        lit: false,
      }),
      onSome: (die): DieSprite => UiStruct.evolve(die, { value, placed: false, lit: false }),
    }),
  );
};

const rollDice = (model: Model, rolls: ReadonlyArray<{ readonly die: number; readonly value: number }>): Transition => {
  const rolledIds = Array.map(rolls, (roll) => roll.die);
  const rolled = Array.map(rolls, (roll) => spriteFor(model, roll.die, roll.value));
  const kept = Array.filter(model.dice, (die) => !Array.contains(rolledIds, die.id));
  const nextModel = UiStruct.evolve(model, { dice: [...kept, ...rolled] });
  return {
    model: nextModel,
    commands: [PlaceDice.make({ dice: rolledIds, kept: Array.map(kept, (die) => ({ x: die.x, y: die.y })) })],
  };
};

const note = (model: Model, text: string, tone: Tone = "note"): Model => holdFor(float(model, STAGE_CENTRE.x, STAGE_CENTRE.y - 150, text, tone), NOTE_MS);

const TAU = Math.PI * 2;

// A die whose showing value changed where it lies tumbles once on the spot, and the dice sort again once it has landed.
const turnedOver = (model: Model, id: number, value: number): Model =>
  withDie(model, id, (die) => UiStruct.evolve(die, { value, thrownAt: model.clock, fromX: die.x, fromY: die.y, fromAngle: die.angle - TAU }));

const showingValueOf = (model: Model, id: number): number =>
  pipe(
    Array.findFirst(model.state.pool, (die) => die.id === id),
    Option.match({ onNone: () => 0, onSome: (die) => die.faces[die.showing]?.borrowed ?? die.faces[die.showing]?.value ?? 0 }),
  );

const withDie = (model: Model, id: number, change: (die: DieSprite) => DieSprite): Model =>
  UiStruct.evolve(model, { dice: Array.map((die) => (die.id === id ? change(die) : die)) });

const withoutDie = (model: Model, id: number): Model => UiStruct.evolve(model, { dice: Array.filter((die) => die.id !== id) });

const parasolText = (count: number): string => `+${count} ${count === 1 ? "Parasol" : "Parasols"}`;

const CHARM_COUNT_TEXT: Record<CharmEffect, (count: number) => string> = {
  applause: (count) => `+${counted(count)}`,
  encore: (count) => `+${counted(count)}`,
  eclatAdded: (count) => `${count < 0 ? "" : "+"}${counted(count)}`,
  bouquets: (count) => `+${counted(count)}`,
  eclatMultiplied: (count) => `×${counted(count)}`,
  retrigger: () => "Again!",
  parasols: parasolText,
};

const CHARM_TONE: Record<CharmEffect, Tone> = {
  applause: "applause",
  encore: "encore",
  eclatAdded: "eclat",
  eclatMultiplied: "eclat",
  bouquets: "bouquets",
  retrigger: "info",
  parasols: "info",
};

const traitCountText = (effect: TraitEffectValue): string =>
  "applause" in effect
    ? `+${counted(effect.applause)}`
    : "encore" in effect
      ? `+${counted(effect.encore)}`
      : "encoreTimes" in effect
        ? `×${counted(effect.encoreTimes)}`
        : "eclatTimes" in effect
          ? `×${counted(effect.eclatTimes)}`
          : "bouquets" in effect
            ? `+${effect.bouquets}`
            : "parasols" in effect
              ? parasolText(effect.parasols)
              : `Streak +${effect.streak}`;

const traitTone = (effect: TraitEffectValue): Tone =>
  "applause" in effect
    ? "applause"
    : "encore" in effect || "encoreTimes" in effect
      ? "encore"
      : "eclatTimes" in effect
        ? "eclat"
        : "bouquets" in effect
          ? "bouquets"
          : "info";

const playEvent = (model: Model, event: GameEvent): Transition =>
  Match.value(event).pipe(
    Match.discriminatorsExhaustive("type")({
      runStarted: () => ({ model }),
      // A new round clears the stage; the offers themselves are read from the engine's state once the replay is done.
      roundOffered: () => ({
        model: UiStruct.evolve(model, { dice: [], cascade: emptyCascade, selected: [], shown: initialShown }),
      }),
      encounterStarted: ({ goal, turns, rerolls }) => ({
        model: UiStruct.evolve(model, {
          shown: { goal, turns, rerollsLeft: rerolls, rerolls, turn: 1, score: 0 },
        }),
      }),
      turnStarted: ({ turn }) => ({
        model: UiStruct.evolve(model, {
          shown: (shown) => ({ ...shown, turn }),
          cascade: emptyCascade,
          selected: [],
          dice: Array.map((die) => UiStruct.evolve(die, { lit: false })),
        }),
      }),
      diceRolled: ({ rolls }) => rollDice(model, rolls),
      rerollSpent: ({ rerollsLeft }) => ({
        model: UiStruct.evolve(model, { shown: (shown) => ({ ...shown, rerollsLeft }) }),
      }),
      fitChosen: () => ({ model }),
      // The requests' outcomes are only noted for now; the counts they change are read from the events.
      requestFulfilled: ({ via }) => ({ model: note(model, via === "mastery" ? "Request fulfilled by Mastery" : "Request fulfilled") }),
      trickUsed: ({ trick, cost }) => ({ model: note(model, `${trickCatalogue[trick].name} used${cost > 0 ? ` for ${cost} bouquets` : ""}`) }),
      dieShowsValue: ({ die, to }) => ({ model: note(turnedOver(model, die, to), `A die now shows ${to}`) }),
      requestWhistled: () => ({ model: note(model, "Whistle shifts the request") }),
      trickGained: ({ trick }) => ({ model: note(model, `${trickCatalogue[trick].name} learned`) }),
      trickReplaced: ({ trick }) => ({ model: note(model, `${trickCatalogue[trick].name} takes the slot`) }),
      shopOpened: () => ({ model: note(model, "The shop opens") }),
      wareBought: ({ id, price }) => ({ model: note(model, `Bought ${id} for ${price}`) }),
      charmSold: ({ charm, bouquets }) => ({ model: note(model, `${charmByIdentifier(charm).name} sold for ${bouquets}`) }),
      shopRefreshed: ({ cost }) => ({ model: note(model, `Shop refreshed for ${cost}`) }),
      wareReserved: () => ({ model: note(model, "Ware reserved") }),
      shopLeft: () => ({ model: note(model, "The shop closes") }),
      patronageGained: () => ({ model: note(model, "A Patronage joins the run") }),
      rerollsPromised: ({ rerolls }) => ({ model: note(model, `${rerolls} rerolls in the next encounter`) }),
      scoringsAdded: ({ scorings }) => ({ model: note(model, `+${scorings} scorings toward Mastery`) }),
      strainCleared: () => ({ model: note(model, "Every Trick is at Strain 0") }),
      ransomPaid: ({ bouquets }) => ({ model: note(model, `Rainy Day: ${bouquets} bouquets paid instead of a decay`) }),
      requestCovered: () => ({ model: note(model, "Mastery covers this request") }),
      starEarned: ({ stars }) => ({ model: note(model, `Mastery star ${stars}`) }),
      requestWarded: () => ({ model: note(model, "Request warded") }),
      requestFailed: () => ({ model: note(model, "Request failed") }),
      parasolGained: () => ({ model: note(model, "Parasol gained") }),
      parasolSpent: () => ({ model: note(model, "Parasol spent") }),
      rerollsGained: ({ count, rerollsLeft }) => ({
        model: note(UiStruct.evolve(model, { shown: (shown) => ({ ...shown, rerollsLeft }) }), `+${count} rerolls`),
      }),
      strainEased: () => ({ model }),
      alterationGained: () => ({ model: note(model, "Alteration gained") }),
      lineUpVoided: () => ({ model: note(model, "Line-up voided") }),
      scandalStruck: () => ({ model: note(model, "Scandal") }),
      rerollsLost: ({ count, rerollsLeft }) => ({
        model: note(UiStruct.evolve(model, { shown: (shown) => ({ ...shown, rerollsLeft }) }), `-${count} rerolls`),
      }),
      eclatDimmed: () => ({ model }),
      bouquetsLost: ({ bouquets }) => ({ model: note(model, `-${bouquets} bouquets`) }),
      goalRaised: ({ goal }) => ({ model: UiStruct.evolve(model, { shown: (shown) => ({ ...shown, goal }) }) }),
      dieHidden: () => ({ model }),
      scandalCarried: () => ({ model }),
      actScored: ({ act, dice, applause, encore }) => {
        const ids = Array.map(dice, (actDie) => actDie.die);
        const middle = centroid(model, ids);
        const row = { act, values: Array.map(dice, (actDie) => actDie.value), applause, encore };
        const lit = UiStruct.evolve(model, {
          dice: Array.map((die) => (Array.contains(ids, die.id) ? UiStruct.evolve(die, { lit: true }) : die)),
          cascade: (cascade) => ({ ...cascade, acts: [...cascade.acts, row] }),
        });
        const withApplause = float(lit, middle.x - 40, middle.y - 58, `+${applause}`, "applause");
        return { model: holdFor(float(withApplause, middle.x + 40, middle.y - 58, `×${encore}`, "encore"), ACT_MS) };
      },
      leadActFound: ({ lead }) => ({ model: holdFor(UiStruct.evolve(model, { cascade: (cascade) => ({ ...cascade, lead: Option.some(lead) }) }), LEAD_MS) }),
      // A multiplier of 1 changes nothing, so it is shown in the programme without a pause or a count.
      ensembleCounted: ({ ensemble }) => {
        const shown = UiStruct.evolve(model, { cascade: (cascade) => ({ ...cascade, ensemble: Option.some(ensemble) }) });
        return {
          model:
            ensemble > 1
              ? holdFor(float(shown, STAGE_CENTRE.x, STAGE_CENTRE.y - 50, `×${counted(ensemble)}`, "ensemble"), ENSEMBLE_MS)
              : holdFor(shown, LEAD_MS),
        };
      },
      eclatCounted: ({ eclat }) => {
        const shown = UiStruct.evolve(model, { cascade: (cascade) => ({ ...cascade, eclat: Option.some(eclat) }) });
        return {
          model: eclat !== 1 ? holdFor(float(shown, STAGE_CENTRE.x, STAGE_CENTRE.y - 50, `×${counted(eclat)}`, "eclat"), ECLAT_MS) : holdFor(shown, LEAD_MS),
        };
      },
      turnScored: ({ score, encounterScore }) => ({
        model: holdFor(
          float(
            UiStruct.evolve(model, {
              cascade: (cascade) => ({ ...cascade, turnScore: Option.some(score), turnScoreAt: Option.some(model.clock) }),
              shown: (shown) => ({ ...shown, score: encounterScore }),
            }),
            STAGE_CENTRE.x,
            STAGE_CENTRE.y + 10,
            `+${score}`,
            "score",
          ),
          TURN_SCORED_MS,
        ),
      }),
      momentumTriggered: () => ({ model: note(model, "Momentum") }),
      dieUpgraded: ({ die, to }) => ({ model: withDie(model, die, (sprite) => UiStruct.evolve(sprite, { size: to })) }),
      dieDecayed: ({ die, to }) => ({ model: withDie(model, die, (sprite) => UiStruct.evolve(sprite, { size: to })) }),
      dieRemoved: ({ die }) => ({ model: withoutDie(model, die) }),
      dieDiscarded: ({ die }) => ({ model: withoutDie(model, die) }),
      // Revived and gained dice reach the stage with the next roll, sized by the pool then.
      dieRevived: () => ({ model }),
      dieGained: () => ({ model }),
      rewardDeclined: () => ({ model }),
      bouquetsGained: ({ bouquets }) => ({ model: note(model, `+${bouquets} bouquets`) }),
      roundSkipped: () => ({ model: note(model, "Round skipped") }),
      favourGranted: ({ favour }) => ({ model: note(model, favourCatalogue[favour].name) }),
      juryRedrawn: ({ to }) => ({ model: note(model, `Jury redrawn: ${RULES[to].name}`) }),
      // The Jury's rule is shown with the round's offers, not as a note.
      juryDrawn: () => ({ model }),
      lineUpAlreadySeen: ({ name }) => ({ model: note(model, `The Eye: ${name} was already scored`) }),
      actLevelLost: ({ level }) => ({ model: note(model, `The Tide: an act drops to level ${level}`) }),
      alterationTaken: () => ({ model: note(model, "Alteration taken") }),
      actLeveled: ({ level }) => ({ model: note(model, `Act at level ${level}`) }),
      // A Charm acting: its count floats over the die it belongs to and beside the Charm, and adds to the act row it acted on.
      charmTriggered: ({ slot, effect, count, act, die }) => {
        const text = CHARM_COUNT_TEXT[effect](count);
        const tone = CHARM_TONE[effect];
        const credited =
          effect === "applause"
            ? creditRow(model, act, (row) => ({ ...row, applause: row.applause + count }))
            : effect === "encore"
              ? creditRow(model, act, (row) => ({ ...row, encore: row.encore + count }))
              : model;
        // A retrigger is told beside the Charm alone: the die's repeated score floats when it comes.
        const over = die === undefined || effect === "retrigger" ? credited : floatOverDie(credited, die, text, tone);
        const popped = popCharm(over, slot, text, tone);
        return { model: effect === "eclatMultiplied" ? holdFor(shaken(popped), MULTIPLIED_MS) : holdFor(popped, ADDED_MS) };
      },
      dieScoredAgain: ({ act, die, applause }) => ({
        model: holdFor(
          floatOverDie(
            creditRow(model, act, (row) => ({ ...row, applause: row.applause + applause })),
            die,
            `+${applause}`,
            "applause",
          ),
          ADDED_MS,
        ),
      }),
      charmGained: ({ charm }) => ({ model: note(model, `${charmByIdentifier(charm).name} gained`) }),
      charmReplaced: ({ charm }) => ({ model: note(model, `${charmByIdentifier(charm).name} gained`) }),
      charmLetGo: () => ({ model }),
      charmMoved: () => ({ model }),
      charmBroke: ({ charm }) => ({ model: note(model, `${charmByIdentifier(charm).name} broke`) }),
      // The die shows its new value as a roll would show it.
      dieTurned: ({ die, to }) => rollDice(model, [{ die, value: to }]),
      // A trait's count floats over its die; the act it built already holds it.
      traitTriggered: ({ die, effect }) => {
        const floated = floatOverDie(model, die, traitCountText(effect), traitTone(effect));
        return { model: holdFor("eclatTimes" in effect ? shaken(floated) : floated, TRAIT_MS) };
      },
      dieMuted: ({ die }) => ({ model: holdFor(floatOverDie(model, die, "Muted", "muted"), MUTED_MS) }),
      glassShattered: ({ die }) => ({ model: holdFor(floatOverDie(model, die, "Shattered!", "info"), ADDED_MS) }),
      alterationUsed: ({ dice }) => ({
        model: note(
          Array.reduce(dice, model, (turned, id) => turnedOver(turned, id, showingValueOf(model, id))),
          "Alteration used",
        ),
      }),
      claqueUsed: () => ({ model: note(model, "Claque") }),
      sleeveFilled: () => ({ model: note(model, "Sleeve filled") }),
      sleeveItemDiscarded: () => ({ model }),
      encounterWon: () => ({ model: note(model, "Cleared") }),
      bowOffered: () => ({ model: note(model, "The goal is reached: Bow or Curtain call") }),
      bowed: () => ({ model: note(model, "Bow") }),
      curtainCalled: ({ lastTurn }) => ({ model: note(model, `Curtain call through turn ${lastTurn}`) }),
      wordOfMouthCarried: ({ score }) => ({ model: note(model, `Word of mouth carries ${score} into the next encounter`) }),
      wordOfMouthLanded: ({ score }) => ({ model: note(model, `Word of mouth starts this encounter at ${score}`) }),
      ovationEarned: () => ({ model: note(model, "Ovation!") }),
      encounterLost: () => ({ model: note(model, "Goal missed") }),
      runWon: () => ({ model }),
      defeat: () => ({ model }),
    }),
  );

const LOG_LIMIT = 300;

// Writes the event's line, if it has one, at the end of the run log.
const withLogged = (model: Model, event: GameEvent): Model =>
  Option.match(logLine(event), {
    onNone: () => model,
    onSome: (line) => UiStruct.evolve(model, { log: (log) => Array.takeRight([...log, line], LOG_LIMIT) }),
  });

// An event that makes a sound adds the command that plays it, unless sound is muted.
const sounding = (model: Model, event: GameEvent, played: Transition): Transition => {
  const kind = soundOf(event);
  return kind === undefined || model.settings.muted ? played : { ...played, commands: [...(played.commands ?? []), PlaySound.make({ kind })] };
};

// Replays the next queued event once the previous one has had its time.
export const replayNext = (model: Model): Transition =>
  canReplay(model)
    ? pipe(
        Array.head(model.queue),
        Option.match({
          onNone: () => ({ model }),
          onSome: (event) => sounding(model, event, playEvent(withLogged(UiStruct.evolve(model, { queue: Array.drop(1) }), event), event)),
        }),
      )
    : { model };
