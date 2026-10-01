// A turn within an encounter: rerolling chosen dice, then committing to score the line-up.

import { bowRewards, curtainEnd, ovationEarned } from "./bow";
import { afterRoll, rememberReroll, rememberTurn, settleCharms } from "./charms";
import { LARGEST_SIZE, rollDice, size } from "./dice";
import type { GameEvent } from "./events";
import { previewFit, previewLineUp } from "./line-up";
import { beginTurn, countScorings, covers } from "./mastery";
import { momentum } from "./momentum";
import { applied, openChoice } from "./pool";
import { drawFraction } from "./random";
import { currentRequest } from "./request";
import { resolveRequest } from "./request-resolution";
import { clearEncounter } from "./round";
import { hideIfFrightened } from "./scandal";
import type { BowChoice, DieIdentifier, RunState, TrickIdentifier } from "./state";
import { type Applied, rejected, type Step } from "./step";
import { settleTraits, traitEvents } from "./trait-effects";
import { trickCatalogue } from "./tricks";
import type { ActKind } from "./tuning";

export function reroll(state: RunState, dice: readonly DieIdentifier[]): Step {
  const { encounter } = state;
  if (encounter.rerollsLeft <= 0) return rejected("noRerollsLeft");
  if (dice.length === 0) return rejected("noDiceChosen");
  const chosen = new Set(dice);
  if (chosen.size < dice.length) return rejected("dieChosenTwice");
  if (dice.some((id) => !state.pool.some((die) => die.id === id))) return rejected("dieNotInPool");

  const rerollsLeft = encounter.rerollsLeft - 1;
  const roll = rollDice(state.pool, chosen, state.generator);
  const turned = afterRoll(state, roll.pool, roll.rolls);
  const rerolled = [...new Set([...encounter.rerolled, ...dice])];
  // The Fog hides one of the dice just rolled.
  const foggy = hideIfFrightened({ ...state, pool: turned.pool, generator: roll.generator, encounter: { ...encounter, rerollsLeft, rerolled } }, dice);
  return {
    kind: "applied",
    state: rememberReroll(foggy.state),
    events: [{ type: "rerollSpent", rerollsLeft }, { type: "diceRolled", rolls: roll.rolls }, ...turned.events, ...foggy.events],
  };
}

// Switches the turn's line-up as Fit offers, for the rest of the turn.
export function fit(state: RunState, toRequest: boolean): Step {
  if (previewFit(state)?.toRequest !== toRequest) return rejected("fitUnavailable");
  return {
    kind: "applied",
    state: { ...state, encounter: { ...state.encounter, fitted: toRequest } },
    events: [{ type: "fitChosen", toRequest }],
  };
}

// Scores the line-up, settles its traits, resolves the turn's request, then Momentum if every die scored, and carries on to the turn's end once no choice is pending.
// A failed Snub voids the score; a failed Heckle asks which die decays, before any Momentum choice.
export function commit(state: RunState): Applied {
  const lineUp = previewLineUp(state);
  // The traits settle first, so that a Parasol a Sheltering face earned this turn wards its request.
  const traited = settleTraits(state, lineUp);
  // Charms that shelter grant their Parasols here too, for the same reason.
  const sheltered = settleCharms(
    traited.state,
    lineUp.acts.map(({ act }) => act),
  );
  const settled = { state: sheltered.state, events: [...traited.events, ...sheltered.events] };
  // The scorings count before the request resolves, so that a star this turn earns can fulfil it.
  const request = currentRequest(settled.state.encounter);
  const coveredBefore = request !== undefined && covers(settled.state, request);
  const counted = countScorings(settled.state, lineUp);
  const resolved = resolveRequest(counted.state, lineUp, coveredBefore);
  // The Eye: a line-up already scored this encounter scores nothing.
  const seen = state.encounter.rule === "eye" && state.encounter.lineUps.includes(lineUp.name);
  const turnScore = resolved.voided || seen ? 0 : lineUp.score;
  const score = resolved.state.encounter.score + turnScore;
  // An act scored again extends its streak by a turn; an act missing from the line-up loses it.
  // The streak an act keeps is the turns it scored, without the step a Metronome die adds to what it counts.
  const streaks = Object.fromEntries(lineUp.acts.map(({ act }) => [act, (state.encounter.streaks[act] ?? 0) + 1]));
  const lineUps = state.encounter.lineUps.includes(lineUp.name) ? state.encounter.lineUps : [...state.encounter.lineUps, lineUp.name];
  const turn = { acts: lineUp.acts.map(({ act }) => act), rerolledAny: state.encounter.rerolled.length > 0 };
  // The Tide: each act scored loses a level, after it scored.
  const tide = tideOf(
    resolved.state,
    lineUp.acts.map(({ act }) => act),
  );
  const scored = rememberTurn({ ...tide.state, encounter: { ...tide.state.encounter, score, streaks, lineUps, hidden: [] } }, turn);
  const traits = traitEvents(lineUp);
  const cascade: GameEvent[] = [
    ...lineUp.acts.flatMap(({ act, dice, beforeCharms, level, streak }, position): GameEvent[] => [
      ...traits.building(position),
      { type: "actScored", act, dice, applause: beforeCharms.applause, encore: beforeCharms.encore, level, streak },
      ...lineUp.muted.filter((muted) => muted.act === position).map(({ die }): GameEvent => ({ type: "dieMuted", die, act: position })),
    ]),
    ...(lineUp.lead === undefined ? [] : [{ type: "leadActFound", lead: lineUp.lead } as const]),
    ...lineUp.charmEvents,
    { type: "ensembleCounted", ensemble: lineUp.ensemble },
    ...traits.beforeEclat,
    { type: "eclatCounted", eclat: lineUp.eclat },
    ...settled.events,
    ...resolved.events,
    ...counted.events,
    ...(seen ? [{ type: "lineUpAlreadySeen", name: lineUp.name } as const] : []),
    { type: "turnScored", score: turnScore, encounterScore: score },
    ...traits.afterScore,
    ...tide.events,
  ];
  const paid = momentum(scored, lineUp);
  const events = [...cascade, ...paid.events];
  const asked = resolved.decays ? openChoice(paid.state, { type: "heckle" }) : paid.state;
  return asked.phase.kind === "pending" ? applied(asked, events) : conclude(asked, events);
}

// Ends a scored turn once its choices are made: ends the run when no die is left, then, with the goal reached, wins on the last turn (or the Curtain call's last request) or offers the Bow and the Curtain call once; otherwise loses after the last turn or starts the next turn.
export function conclude(state: RunState, events: readonly GameEvent[]): Applied {
  const { encounter } = state;
  const { goal, score, turn, turns } = encounter;
  if (state.pool.length === 0) {
    return applied({ ...state, phase: { kind: "defeat", reason: "emptyPool" } }, [...events, { type: "defeat", reason: "emptyPool" }]);
  }
  // The encounter was won and only its choices remained.
  if (encounter.won === true) return finish(state, events);
  if (score >= goal) {
    if (turn >= turns) return win(state, events);
    if (encounter.curtain === true) return turn >= curtainEnd(encounter) ? win(state, events) : startNextTurn(state, events);
    return offerBow(state, events);
  }
  if (turn >= turns) {
    return applied({ ...state, phase: { kind: "defeat", reason: "goalMissed" } }, [
      ...events,
      { type: "encounterLost", score, goal },
      { type: "defeat", reason: "goalMissed" },
    ]);
  }
  return startNextTurn(state, events);
}

function startNextTurn(state: RunState, events: readonly GameEvent[]): Applied {
  const roll = rollDice(state.pool, new Set(state.pool.map((die) => die.id)), state.generator);
  const turned = afterRoll(state, roll.pool, roll.rolls);
  const frightened = hideIfFrightened({
    ...state,
    pool: turned.pool,
    generator: roll.generator,
    phase: { kind: "encounter" },
    encounter: { ...state.encounter, turn: state.encounter.turn + 1, fitted: false, claqued: false, carrying: [], rerolled: [], tricked: [] },
  });
  const begun = beginTurn(frightened.state);
  return applied(begun.state, [
    ...events,
    { type: "turnStarted", turn: state.encounter.turn + 1 },
    ...begun.events,
    { type: "diceRolled", rolls: roll.rolls },
    ...turned.events,
    ...frightened.events,
  ]);
}

// The Tide: each act scored that is above level 1 loses a level.
function tideOf(state: RunState, acts: readonly ActKind[]): { state: RunState; events: readonly GameEvent[] } {
  if (state.encounter.rule !== "tide") return { state, events: [] };
  const levels = { ...state.actLevels };
  const events: GameEvent[] = [];
  for (const act of acts) {
    const level = levels[act] ?? 1;
    if (level <= 1) continue;
    levels[act] = level - 1;
    events.push({ type: "actLevelLost", act, level: level - 1 });
  }
  return { state: { ...state, actLevels: levels }, events };
}

// The goal is reached before the last turn and no Curtain call runs: the player bows or calls the curtain, once.
function offerBow(state: RunState, events: readonly GameEvent[]): Applied {
  const { turn } = state.encounter;
  const { pay, wordOfMouth } = bowRewards(state);
  const canCurtain = turn < curtainEnd(state.encounter);
  return applied({ ...state, phase: { kind: "bowChoice", canCurtain, pay, wordOfMouth } }, [
    ...events,
    { type: "bowOffered", turn, canCurtain, pay, wordOfMouth },
  ]);
}

// Ends the encounter at the goal, before the last turn, for its pay and Word of mouth, and never with an Ovation.
export function bow(state: RunState): Step {
  const { turn } = state.encounter;
  const { turnsLeft } = bowRewards(state);
  const bowed = { ...state, encounter: { ...state.encounter, bowed: true } };
  return win(bowed, [{ type: "bowed", turn, turnsLeft }]);
}

// Commits to every request left, with full penalties, and starts the next turn.
export function curtainCall(state: RunState, phase: BowChoice): Step {
  if (!phase.canCurtain) return rejected("curtainUnavailable");
  const lastTurn = curtainEnd(state.encounter);
  return startNextTurn({ ...state, encounter: { ...state.encounter, curtain: true } }, [{ type: "curtainCalled", lastTurn }]);
}

// The encounter is won: a clean performance first offers its Ovation, and every choice is made before the bill.
function win(state: RunState, events: readonly GameEvent[]): Applied {
  const { score, goal } = state.encounter;
  const won = { ...state, encounter: { ...state.encounter, won: true } };
  const told: readonly GameEvent[] = [...events, { type: "encounterWon", score, goal }];
  if (!ovationEarned(won.encounter)) return withJuryTrick(won, told);
  const canUpgrade = won.pool.some((die) => size(die) < LARGEST_SIZE);
  return applied(openChoice(withTrickChoice(won), { type: "ovation", canUpgrade }), [...told, { type: "ovationEarned" }]);
}

// Clearing a Jury offers one of three Tricks, chosen at random, before the bill; the Academy offers none.
function withTrickChoice(state: RunState): RunState {
  if (state.encounter.kind !== "jury") return state;
  let generator = state.generator;
  const ids = Object.keys(trickCatalogue) as TrickIdentifier[];
  const shuffled = [...ids];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const drawn = drawFraction(generator);
    generator = drawn.generator;
    const other = Math.floor(drawn.fraction * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other] as TrickIdentifier, shuffled[index] as TrickIdentifier];
  }
  return openChoice({ ...state, generator }, { type: "trick", options: shuffled.slice(0, 3) });
}

function withJuryTrick(state: RunState, events: readonly GameEvent[]): Applied {
  const asked = withTrickChoice(state);
  return asked === state ? finish(state, events) : applied(asked, events);
}

// Pays the won encounter's bill.
function finish(state: RunState, events: readonly GameEvent[]): Applied {
  const cleared = clearEncounter(state);
  return applied(cleared.state, [...events, ...cleared.events]);
}
