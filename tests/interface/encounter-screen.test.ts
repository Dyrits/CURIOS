// The encounter screen against the real engine: input becomes engine actions, and the screen shows what the engine's events say.
// Every test runs the screen's update with no DOM and no canvas.
// The first two use Effect UI's Story steps, which make the opening's Commands explicit; the rest run the Commands for real, as the runtime would, and let frames pass.

import { Component } from "@effect/ui";
import { Story } from "@effect/ui/testing";
import { Array, Effect, Option } from "effect";
import { describe, expect, test } from "vitest";

import { PlaceDice, SaveText } from "../../src/interface/command";
import { Message } from "../../src/interface/message";
import { type Model, modelForSeed } from "../../src/interface/model";
import { isIdle, shownDice } from "../../src/interface/playback";
import { scatter } from "../../src/interface/stage";
import { App } from "../../src/interface/view";

import { afterFrames, defaultFlags, dispatch, FRAME_MS, offeredWith, opened, openedWith, phaseOf, playedOut, SEED, settled } from "./support";

const spotOf = (screen: Model, die: number) => {
  const sprite = Array.findFirst(screen.dice, (candidate) => candidate.id === die);
  return Option.getOrThrow(sprite);
};

describe("opening a run", () => {
  test("replays the engine opening and offers the round to the player", () => {
    Effect.gen(function* () {
      const s = yield* Story.make(App, defaultFlags);
      s.given(modelForSeed(SEED));
      // runStarted, juryDrawn, roundOffered
      for (let i = 0; i < 3; i++) s.send(Message.TickedFrame({ deltaTime: FRAME_MS }));
      expect(isIdle(s.model)).toBe(true);
      expect(phaseOf(s.model)).toBe("roundChoice");
      expect(s.model.dice).toHaveLength(0);
    }).pipe(Effect.scoped, Effect.runSync);
  });

  test("sends the chosen encounter to the engine, rolls the four dice and lands them before the player may act", () => {
    const uniforms = Array.makeBy(800, (index) => ((index * 37) % 101) / 101);
    Effect.gen(function* () {
      const s = yield* Story.make(App, defaultFlags);
      // Sound is muted here, so that the only Commands are the ones this test is about.
      s.given({ ...offeredWith(SEED), settings: { ...offeredWith(SEED).settings, muted: true }, dirty: false })
        .send(Message.ClickedOffer({ index: 0 }))
        // The first frame after an action saves the run.
        .send(Message.TickedFrame({ deltaTime: FRAME_MS }))
        .expectHas(SaveText)
        .resolve(SaveText, Component.noop);
      // turnStarted, diceRolled (encounterStarted was replayed by the first frame)
      s.send(Message.TickedFrame({ deltaTime: FRAME_MS }))
        .send(Message.TickedFrame({ deltaTime: FRAME_MS }))
        .expectHas(PlaceDice)
        .resolve(PlaceDice, Message.CompletedPlaceDice({ placements: scatter([1, 2, 3, 4], [], uniforms) }));
      // A throw takes 700 ms to land.
      for (let i = 0; i < 24; i++) s.send(Message.TickedFrame({ deltaTime: FRAME_MS }));
      expect(isIdle(s.model)).toBe(true);
      expect(phaseOf(s.model)).toBe("encounter");
      expect(s.model.dice).toHaveLength(4);
      expect(s.model.shown.goal).toBe(s.model.state.encounter.goal);
      expect(s.model.shown.rerollsLeft).toBe(s.model.state.encounter.rerollsLeft);
    }).pipe(Effect.scoped, Effect.runSync);
  });

  test("shows each die with the value the engine rolled, never one of its own", () => {
    const screen = opened();
    const engineValues = screen.state.pool.map((die) => die.faces[die.showing]?.value);
    expect(screen.dice.map((die) => die.value)).toEqual(engineValues);
  });

  test("lands the dice without overlapping, whatever the seed", () => {
    const overlapping = Array.makeBy(40, (seed) => openedWith(seed + 1)).filter((screen) =>
      Array.some(screen.dice, (die, index) =>
        Array.some(screen.dice, (other, otherIndex) => index < otherIndex && Math.hypot(die.x - other.x, die.y - other.y) < 100),
      ),
    );
    expect(overlapping).toHaveLength(0);
  });
});

describe("choosing dice and rerolling", () => {
  test("sends a reroll of the chosen dice to the engine and spends one reroll", () => {
    const start = opened();
    const chosen = dispatch(dispatch(start, Message.ToggledDie({ die: 2 })), Message.ToggledDie({ die: 3 }));
    const rerolled = dispatch(chosen, Message.ClickedReroll());
    expect(rerolled.state.encounter.rerollsLeft).toBe(start.state.encounter.rerollsLeft - 1);
    expect(rerolled.selected).toEqual([]);
    expect(rerolled.queue.map((event) => event.type)).toEqual(["rerollSpent", "diceRolled"]);

    const landed = settled(rerolled);
    expect(isIdle(landed)).toBe(true);
    expect(landed.shown.rerollsLeft).toBe(start.state.encounter.rerollsLeft - 1);
  });

  test("keeps the dice that were not rerolled exactly where the player saw them, in their act rows once sorted", () => {
    const start = opened();
    const seen = shownDice(start);
    const rerolled = afterFrames(dispatch(dispatch(start, Message.ToggledDie({ die: 2 })), Message.ClickedReroll()), 4);
    for (const die of [1, 3, 4]) {
      const at = Array.findFirst(seen, (candidate) => candidate.id === die);
      expect(spotOf(rerolled, die)).toMatchObject({ x: Option.getOrThrow(at).x, y: Option.getOrThrow(at).y });
    }
  });

  test("lands a rerolled die clear of the dice that stayed", () => {
    const start = opened();
    const rerolled = settled(dispatch(dispatch(start, Message.ToggledDie({ die: 2 })), Message.ClickedReroll()));
    const moved = spotOf(rerolled, 2);
    for (const die of [1, 3, 4]) {
      const kept = spotOf(rerolled, die);
      expect(Math.hypot(moved.x - kept.x, moved.y - kept.y)).toBeGreaterThanOrEqual(100);
    }
  });

  test("leaves the engine untouched when a reroll names no dice, and says why", () => {
    const start = opened();
    const refused = dispatch(start, Message.ClickedReroll());
    expect(refused.state).toBe(start.state);
    expect(Option.isSome(refused.rejection)).toBe(true);
  });

  test("ignores input while the turn is still being replayed", () => {
    const start = opened();
    const rerolling = dispatch(dispatch(start, Message.ToggledDie({ die: 1 })), Message.ClickedReroll());
    const meanwhile = [Message.ToggledDie({ die: 2 }), Message.ClickedReroll(), Message.ClickedCommit()].reduce(dispatch, rerolling);
    expect(meanwhile.selected).toEqual([]);
    expect(Option.isNone(meanwhile.rejection)).toBe(true);
    expect(meanwhile.state.encounter.turn).toBe(start.state.encounter.turn);
    expect(meanwhile.state.encounter.rerollsLeft).toBe(start.state.encounter.rerollsLeft - 1);
  });
});

describe("committing a turn", () => {
  test("moves the score and the goal bar to the score the engine reports, not one the screen computed", () => {
    const start = opened();
    const committed = settled(dispatch(start, Message.ClickedCommit()));
    expect(committed.shown.score).toBe(committed.state.encounter.score);
    expect(Math.round(committed.scoreCounter)).toBe(committed.state.encounter.score);
    expect(Option.isSome(committed.cascade.turnScore) || committed.cascade.acts.length === 0).toBe(true);
    expect(committed.shown.turn).toBe(committed.state.encounter.turn);
  });

  test("replays one act row per act the engine scored, with the engine numbers", () => {
    const start = opened();
    const committed = dispatch(start, Message.ClickedCommit());
    const scored = committed.queue.flatMap((event) => (event.type === "actScored" ? [event] : []));
    const midway = afterFrames(committed, 80);
    expect(midway.cascade.acts.length).toBeGreaterThan(0);
    expect(midway.cascade.acts.map((row) => [row.applause, row.encore])).toEqual(
      scored.slice(0, midway.cascade.acts.length).map((event) => [event.applause, event.encore]),
    );
  });

  test("leaves a choice to the engine and goes on once it is answered", () => {
    // On this seed the first turn scores every die, so Momentum opens a choice.
    const committed = settled(dispatch(openedWith(6), Message.ClickedCommit()));
    expect(phaseOf(committed)).toBe("pending");
    const refused = dispatch(committed, Message.ClickedCommit());
    expect(refused.state).toBe(committed.state);
    const upgraded = settled(dispatch(committed, Message.ChoseUpgrade({ die: 1 })));
    expect(phaseOf(upgraded)).toBe("encounter");
    expect(upgraded.dice.find((die) => die.id === 1)?.size).toBe(8);
  });
});

describe("the end of an encounter", () => {
  test("shows the goal bar at the score the engine ended on and offers Skip the shop when it is cleared", () => {
    const cleared = playedOut(openedWith(10));
    expect(phaseOf(cleared)).toBe("cleared");
    expect(cleared.shown.score).toBe(cleared.state.encounter.score);
    const nextRound = settled(dispatch(cleared, Message.ClickedSkipShop()));
    expect(phaseOf(nextRound)).toBe("roundChoice");
    expect(nextRound.state.round).toBe(2);
    expect(nextRound.dice).toHaveLength(0);
  });

  test("offers a new run once the run is lost", () => {
    const lost = playedOut(openedWith(4));
    expect(phaseOf(lost)).toBe("defeat");
    const again = settled(dispatch(lost, Message.ClickedNewRun()));
    expect(phaseOf(again)).toBe("roundChoice");
    expect(again.state.seed).not.toBe(lost.state.seed);
  });
});
