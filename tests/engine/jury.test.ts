// The Jury rules and the Academy: how each cycle's Jury is drawn, what each rule changes, and the Tricks a Jury gives.
import { describe, expect, it } from "vitest";
import { type Action, apply, defaultTuning, previewLineUp, RULES, type RuleIdentifier, type RunState, startRun } from "../../src/engine";
import { aClearedEncounter, applied, aRunAtRound, enteringAnEncounter, rerollDiceAt } from "./fixture";
import { aRoll } from "./line-up-fixture";
import { withTraitsOn } from "./trait-fixture";

const commit: Action = { type: "commit" };
const typesOf = (events: readonly { readonly type: string }[]) => events.map((event) => event.type);
const roundChoiceOf = (state: RunState) => {
  if (state.phase.kind !== "roundChoice") throw new Error(`Expected a round choice, found ${state.phase.kind}.`);
  return state.phase;
};

// The Jury encounter of round 6 under this rule, its dice showing these values, with no goal in reach and the crowd asking nothing.
function juryEncounter(rule: RuleIdentifier, showing: readonly number[] = [3, 3, 4, 1], overrides: Partial<RunState> = {}): RunState {
  const round = { ...aRunAtRound(6), ...overrides };
  const phase = roundChoiceOf(round);
  const offer = { ...phase.offers[0]!, rule, requests: [] };
  const chosen = applied(apply({ ...round, phase: { ...phase, offers: [offer] } }, { type: "chooseEncounter", index: 0 })).state;
  return { ...chosen, pool: aRoll({ showing, goal: 100_000 }).pool, encounter: { ...chosen.encounter, goal: 100_000, hidden: [] } };
}

const preview = (state: RunState) => {
  const { events } = applied(apply(state, commit));
  return events.filter((event) => event.type === "actScored");
};

describe("drawing the Juries", () => {
  const ruleOf = (state: RunState, juryRound: number) => state.juryRules[juryRound];

  it("gives the first cycle’s Jury its rule at the start of the run, known from round 1", () => {
    const { state, events } = startRun(1);

    expect(state.cycle.rule).toBe(ruleOf(state, 6));
    expect(RULES[state.cycle.rule].name).toBeTruthy();
    expect(events[1]).toEqual({ type: "juryDrawn", round: 6, rule: state.cycle.rule });
  });

  it("shows the same rule in every round of the cycle and on its Jury offer", () => {
    for (const round of [1, 3, 5, 6]) expect(aRunAtRound(round, 4).cycle.rule).toBe(ruleOf(startRun(4).state, 6));
    expect(roundChoiceOf(aRunAtRound(6, 4)).offers[0]?.rule).toBe(ruleOf(startRun(4).state, 6));
  });

  it("draws the next cycle’s rule when it opens, never one drawn before", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const second = aRunAtRound(7, seed);
      expect(second.juryRules[12]).toBeDefined();
      expect(second.juryRules[12]).not.toBe(second.juryRules[6]);
      expect(second.juryUsed).toEqual([second.juryRules[6], second.juryRules[12]]);
    }
  });

  it("never draws The Eye or The Tide for round 6", () => {
    for (let seed = 1; seed <= 300; seed++) expect(["eye", "tide"]).not.toContain(startRun(seed).state.juryRules[6]);
  });

  it("can draw The Eye and The Tide for round 12", () => {
    const rules = new Set(Array.from({ length: 300 }, (_, index) => aRunAtRound(7, index + 1).juryRules[12]));

    expect(rules.has("eye")).toBe(true);
    expect(rules.has("tide")).toBe(true);
  });

  it("makes round 18 the Academy, from the start of the last cycle", () => {
    const last = aRunAtRound(13);

    expect(last.cycle).toMatchObject({ jury: "academy", rule: "academy" });
    expect(last.juryRules[18]).toBe("academy");
    expect(roundChoiceOf(aRunAtRound(18)).offers).toHaveLength(1);
    expect(roundChoiceOf(aRunAtRound(18)).offers[0]).toMatchObject({ kind: "academy", rule: "academy" });
  });

  it("draws the same Juries from the same seed", () => {
    expect(aRunAtRound(7, 9).juryRules).toEqual(aRunAtRound(7, 9).juryRules);
  });

  it("offers the rule on the Jury encounter only, not on the regular rounds", () => {
    expect(roundChoiceOf(startRun(1).state).offers.some((offer) => offer.rule !== undefined)).toBe(false);
    expect(roundChoiceOf(aRunAtRound(6)).offers[0]?.rule).toBeDefined();
  });

  it('is redrawn by the Favour "A word with the Jury", never to a rule drawn before', () => {
    const state = startRun(1).state;
    const from = state.cycle.rule;
    const showing = { ...state, phase: { ...roundChoiceOf(state), favour: "juryRedraw" as const } };

    const { state: next, events } = applied(apply(showing, { type: "skipRound" }));

    expect(events).toContainEqual({ type: "juryRedrawn", round: 6, from, to: next.juryRules[6] });
    expect(next.juryRules[6]).not.toBe(from);
    expect(next.juryUsed).toEqual([from, next.juryRules[6]]);
    expect(next.cycle.rule).toBe(next.juryRules[6]);
  });
});

describe("The Weight", () => {
  it("mutes the values 1 and 2 for the encounter, marked in the state", () => {
    expect(juryEncounter("weight").encounter.mutedValues).toEqual([1, 2]);
  });

  it("makes dice showing 1 or 2 add nothing to their act", () => {
    // A Pair of 1s is worth its base 12 with no Applause from its faces, against 12 + 1 + 1 without the rule.
    const [weighed] = preview(juryEncounter("weight", [1, 1, 4, 5]));
    const [free] = preview(juryEncounter("miser", [1, 1, 4, 5]));

    expect(weighed).toMatchObject({ act: "pair", applause: 12 });
    expect(free).toMatchObject({ act: "pair", applause: 14 });
  });

  it("leaves the other values scoring", () => {
    expect(preview(juryEncounter("weight", [3, 3, 4, 5]))[0]).toMatchObject({ act: "pair", applause: 18 });
  });
});

describe("The Crook", () => {
  it("mutes the odd values for the encounter", () => {
    expect(juryEncounter("crook").encounter.mutedValues).toEqual([1, 3, 5, 7, 9, 11]);
  });

  it("makes dice showing odd values add nothing, and even ones score", () => {
    // A Pair of 3s adds nothing to its base 12, a Pair of 4s adds 4 + 4.
    const acts = preview(juryEncounter("crook", [3, 3, 4, 4]));

    expect(acts.find((act) => act.act === "pair" && act.dice.some((die) => die.value === 3))).toMatchObject({ applause: 12 });
    expect(acts.find((act) => act.act === "pair" && act.dice.some((die) => die.value === 4))).toMatchObject({ applause: 20 });
  });

  it("silences die Charms and retriggers on muted odd dice while leaving even dice active", () => {
    const state = juryEncounter("crook", [1, 1, 4, 4], {
      charms: [
        { id: "oddFellow", copies: 1 },
        { id: "snakeEyes", copies: 1 },
        { id: "evenKeel", copies: 1 },
        { id: "smallWonders", copies: 1 },
      ],
    });
    const lineUp = previewLineUp(state);
    const oddPair = lineUp.acts.find((act) => act.act === "pair" && act.dice.some((die) => die.value === 1));
    const evenPair = lineUp.acts.find((act) => act.act === "pair" && act.dice.some((die) => die.value === 4));

    expect(oddPair).toMatchObject({ applause: 12, encore: 2 });
    expect(evenPair).toMatchObject({ applause: 20, encore: 8 });
    expect(lineUp.charmEvents.filter((event) => event.type === "charmTriggered").map((event) => event.charm)).toEqual(["evenKeel", "evenKeel"]);
  });
});

describe("The Miser", () => {
  it("leaves 1 reroll, whatever the tuning, Favours and Patronages give", () => {
    const rich = juryEncounter("miser", [3, 3], { nextEncounter: { rerolls: 5 }, patronages: ["rerolls"] });

    expect(rich.encounter.rerollsLeft).toBe(1);
  });

  it("leaves fewer if fewer would be left anyway", () => {
    const state = juryEncounter("miser", [3, 3], { tuning: { ...defaultTuning(), rerolls: 0 } });

    expect(state.encounter.rerollsLeft).toBe(0);
  });

  it("is told with the encounter’s start", () => {
    const round = aRunAtRound(6);
    const phase = roundChoiceOf(round);
    const { events } = applied(
      apply({ ...round, phase: { ...phase, offers: [{ ...phase.offers[0]!, rule: "miser" }] } }, { type: "chooseEncounter", index: 0 }),
    );

    expect(events[0]).toMatchObject({ type: "encounterStarted", rerolls: 1 });
  });
});

describe("The Wall", () => {
  // The first cycle's Jury sits under this rule, the fifth round is cleared, and the Jury of round 6 is on offer.
  const juryOffer = (rule: RuleIdentifier): number => {
    const round5 = aRunAtRound(5);
    const ruled = { ...round5, juryRules: { ...round5.juryRules, 6: rule }, cycle: { ...round5.cycle, rule } };
    const cleared = aClearedEncounter(enteringAnEncounter(ruled).state);
    const next = applied(apply(cleared, { type: "skipShop" })).state;
    return roundChoiceOf(next).offers[0]!.goal;
  };

  it("doubles the goal of the Jury", () => {
    expect(juryOffer("wall")).toBe(2 * juryOffer("weight"));
  });

  it("reads the factor from the tuning table", () => {
    expect(defaultTuning().jury.wallGoal).toBe(2);
  });
});

describe("The Needle", () => {
  it("leaves 3 turns", () => {
    expect(juryEncounter("needle").encounter.turns).toBe(3);
  });

  it("leaves 3 turns even with Another Hand held", () => {
    expect(juryEncounter("needle", [3, 3], { charms: [{ id: "anotherHand", copies: 2 }] }).encounter.turns).toBe(3);
    expect(juryEncounter("miser", [3, 3], { charms: [{ id: "anotherHand", copies: 2 }] }).encounter.turns).toBe(8);
  });

  it("loses the encounter after the third turn", () => {
    let state = juryEncounter("needle", [3, 3, 4, 1]);
    for (let turn = 1; turn <= 3; turn++) state = applied(apply({ ...state, pool: aRoll({ showing: [3, 3, 4, 1] }).pool }, commit)).state;

    expect(state.phase).toEqual({ kind: "defeat", reason: "goalMissed" });
  });
});

describe("The Eye", () => {
  it("scores nothing for a line-up already scored this encounter", () => {
    const first = applied(apply(juryEncounter("eye", [3, 3, 1]), commit));
    const again = applied(apply({ ...first.state, pool: aRoll({ showing: [4, 4, 1] }).pool }, commit));

    expect(first.state.encounter.score).toBeGreaterThan(0);
    expect(again.state.encounter.score).toBe(first.state.encounter.score);
    expect(again.events).toContainEqual({ type: "lineUpAlreadySeen", name: "Pair" });
    expect(again.events).toContainEqual({ type: "turnScored", score: 0, encounterScore: first.state.encounter.score });
  });

  it("scores a line-up not seen before", () => {
    const first = applied(apply(juryEncounter("eye", [3, 3, 1]), commit));
    const other = applied(apply({ ...first.state, pool: aRoll({ showing: [4, 4, 4] }).pool }, commit));

    expect(other.state.encounter.score).toBeGreaterThan(first.state.encounter.score);
    expect(typesOf(other.events)).not.toContain("lineUpAlreadySeen");
  });

  it("leaves other Juries scoring a line-up again", () => {
    const first = applied(apply(juryEncounter("weight", [3, 3, 1]), commit));
    const again = applied(apply({ ...first.state, pool: aRoll({ showing: [4, 4, 1] }).pool }, commit));

    expect(again.state.encounter.score).toBeGreaterThan(first.state.encounter.score);
  });
});

describe("The Fog", () => {
  it("hides one die of the roll when the encounter starts", () => {
    const round = aRunAtRound(6);
    const phase = roundChoiceOf(round);
    const { state, events } = applied(
      apply({ ...round, phase: { ...phase, offers: [{ ...phase.offers[0]!, rule: "fog" }] } }, { type: "chooseEncounter", index: 0 }),
    );

    expect(state.encounter.hidden).toHaveLength(1);
    expect(events.filter((event) => event.type === "dieHidden")).toHaveLength(1);
  });

  it("hides one die each turn, the others showing again", () => {
    const first = juryEncounter("fog", [3, 3, 4, 1]);
    const next = applied(apply(first, commit)).state;

    expect(next.encounter.turn).toBe(2);
    expect(next.encounter.hidden).toHaveLength(1);
  });

  it("hides one of the dice rerolled when some are rerolled", () => {
    const state = juryEncounter("fog", [3, 3, 4, 4]);
    const { state: next } = applied(apply(state, rerollDiceAt(state, 1, 2)));

    expect(next.encounter.hidden).toHaveLength(1);
    expect([state.pool[1]!.id, state.pool[2]!.id]).toContain(next.encounter.hidden[0]);
  });

  it("is not the rule of other Juries", () => {
    const state = juryEncounter("weight", [3, 3, 4, 4]);

    expect(applied(apply(state, rerollDiceAt(state, 1))).state.encounter.hidden).toEqual([]);
  });
});

describe("The Tide", () => {
  const leveled = (levels: RunState["actLevels"]) => juryEncounter("tide", [3, 3, 4, 5], { actLevels: levels });

  it("lowers the level of each act scored by one", () => {
    const { state, events } = applied(apply(leveled({ pair: 3 }), commit));

    expect(state.actLevels).toEqual({ pair: 2 });
    expect(events).toContainEqual({ type: "actLevelLost", act: "pair", level: 2 });
  });

  it("scores the act at the level it had before it fell", () => {
    const tide = applied(apply(leveled({ pair: 3 }), commit));
    const free = applied(apply(juryEncounter("weight", [3, 3, 4, 5], { actLevels: { pair: 3 } }), commit));

    expect(tide.state.encounter.score).toBe(free.state.encounter.score);
  });

  it("never takes an act below level 1", () => {
    const { state, events } = applied(apply(leveled({}), commit));

    expect(state.actLevels).toEqual({});
    expect(typesOf(events)).not.toContain("actLevelLost");
  });

  it("leaves the levels of acts not scored alone, for the rest of the run", () => {
    const { state } = applied(apply(leveled({ pair: 2, threeOfAKind: 4 }), commit));

    expect(state.actLevels).toEqual({ pair: 1, threeOfAKind: 4 });
  });
});

describe("The Flint", () => {
  it("halves the base Applause and Encore, rounding up", () => {
    // A Pair of 3s: 6 + 3 + 3 = 12 Applause, and 1 Encore, against 18 and 2 without the rule.
    expect(preview(juryEncounter("flint", [3, 3, 4]))[0]).toMatchObject({ act: "pair", applause: 12, encore: 1 });
    expect(preview(juryEncounter("weight", [3, 3, 4]))[0]).toMatchObject({ act: "pair", applause: 18, encore: 2 });
  });

  it("halves the base of a higher level as well, and leaves the streak’s step whole", () => {
    // Level 3: base 36 Applause and 6 Encore, halved to 18 and 3; plus the faces 3 + 3.
    expect(preview(juryEncounter("flint", [3, 3, 4], { actLevels: { pair: 3 } }))[0]).toMatchObject({ applause: 24, encore: 3 });
  });
});

describe("The Blank", () => {
  const bright = (rule: RuleIdentifier) => withTraitsOn(juryEncounter(rule, [3, 3, 4]), 0, { face: ["bright"] });

  it("disables face traits", () => {
    const [blanked] = preview(bright("blank"));
    const [free] = preview(bright("weight"));

    expect(free?.applause).toBe(18 + defaultTuning().traits.bright);
    expect(blanked?.applause).toBe(18);
  });

  it("leaves die traits working", () => {
    const state = withTraitsOn(juryEncounter("blank", [4, 4, 3]), 0, { die: ["weathered"] });
    const decayed = {
      ...state,
      pool: state.pool.map((die) =>
        die.id === 1 ? { ...die, faces: die.faces.map((face) => (face.value > 4 ? { ...face, active: false } : face)), showing: 3 } : die,
      ),
    };
    const [act] = preview({ ...decayed });

    expect(act?.applause).toBeGreaterThan(12);
  });
});

describe("The Academy", () => {
  it("halves the rerolls, rounding down", () => {
    const academy = juryEncounter("academy", [3, 3]);

    expect(academy.encounter.rerollsLeft).toBe(3);
  });

  it("halves the rerolls of an odd count down", () => {
    expect(juryEncounter("academy", [3, 3], { nextEncounter: { rerolls: 1 } }).encounter.rerollsLeft).toBe(3);
  });

  it("uses the Academy’s goal multiplier of 3.75", () => {
    expect(defaultTuning().goal.kindMultiplier.academy).toBe(3.75);
    const jury = roundChoiceOf(aRunAtRound(6)).offers[0]!;
    const academy = roundChoiceOf(aRunAtRound(18)).offers[0]!;

    expect(academy.goal).toBeGreaterThan(jury.goal * 3);
  });

  it("carries no rule beyond its rerolls", () => {
    const state = juryEncounter("academy", [1, 1, 4, 5]);

    expect(state.encounter.mutedValues).toBeUndefined();
    expect(preview(state)[0]).toMatchObject({ applause: 14 });
  });
});

describe("clearing a Jury", () => {
  const clearedJury = (overrides: Partial<RunState> = {}): RunState => {
    const state = juryEncounter("weight", [3, 3, 4, 1], overrides);
    return { ...state, encounter: { ...state.encounter, goal: 1, turn: state.encounter.turns } };
  };

  it("offers one Trick of three different ones before the cleared bill", () => {
    const { state } = applied(apply(clearedJury(), commit));

    expect(state.phase.kind).toBe("pending");
    const choice = state.phase.kind === "pending" ? state.phase.choices[0] : undefined;
    expect(choice?.type).toBe("trick");
    expect(choice?.type === "trick" && new Set(choice.options).size).toBe(3);
  });

  it("gives the Trick taken, and then the cleared bill", () => {
    const { state } = applied(apply(clearedJury(), commit));
    const options = state.phase.kind === "pending" && state.phase.choices[0]?.type === "trick" ? state.phase.choices[0].options : [];
    const take = options.find((id) => id !== "nudge") ?? "echo";

    const { state: next, events } = applied(apply(state, { type: "answer", choice: { kind: "trick", take } }));

    expect(next.tricks.some((stack) => stack?.id === take)).toBe(true);
    expect(next.phase.kind).toBe("cleared");
    expect(typesOf(events)).toContain("trickGained");
  });

  it("stacks a Nudge taken onto the Nudge already held", () => {
    let state = applied(apply(clearedJury(), commit)).state;
    for (
      let seed = 1;
      seed < 40 && !(state.phase.kind === "pending" && state.phase.choices[0]?.type === "trick" && state.phase.choices[0].options.includes("nudge"));
      seed++
    ) {
      state = applied(apply({ ...clearedJury(), generator: startRun(seed).state.generator }, commit)).state;
    }
    const next = applied(apply(state, { type: "answer", choice: { kind: "trick", take: "nudge" } })).state;

    expect(next.tricks[0]).toMatchObject({ id: "nudge", copies: 2 });
  });

  it("asks which stack to replace when a Trick is taken with both slots full", () => {
    const full = clearedJury({
      tricks: [
        { id: "nudge", copies: 1, strain: 0 },
        { id: "echo", copies: 1, strain: 0 },
      ],
    });
    let state = applied(apply(full, commit)).state;
    const choice = state.phase.kind === "pending" ? state.phase.choices[0] : undefined;
    const fresh = choice?.type === "trick" ? choice.options.find((id) => id !== "nudge" && id !== "echo") : undefined;
    if (fresh === undefined) return;

    state = applied(apply(state, { type: "answer", choice: { kind: "trick", take: fresh } })).state;

    expect(state.phase).toMatchObject({ kind: "pending", choices: [{ type: "trickSlot", trick: fresh }] });
  });

  it("accepts only one of the three offered", () => {
    const { state } = applied(apply(clearedJury(), commit));
    const options = state.phase.kind === "pending" && state.phase.choices[0]?.type === "trick" ? state.phase.choices[0].options : [];
    const other = (["nudge", "echo", "exchange", "whistle"] as const).find((id) => !options.includes(id));

    expect(other).toBeDefined();
    expect(apply(state, { type: "answer", choice: { kind: "trick", take: other! } })).toEqual({ kind: "rejected", reason: "wrongAnswer" });
    expect(apply(state, { type: "answer", choice: { kind: "fullPool", decline: true } })).toEqual({ kind: "rejected", reason: "wrongAnswer" });
  });

  it("is made after the Ovation and before the bill", () => {
    const state = clearedJury();
    const clean = {
      ...state,
      encounter: {
        ...state.encounter,
        requests: [
          {
            type: "wish",
            need: { kind: "parts", parts: [{ kind: "high" }] },
            depth: 1,
            mastery: [],
            bonus: { kind: "rerolls", count: 1 },
            result: "fulfilled",
          },
        ],
      },
    } as RunState;
    const { state: next } = applied(apply(clean, commit));

    expect(next.phase).toMatchObject({ kind: "pending", choices: [{ type: "ovation" }, { type: "trick" }] });
  });

  it("is made after a Bow too, since the Jury is cleared", () => {
    const state = juryEncounter("weight", [6, 1], {});
    const early = {
      ...state,
      encounter: {
        ...state.encounter,
        goal: 10,
        turn: 2,
        requests: Array.from({ length: 6 }, () => ({
          type: "wish",
          need: { kind: "parts", parts: [{ kind: "kind", count: 2 }] },
          depth: 1,
          mastery: [],
          bonus: { kind: "rerolls", count: 1 },
        })),
      },
    } as RunState;
    const opened = applied(apply(early, commit)).state;
    const { state: bowed } = applied(apply(opened, { type: "bow" }));

    expect(bowed.phase).toMatchObject({ kind: "pending", choices: [{ type: "trick" }] });
  });

  it("offers no Trick after the Academy, which wins the run", () => {
    const academy = juryEncounter("academy", [3, 3, 4, 1]);
    const won = { ...academy, round: 18, encounter: { ...academy.encounter, kind: "academy" as const, goal: 1, turn: academy.encounter.turns } };

    expect(applied(apply(won, commit)).state.phase).toEqual({ kind: "victory" });
  });

  it("offers no Trick after a regular encounter", () => {
    const chosen = enteringAnEncounter(startRun(1).state).state;
    const cleared = applied(apply({ ...chosen, encounter: { ...chosen.encounter, goal: 1, requests: [], turn: chosen.encounter.turns } }, commit)).state;

    expect(cleared.phase.kind).not.toBe("pending");
  });
});

describe('"A word with the Jury" taken on the round before the Jury', () => {
  const skippingRound5 = (seed: number): RunState => {
    const round5 = aRunAtRound(5, seed);
    return applied(apply({ ...round5, phase: { ...roundChoiceOf(round5), favour: "juryRedraw" } }, { type: "skipRound" })).state;
  };

  it("puts the rule drawn again on the Jury offered at once, not the old one", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const before = aRunAtRound(5, seed).cycle.rule;
      const state = skippingRound5(seed);
      const offer = roundChoiceOf(state).offers[0]!;

      expect(state.round).toBe(6);
      expect(offer.rule).toBe(state.cycle.rule);
      expect(offer.rule).not.toBe(before);
    }
  });

  it("gives the offer the goal the new rule sets, The Wall doubling it", () => {
    const goals = Array.from({ length: 60 }, (_, index) => skippingRound5(index + 1)).map((state) => ({
      rule: state.cycle.rule,
      goal: roundChoiceOf(state).offers[0]!.goal,
    }));
    const walled = goals.find(({ rule }) => rule === "wall");
    const plain = goals.find(({ rule }) => rule !== "wall");

    expect(walled).toBeDefined();
    expect(walled!.goal).toBe(2 * plain!.goal);
  });

  it("tells the new offers, not the old ones, with the round", () => {
    const round5 = aRunAtRound(5, 3);
    const { state, events } = applied(apply({ ...round5, phase: { ...roundChoiceOf(round5), favour: "juryRedraw" } }, { type: "skipRound" }));

    expect(events.find((event) => event.type === "roundOffered")).toMatchObject({ offers: roundChoiceOf(state).offers });
  });
});
