import { describe, expect, it } from "vitest";
import { apply, type GameEvent, previewLineUp, type RunState } from "../../src/engine";
import { newDie } from "../../src/engine/dice";
import { withForcedValues } from "../../src/engine/random";
import { withTrait } from "../../src/engine/traits";
import { anEncounter, applied } from "./fixture";
import { aRoll } from "./line-up-fixture";
import { aRequest } from "./request-fixture";
import { aRollWith, type Traits, withTraitsOn } from "./trait-fixture";

const commit = { type: "commit" } as const;

const scoreOf = (state: RunState) => previewLineUp(state).score;
const typesOf = (events: readonly GameEvent[]) => events.map((event) => event.type);
// The state that will roll these values next.
const rolling = (state: RunState, ...values: number[]): RunState => ({
  ...state,
  generator: withForcedValues(state.generator, values),
});

describe("face traits, while their face scores", () => {
  // Two 3s make a Pair: Applause 12 + 3 + 3 = 18, Encore 2, alone so Ensemble 1 and Éclat 1: 36.
  it("Bright adds 25 Applause to its act", () => {
    expect(scoreOf(aRollWith([3, 3], { 0: { face: ["bright"] } }))).toBe((18 + 25) * 2);
  });

  it("Fervent adds 4 Encore to its act", () => {
    expect(scoreOf(aRollWith([3, 3], { 0: { face: ["fervent"] } }))).toBe(18 * (2 + 4));
  });

  it("Glass doubles the Encore of its act", () => {
    expect(scoreOf(aRollWith([3, 3], { 0: { face: ["glass"] } }))).toBe(18 * 4);
  });

  it("doubles once for every Glass face, after the additions to the Encore", () => {
    expect(scoreOf(aRollWith([3, 3], { 0: { face: ["glass", "fervent"] } }))).toBe(18 * (2 + 4) * 2);
    expect(scoreOf(aRollWith([3, 3], { 0: { face: ["glass"] }, 1: { face: ["glass"] } }))).toBe(18 * 2 * 4);
  });

  it("give nothing when their face is left out of the line-up", () => {
    // The 2 is outside the Pair and is no High die.
    expect(scoreOf(aRollWith([3, 3, 2], { 2: { face: ["bright", "fervent"] } }))).toBe(36);
  });

  it("are dormant on a face that is not the one showing", () => {
    const state = aRoll({ showing: [3, 3] });
    const [first, ...rest] = state.pool;
    if (first === undefined) throw new Error("The pool is empty.");
    const faces = first.faces.map((face) => (face.value === 5 ? { ...face, traits: ["bright" as const] } : face));

    expect(scoreOf({ ...state, pool: [{ ...first, faces }, ...rest] })).toBe(36);
  });

  it("Gilded pays 1 bouquet each time its face scores", () => {
    const state = aRollWith([3, 3, 2], { 0: { face: ["gilded"] }, 1: { face: ["gilded"] } });

    expect(applied(apply({ ...state, bouquets: 10 }, commit)).state.bouquets).toBe(12);
  });

  it("Gilded pays nothing when its face is left out", () => {
    const state = aRollWith([3, 3, 2], { 2: { face: ["gilded"] } });

    expect(applied(apply({ ...state, bouquets: 10 }, commit)).state.bouquets).toBe(10);
  });

  it("Steel multiplies the Éclat by 1.5 while its face shows but does not score", () => {
    expect(scoreOf(aRollWith([3, 3, 2], { 2: { face: ["steel"] } }))).toBe(Math.floor(36 * 1.5));
    const twice = aRollWith([3, 3, 2, 1], { 2: { face: ["steel"] }, 3: { face: ["steel"] } });
    expect(previewLineUp(twice).eclat).toBe(2.25);
  });

  it("Steel does nothing when its face scores", () => {
    expect(scoreOf(aRollWith([3, 3], { 0: { face: ["steel"] } }))).toBe(36);
  });

  it("Etched makes its act count twice toward Mastery", () => {
    const scorings = (traits: Readonly<Record<number, Traits>>) => previewLineUp(aRollWith([3, 3], traits)).acts[0]?.scorings;

    expect(scorings({})).toBe(1);
    expect(scorings({ 0: { face: ["etched"] } })).toBe(2);
    expect(scorings({ 0: { face: ["etched"] }, 1: { face: ["etched"] } })).toBe(3);
  });

  it("Sheltering grants 1 Parasol, once per encounter however many faces carry it", () => {
    const state = aRollWith([3, 3, 2, 1], { 0: { face: ["sheltering"] }, 1: { face: ["sheltering"] } });
    expect(state.parasols).toBe(0);

    const first = applied(apply(rolling(state, 3, 3, 2, 1), commit));
    expect(first.state.parasols).toBe(1);
    expect(first.events).toContainEqual({ type: "traitTriggered", trait: "sheltering", die: 1, act: 0, effect: { parasols: 1 } });

    const second = applied(apply(first.state, commit));
    expect(second.state.parasols).toBe(1);
  });

  it("Sheltering’s Parasol wards a request the same turn misses", () => {
    // A Pair of 3s misses a request for a Three of a kind.
    const state = aRollWith([3, 3, 2, 1], { 0: { face: ["sheltering"] } });
    const asked = { ...state, encounter: { ...state.encounter, requests: [aRequest("snub", [{ kind: "kind", count: 3 }])] } };

    const { state: next, events } = applied(apply(asked, commit));

    expect(next.encounter.requests[0]?.result).toBe("warded");
    expect(next.parasols).toBe(0);
    expect(next.encounter.score).toBeGreaterThan(0);
    expect(typesOf(events).indexOf("traitTriggered")).toBeLessThan(typesOf(events).indexOf("requestWarded"));
  });

  it("Sheltering grants nothing when its face is left out", () => {
    const state = aRollWith([3, 3, 2], { 2: { face: ["sheltering"] } });

    expect(applied(apply(state, commit)).state.parasols).toBe(0);
  });
});

describe("Glass shattering", () => {
  const seeds = Array.from({ length: 400 }, (_, index) => index + 1);
  const turnWith = (seed: number, traits: Traits, position: number) =>
    applied(apply(withTraitsOn(anEncounter({ seed, showing: [3, 3, 2], goal: 100_000 }), position, traits), commit));
  // The traits of the face of the die at this position that showed this value before the turn's next roll.
  const faceAfter = (state: RunState, position: number, value: number) => state.pool[position]?.faces.find((face) => face.value === value)?.traits ?? [];
  const shatters = (seed: number, traits: Traits, position = 0): boolean =>
    !faceAfter(turnWith(seed, traits, position).state, position, position === 2 ? 2 : 3).includes("glass");

  it("happens to a scoring Glass face 1 time in 4", () => {
    const shattered = seeds.filter((seed) => shatters(seed, { face: ["glass"] })).length;

    expect(shattered).toBeGreaterThan(70);
    expect(shattered).toBeLessThan(130);
  });

  it("removes only the Glass trait, and tells it", () => {
    const traits: Traits = { face: ["glass", "bright"] };
    const seed = seeds.find((candidate) => shatters(candidate, traits));
    if (seed === undefined) throw new Error("No seed shatters the Glass.");

    const next = turnWith(seed, traits, 0);

    expect(faceAfter(next.state, 0, 3)).toEqual(["bright"]);
    expect(next.events).toContainEqual({ type: "glassShattered", die: 1 });
  });

  it("never happens to a Glass face left out of the line-up", () => {
    expect(seeds.some((seed) => shatters(seed, { face: ["glass"] }, 2))).toBe(false);
  });

  it("is decided by the seed", () => {
    expect(shatters(7, { face: ["glass"] })).toBe(shatters(7, { face: ["glass"] }));
  });
});

describe("die traits", () => {
  it("Eager counts its die as scoring for Momentum when it is left out", () => {
    // The Pair and the High die leave the 2 out, so Momentum needs the Eager trait.
    const plain = aRollWith([3, 3, 6, 2]);
    const eager = aRollWith([3, 3, 6, 2], { 3: { die: ["eager"] } });

    expect(applied(apply(plain, commit)).state.phase.kind).toBe("encounter");
    expect(applied(apply(eager, commit)).state.phase).toMatchObject({ kind: "pending", choices: [{ type: "momentum" }] });
    expect(scoreOf(eager)).toBe(scoreOf(plain));
  });

  it("Eager makes up for its own die only", () => {
    const state = aRollWith([3, 3, 6, 2, 1], { 3: { die: ["eager"] } });

    expect(applied(apply(state, commit)).state.phase.kind).toBe("encounter");
  });

  it("Frugal earns 1 bouquet on a turn its die does not score", () => {
    const left = aRollWith([3, 3, 2, 1], { 2: { die: ["frugal"] }, 3: { die: ["frugal"] } });
    const scoring = aRollWith([3, 3, 2], { 0: { die: ["frugal"] } });

    expect(applied(apply({ ...left, bouquets: 10 }, commit)).state.bouquets).toBe(12);
    expect(applied(apply({ ...scoring, bouquets: 10 }, commit)).state.bouquets).toBe(10);
  });

  it("Tempered adds 2 Applause per Trick that targeted its die this encounter", () => {
    const tempered = aRollWith([3, 3], { 0: { die: ["tempered"] } });
    const targeted = { ...tempered, encounter: { ...tempered.encounter, trickTargets: { 1: 2 } } };

    expect(scoreOf(tempered)).toBe(36);
    expect(scoreOf(targeted)).toBe((18 + 4) * 2);
    expect(scoreOf({ ...targeted, pool: targeted.pool.map((die) => ({ ...die, traits: [] })) })).toBe(36);
  });

  it("Weathered adds 4 Applause while its die is a D4", () => {
    // A D4 adds nothing of its face: the Pair is 12 + 0 + 2 + 4 = 18.
    const d4 = aRollWith([{ value: 2, size: 4 }, 2], { 0: { die: ["weathered"] } });
    const d6 = aRollWith([2, 2], { 0: { die: ["weathered"] } });

    expect(scoreOf(d4)).toBe(18 * 2);
    expect(scoreOf(d6)).toBe((12 + 2 + 2) * 2);
  });

  describe("Metronome", () => {
    const pairWith = (traits: Readonly<Record<number, Traits>>, streak: number) => {
      const state = aRollWith([3, 3], traits);
      return { ...state, encounter: { ...state.encounter, streaks: streak === 0 ? {} : { pair: streak } } };
    };

    it("makes its act count its streak one step longer", () => {
      // Encore 2 + 2 per streak step: 4 after one preceding turn, 6 with one more step.
      expect(scoreOf(pairWith({}, 1))).toBe(18 * 4);
      expect(scoreOf(pairWith({ 0: { die: ["metronome"] } }, 1))).toBe(18 * 6);
    });

    it("adds nothing to an act without a streak", () => {
      expect(scoreOf(pairWith({ 0: { die: ["metronome"] } }, 0))).toBe(36);
    });

    it("does not lengthen the streak the act keeps", () => {
      const next = applied(apply(pairWith({ 0: { die: ["metronome"] } }, 1), commit));

      expect(next.state.encounter.streaks).toEqual({ pair: 2 });
    });
  });
});

describe("the cascade of traits", () => {
  it("tells each trait effect before the act it builds, and Steel before the Éclat", () => {
    const state = aRollWith([3, 3, 2], { 0: { face: ["bright"] }, 2: { face: ["steel"] } });

    const { events } = applied(apply(state, commit));

    const told = events.filter((event) => ["traitTriggered", "actScored", "eclatCounted"].includes(event.type));
    expect(told).toEqual([
      { type: "traitTriggered", trait: "bright", die: 1, act: 0, effect: { applause: 25 } },
      expect.objectContaining({ type: "actScored", act: "pair", applause: 43 }),
      { type: "traitTriggered", trait: "steel", die: 3, effect: { eclatTimes: 1.5 } },
      { type: "eclatCounted", eclat: 1.5 },
    ]);
  });

  it("tells nothing for dice without traits", () => {
    expect(typesOf(applied(apply(aRollWith([3, 3, 2]), commit)).events)).not.toContain("traitTriggered");
  });
});

describe("a straight between dice of equal power", () => {
  it("takes the die with more traits", () => {
    // Two D6s show 3; the second carries a Bright face, so the straight takes it and scores its 25 Applause.
    const state = withTraitsOn(aRollWith([3, 3, 1, 2, 4]), 1, { face: ["bright"] });
    const [straight] = previewLineUp(state).acts;

    expect(straight?.act).toBe("straightOf4");
    expect(straight?.dice.map((die) => die.die)).toContain(2);
    expect(scoreOf(state)).toBe((36 + 10 + 25) * 4);
  });
});

describe("the two-trait limit", () => {
  it("keeps the newest two traits of a face or a die", () => {
    expect(withTrait(["bright", "fervent"] as const, "gilded")).toEqual(["fervent", "gilded"]);
    expect(withTrait(["eager"] as const, "frugal")).toEqual(["eager", "frugal"]);
    expect(withTrait(["eager", "frugal"] as const, "weathered")).toEqual(["frugal", "weathered"]);
  });

  it("does not repeat a trait a face or a die already has", () => {
    expect(withTrait(["bright", "fervent"] as const, "bright")).toEqual(["bright", "fervent"]);
  });

  it("starts every die and face without traits", () => {
    const die = newDie(1, 6);

    expect(die.traits).toEqual([]);
    expect(die.faces.every((face) => face.traits.length === 0)).toBe(true);
  });
});

describe("muted faces", () => {
  it("add nothing to their act and trigger no trait", () => {
    const state = aRollWith([3, 3], { 0: { face: ["bright"] } });
    const muted = { ...state, encounter: { ...state.encounter, mutedValues: [3] } };

    // The Pair keeps its base of 12 and its Encore of 2.
    expect(scoreOf(muted)).toBe(12 * 2);
    expect(previewLineUp(muted).traits).toEqual([]);
  });

  it("are told after the act they sit in, so the cascade can show them", () => {
    const state = aRollWith([3, 3, 2], {});
    const muted = { ...state, encounter: { ...state.encounter, mutedValues: [3] } };

    const { events } = applied(apply(muted, commit));

    const told = events.filter((event) => ["actScored", "dieMuted"].includes(event.type));
    expect(told).toEqual([
      expect.objectContaining({ type: "actScored", act: "pair" }),
      { type: "dieMuted", die: 1, act: 0 },
      { type: "dieMuted", die: 2, act: 0 },
    ]);
  });

  it("are not told when nothing is muted", () => {
    expect(typesOf(applied(apply(aRollWith([3, 3, 2]), commit)).events)).not.toContain("dieMuted");
  });
});
