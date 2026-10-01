// A run's entry points: starting one from a seed, and applying the player's actions to it.

import type { Action } from "./actions";
import { moveCharm } from "./charms";
import { answer } from "./choices";
import { newD6 } from "./dice";
import { bow, commit, curtainCall, fit, reroll } from "./encounter";
import { seededGenerator } from "./random";
import { chooseEncounter, cycleOf, noEncounterYet, openRound, skipShop } from "./round";
import { buy, leaveShop, refresh, reserve, sell, toShop } from "./shop";
import { useAlteration, useClaque } from "./sleeves";
import type { BowChoice, RoundChoice, RunState, ShopPhase } from "./state";
import { type Applied, rejected, type Step } from "./step";
import { skipRound } from "./taking-favours";
import { useTrick } from "./tricks";
import { defaultTuning, type Tuning } from "./tuning";

export function startRun(seed: number, tuning: Tuning = defaultTuning()): Applied {
  const dice = [1, 2, 3, 4].map(newD6);
  const start: RunState = {
    seed,
    tuning,
    generator: seededGenerator(seed),
    pool: dice,
    removed: [],
    favoursSeen: [],
    favourDoubled: false,
    juryRules: {},
    juryUsed: [],
    patronages: [],
    patronageOffers: {},
    wordOfMouth: 0,
    nextEncounter: { rerolls: 0 },
    shopPerks: { freeCharms: 0, freeRefresh: false },
    nextDieIdentifier: dice.length + 1,
    actLevels: {},
    scorings: {},
    bouquets: tuning.startingBouquets,
    parasols: 0,
    carried: [],
    tricks: [{ id: "nudge", copies: 1, strain: 0 }, null],
    charms: [],
    tally: { roundsSkipped: 0, alterationsUsed: 0, levelsBought: 0 },
    sleeves: [null, null],
    round: 1,
    // Overwritten at once by the first round's opening, which draws the first Jury's rule.
    cycle: cycleOf(1, "academy"),
    phase: { kind: "roundChoice", offers: [] },
    encounter: noEncounterYet,
  };
  const first = openRound(start, 1);
  return { ...first, events: [{ type: "runStarted", seed }, ...first.events] };
}

// Applies one player action. Each action is legal only in its phase; a refused action changes nothing.
export function apply(state: RunState, action: Action): Step {
  switch (state.phase.kind) {
    case "roundChoice":
      return applyDuringRoundChoice(state, state.phase, action);
    case "encounter":
      return applyDuringEncounter(state, action);
    case "pending":
      return action.type === "answer" ? answer(state, state.phase.choices, action.choice) : rejected("choicePending");
    case "bowChoice":
      return applyAtBowChoice(state, state.phase, action);
    case "shop":
      return applyInShop(state, state.phase, action);
    case "cleared":
      return applyWhenCleared(state, action);
    case "victory":
    case "defeat":
      return rejected("outOfPhase");
    default:
      return unhandled(state.phase);
  }
}

function applyDuringRoundChoice(state: RunState, phase: RoundChoice, action: Action): Step {
  switch (action.type) {
    case "chooseEncounter":
      return chooseEncounter(state, phase, action.index);
    case "skipRound":
      return skipRound(state, phase);
    case "moveCharm":
      return moveCharm(state, action.from, action.to);
    case "reroll":
    case "commit":
    case "fit":
    case "useAlteration":
    case "useClaque":
    case "useTrick":
    case "skipShop":
    case "bow":
    case "curtainCall":
    case "toShop":
    case "buy":
    case "sell":
    case "refresh":
    case "reserve":
    case "leaveShop":
    case "answer":
      return rejected("outOfPhase");
    default:
      return unhandled(action);
  }
}

function applyWhenCleared(state: RunState, action: Action): Step {
  switch (action.type) {
    case "toShop":
      return toShop(state);
    case "skipShop":
      return skipShop(state);
    case "moveCharm":
      return moveCharm(state, action.from, action.to);
    case "chooseEncounter":
    case "skipRound":
    case "reroll":
    case "commit":
    case "fit":
    case "useAlteration":
    case "useClaque":
    case "useTrick":
    case "bow":
    case "curtainCall":
    case "buy":
    case "sell":
    case "refresh":
    case "reserve":
    case "leaveShop":
    case "answer":
      return rejected("outOfPhase");
    default:
      return unhandled(action);
  }
}

// In the shop, the wares can be bought, Charms sold and moved, the shop refreshed, and the shop left.
function applyInShop(state: RunState, phase: ShopPhase, action: Action): Step {
  switch (action.type) {
    case "buy":
      return buy(state, phase, action);
    case "sell":
      return sell(state, phase, action.slot);
    case "refresh":
      return refresh(state, phase);
    case "reserve":
      return reserve(state, phase, action.ware);
    case "moveCharm":
      return moveCharm(state, action.from, action.to);
    case "leaveShop":
      return leaveShop(state);
    case "chooseEncounter":
    case "skipRound":
    case "reroll":
    case "commit":
    case "fit":
    case "useAlteration":
    case "useClaque":
    case "useTrick":
    case "toShop":
    case "skipShop":
    case "bow":
    case "curtainCall":
    case "answer":
      return rejected("outOfPhase");
    default:
      return unhandled(action);
  }
}

// The goal was reached early: only the Bow and the Curtain call are legal.
function applyAtBowChoice(state: RunState, phase: BowChoice, action: Action): Step {
  switch (action.type) {
    case "bow":
      return bow(state);
    case "curtainCall":
      return curtainCall(state, phase);
    case "chooseEncounter":
    case "skipRound":
    case "reroll":
    case "commit":
    case "fit":
    case "moveCharm":
    case "useAlteration":
    case "useClaque":
    case "useTrick":
    case "skipShop":
    case "toShop":
    case "buy":
    case "sell":
    case "refresh":
    case "reserve":
    case "leaveShop":
    case "answer":
      return rejected("outOfPhase");
    default:
      return unhandled(action);
  }
}

function applyDuringEncounter(state: RunState, action: Action): Step {
  switch (action.type) {
    case "reroll":
      return reroll(state, action.dice);
    case "commit":
      return commit(state);
    case "fit":
      return fit(state, action.toRequest);
    case "moveCharm":
      return moveCharm(state, action.from, action.to);
    case "useAlteration":
      return useAlteration(state, action.sleeve, action.dice);
    case "useClaque":
      return useClaque(state, action.sleeve);
    case "useTrick":
      return useTrick(state, action.slot, action.targets);
    case "chooseEncounter":
    case "skipRound":
    case "skipShop":
    case "bow":
    case "curtainCall":
    case "toShop":
    case "buy":
    case "sell":
    case "refresh":
    case "reserve":
    case "leaveShop":
    case "answer":
      return rejected("outOfPhase");
    default:
      return unhandled(action);
  }
}

// Makes the compiler list every action or event a switch forgets.
function unhandled(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}
