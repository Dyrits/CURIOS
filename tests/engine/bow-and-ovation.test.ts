// Reaching the goal: the Bow or Curtain call before the last turn, Word of mouth, and the Ovation of a clean performance.
import { describe, expect, it } from "vitest";
import { type Action, apply, defaultTuning, type Request, type RunState } from "../../src/engine";
import { anEncounter, applied, enteringAnEncounter } from "./fixture";
import { aRequest, pair } from "./request-fixture";

const commit: Action = { type: "commit" };
const bow: Action = { type: "bow" };
const curtainCall: Action = { type: "curtainCall" };
const typesOf = (events: readonly { readonly type: string }[]) => events.map((event) => event.type);

// A 6 with a 1 left out is a lone High die worth 12, and the 1 keeps Momentum away.
const showing = [6, 1];
const anotherHand = { ...defaultTuning(), turns: 7 };
// Six Wishes for a Pair, none of which costs anything when missed.
const sixWishes = (): Request[] => Array.from({ length: 6 }, () => aRequest("wish", [pair]));
const fulfilled = (request: Request): Request => ({ ...request, result: "fulfilled" });

// An encounter on this turn whose next commit reaches a goal of 10 (score 12).
function reaching(turn: number, overrides: Parameters<typeof anEncounter>[0] = {}): RunState {
  return anEncounter({ showing, goal: 10, turn, requests: sixWishes(), ...overrides });
}

describe("reaching the goal before the last turn", () => {
  it("opens the choice of a Bow or a Curtain call once, showing what a Bow would give", () => {
    // Turn 2 leaves 4 turns: 2 bouquets each. Word of mouth is goal × goal ÷ (4 × score) = 100 ÷ 48, rounded down.
    const { state, events } = applied(apply(reaching(2), commit));

    expect(state.phase).toEqual({ kind: "bowChoice", canCurtain: true, pay: 8, wordOfMouth: 2 });
    expect(events).toContainEqual({ type: "bowOffered", turn: 2, canCurtain: true, pay: 8, wordOfMouth: 2 });
    expect(typesOf(events)).not.toContain("encounterWon");
  });

  it("allows nothing but the Bow or the Curtain call while it is open", () => {
    const { state } = applied(apply(reaching(2), commit));

    for (const action of [commit, { type: "reroll", dice: [1] }, { type: "fit", toRequest: true }] as const) {
      expect(apply(state, action)).toEqual({ kind: "rejected", reason: "outOfPhase" });
    }
  });

  it("is not offered again once a Curtain call runs", () => {
    const called = applied(apply(applied(apply(reaching(2), commit)).state, curtainCall)).state;
    const next = applied(apply({ ...called, pool: reaching(3).pool }, commit));

    expect(next.state.phase.kind).toBe("encounter");
    expect(typesOf(next.events)).not.toContain("bowOffered");
  });

  it("cannot be answered by a Bow or Curtain call outside its phase", () => {
    for (const action of [bow, curtainCall]) {
      expect(apply(reaching(2), action)).toEqual({ kind: "rejected", reason: "outOfPhase" });
    }
  });
});

describe("a Bow", () => {
  it("ends the encounter, paying the bounty and 2 bouquets per turn left", () => {
    const state = reaching(2);
    const before = state.bouquets;
    const { bounty } = state.encounter;

    const opened = applied(apply(state, commit)).state;
    const { state: cleared, events } = applied(apply(opened, bow));

    expect(cleared.phase).toEqual({
      kind: "cleared",
      bill: {
        lines: [
          { source: "bounty", bouquets: bounty },
          { source: "bow", bouquets: 8 },
        ],
        total: bounty + 8,
      },
    });
    expect(cleared.bouquets).toBe(before + bounty + 8);
    expect(typesOf(events)).toEqual(["bowed", "encounterWon", "bouquetsGained", "bouquetsGained", "wordOfMouthCarried"]);
    expect(events[0]).toEqual({ type: "bowed", turn: 2, turnsLeft: 4 });
  });

  it("reads its pay from the tuning table", () => {
    const state = reaching(2, { tuning: { ...defaultTuning(), bowPerTurn: 5 } });
    const opened = applied(apply(state, commit)).state;

    expect(opened.phase).toMatchObject({ kind: "bowChoice", pay: 20 });
  });

  it("carries Word of mouth: goal × goal ÷ (4 × score at the Bow), the closer to the goal the more", () => {
    // A goal of 12 reached by exactly 12 carries 144 ÷ 48 = 3.
    const exact = applied(apply(applied(apply(reaching(2, { goal: 12 }), commit)).state, bow)).state;
    // A goal of 6 passed by 12 carries 36 ÷ 48, which rounds down to 0.
    const far = applied(apply(applied(apply(reaching(2, { goal: 6 }), commit)).state, bow)).state;

    expect(exact.wordOfMouth).toBe(3);
    expect(far.wordOfMouth).toBe(0);
  });

  it("starts the next encounter played at the Word of mouth, once", () => {
    const cleared = applied(apply(applied(apply(reaching(2, { goal: 12 }), commit)).state, bow)).state;
    const round2 = applied(apply(cleared, { type: "skipShop" })).state;

    const { state, events } = enteringAnEncounter(round2);

    expect(state.encounter.score).toBe(3);
    expect(state.wordOfMouth).toBe(0);
    expect(events).toContainEqual({ type: "wordOfMouthLanded", score: 3 });
  });

  it("keeps Word of mouth through a skipped round", () => {
    const cleared = applied(apply(applied(apply(reaching(2, { goal: 12 }), commit)).state, bow)).state;
    const round2 = applied(apply(cleared, { type: "skipShop" })).state;
    const round3 = applied(apply(round2, { type: "skipRound" })).state;

    expect(round3.wordOfMouth).toBe(3);
    expect(enteringAnEncounter(round3).state.encounter.score).toBe(3);
  });

  it("never earns an Ovation, even with every request played and fulfilled", () => {
    // Turn 6 of 7 with six requests, the last one a Wish the roll fulfils; the Bow is the only choice there.
    const requests = [...sixWishes().slice(0, 5).map(fulfilled), aRequest("wish", [{ kind: "high" }])];
    const state = anEncounter({ showing, goal: 10, turn: 6, requests, tuning: anotherHand });
    const opened = applied(apply(state, commit)).state;
    const { state: cleared, events } = applied(apply(opened, bow));

    expect(cleared.phase.kind).toBe("cleared");
    expect(typesOf(events)).not.toContain("ovationEarned");
  });
});

describe("a Curtain call", () => {
  it("plays every remaining request and ends with the last, paying the bounty only", () => {
    const state = reaching(4);
    const { bounty } = state.encounter;
    let current = applied(apply(applied(apply(state, commit)).state, curtainCall)).state;
    expect(current.encounter).toMatchObject({ turn: 5, curtain: true });

    current = applied(apply({ ...current, pool: reaching(5).pool }, commit)).state;
    expect(current.encounter.turn).toBe(6);

    const { state: cleared, events } = applied(apply({ ...current, pool: reaching(6).pool }, commit));

    expect(cleared.phase).toEqual({ kind: "cleared", bill: { lines: [{ source: "bounty", bouquets: bounty }], total: bounty } });
    expect(cleared.wordOfMouth).toBe(0);
    expect(typesOf(events)).toContain("encounterWon");
  });

  it("keeps every penalty: a failed Heckle after the goal still asks a die to decay", () => {
    // Turn 4 reaches the goal on a Wish; turn 5 asks a Four of a kind the dice cannot make.
    const requests = sixWishes().map((request, index) => (index === 4 ? aRequest("heckle", [{ kind: "kind", count: 4 }]) : request));
    const called = applied(apply(applied(apply(reaching(4, { requests }), commit)).state, curtainCall)).state;

    const { state } = applied(apply({ ...called, pool: reaching(5).pool }, commit));

    expect(state.phase).toMatchObject({ kind: "pending" });
    expect(state.phase.kind === "pending" && state.phase.choices[0]?.type).toBe("heckle");
  });

  it("starts the turn after the choice with the dice rolled again", () => {
    const { events } = applied(apply(applied(apply(reaching(2), commit)).state, curtainCall));

    expect(typesOf(events)).toEqual(["curtainCalled", "turnStarted", "diceRolled"]);
    expect(events[0]).toEqual({ type: "curtainCalled", lastTurn: 6 });
  });

  it("is not offered when the goal falls on the last request with a turn left, only the Bow", () => {
    // With Another Hand there are seven turns for six requests: on turn 6 no request remains.
    const state = reaching(6, { tuning: anotherHand });
    const { state: opened } = applied(apply(state, commit));

    expect(opened.phase).toEqual({ kind: "bowChoice", canCurtain: false, pay: 2, wordOfMouth: 2 });
    expect(apply(opened, curtainCall)).toEqual({ kind: "rejected", reason: "curtainUnavailable" });
  });

  it("ends with the last request even with Another Hand held, leaving the seventh turn unplayed", () => {
    const called = applied(apply(applied(apply(reaching(5, { tuning: anotherHand }), commit)).state, curtainCall)).state;
    const { state } = applied(apply({ ...called, pool: reaching(6).pool }, commit));

    expect(called.encounter.turn).toBe(6);
    expect(state.phase.kind).toBe("cleared");
  });
});

describe("a goal reached without a choice", () => {
  it("on the last turn wins with no Bow pay and no Word of mouth", () => {
    const state = reaching(6);
    const { bounty } = state.encounter;
    const { state: cleared, events } = applied(apply(state, commit));

    expect(cleared.phase).toMatchObject({ kind: "cleared", bill: { total: bounty } });
    expect(cleared.wordOfMouth).toBe(0);
    expect(typesOf(events)).not.toContain("bowOffered");
  });

  it("with Another Hand counts the seventh turn while the goal is not reached", () => {
    // Turn 6 misses the goal, so the seventh turn is played; reaching the goal on it wins outright.
    const missed = applied(apply(reaching(6, { goal: 100_000, tuning: anotherHand }), commit)).state;
    expect(missed.encounter.turn).toBe(7);

    const { state } = applied(apply({ ...missed, pool: reaching(7).pool, encounter: { ...missed.encounter, goal: 10 } }, commit));

    expect(state.phase.kind).toBe("cleared");
    expect(state.wordOfMouth).toBe(0);
  });

  it("with Another Hand lets a Bow on turn 6 pay for the turn left", () => {
    const opened = applied(apply(reaching(6, { tuning: anotherHand }), commit)).state;
    const { state } = applied(apply(opened, bow));

    expect(state.phase).toMatchObject({ kind: "cleared", bill: { lines: [{ source: "bounty" }, { source: "bow", bouquets: 2 }] } });
  });
});

describe("an Ovation", () => {
  // The first five requests are fulfilled, and the last is a Wish the roll fulfils.
  const clean = (): Request[] => [...sixWishes().slice(0, 5).map(fulfilled), aRequest("wish", [{ kind: "high" }])];
  const cleanFinish = (overrides: Parameters<typeof anEncounter>[0] = {}) =>
    applied(apply(anEncounter({ showing, goal: 10, turn: 6, requests: clean(), ...overrides }), commit));

  it("comes when all six requests are played and fulfilled, as a choice before the bill", () => {
    const { state, events } = cleanFinish();

    expect(state.phase).toEqual({ kind: "pending", choices: [{ type: "ovation", canUpgrade: true }] });
    expect(typesOf(events)).toEqual(expect.arrayContaining(["encounterWon", "ovationEarned"]));
    expect(typesOf(events)).not.toContain("bouquetsGained");
  });

  it("counts a warded request as answered", () => {
    const warded = clean().map((request, index) => (index === 1 ? { ...request, result: "warded" as const } : request));

    expect(cleanFinish({ requests: warded }).state.phase.kind).toBe("pending");
  });

  it("does not come when a request failed, or was never played", () => {
    const failed = clean().map((request, index) => (index === 2 ? { ...request, result: "failed" as const } : request));
    const unplayed = clean().map((request, index) => {
      const { result: _played, ...rest } = request;
      return index === 3 ? rest : request;
    });

    expect(cleanFinish({ requests: failed }).state.phase.kind).toBe("cleared");
    expect(cleanFinish({ requests: unplayed }).state.phase.kind).toBe("cleared");
  });

  it("can be taken as 6 bouquets on the bill", () => {
    const { state } = cleanFinish();
    const before = state.bouquets;
    const { bounty } = state.encounter;

    const { state: cleared } = applied(apply(state, { type: "answer", choice: { kind: "ovation", take: "bouquets" } }));

    expect(cleared.phase).toEqual({
      kind: "cleared",
      bill: {
        lines: [
          { source: "bounty", bouquets: bounty },
          { source: "ovation", bouquets: 6 },
        ],
        total: bounty + 6,
      },
    });
    expect(cleared.bouquets).toBe(before + bounty + 6);
  });

  it("can be taken as a new D6", () => {
    const { state } = cleanFinish();
    const dice = state.pool.length;

    const { state: cleared } = applied(apply(state, { type: "answer", choice: { kind: "ovation", take: "die" } }));

    expect(cleared.phase.kind).toBe("cleared");
    expect(cleared.pool).toHaveLength(dice + 1);
  });

  it("asks which die to discard for a new D6 when the pool is full", () => {
    const { state } = cleanFinish({ showing: [6, 1, 1, 2, 2, 3, 3, 4], goal: 10 });
    expect(state.pool).toHaveLength(8);

    const { state: next } = applied(apply(state, { type: "answer", choice: { kind: "ovation", take: "die" } }));

    expect(next.phase).toMatchObject({ kind: "pending", choices: [{ type: "fullPool" }] });
  });

  it("can be taken as two die upgrades, one choice after the other, before the bill", () => {
    const { state } = cleanFinish();
    const first = applied(apply(state, { type: "answer", choice: { kind: "ovation", take: "upgrades" } })).state;
    expect(first.phase).toMatchObject({ kind: "pending", choices: [{ type: "dieUpgrade" }, { type: "dieUpgrade" }] });

    const second = applied(apply(first, { type: "answer", choice: { kind: "dieUpgrade", die: 1 } })).state;
    expect(second.phase.kind).toBe("pending");

    const { state: cleared } = applied(apply(second, { type: "answer", choice: { kind: "dieUpgrade", die: 2 } }));
    expect(cleared.phase.kind).toBe("cleared");
    expect(cleared.pool.map((die) => die.faces.filter((face) => face.active).length)).toEqual([8, 8]);
  });

  it("offers no upgrades when every die is a D12", () => {
    const { state } = cleanFinish();
    const grown = { ...state, phase: { kind: "pending", choices: [{ type: "ovation", canUpgrade: false }] } } as const;

    expect(apply(grown, { type: "answer", choice: { kind: "ovation", take: "upgrades" } })).toEqual({ kind: "rejected", reason: "wrongAnswer" });
  });

  it("answers only with its own kind of answer", () => {
    const { state } = cleanFinish();

    expect(apply(state, { type: "answer", choice: { kind: "fullPool", decline: true } })).toEqual({ kind: "rejected", reason: "wrongAnswer" });
  });

  it("comes after Momentum, which the winning turn also asked", () => {
    // Every die scores: Momentum asks first, then the Ovation, then the bill.
    const { state } = cleanFinish({ showing: [6] });
    expect(state.phase).toMatchObject({ kind: "pending", choices: [{ type: "momentum" }] });

    const { state: next } = applied(apply(state, { type: "answer", choice: { kind: "momentum", upgrade: 1 } }));

    expect(next.phase).toMatchObject({ kind: "pending", choices: [{ type: "ovation" }] });
  });
});
