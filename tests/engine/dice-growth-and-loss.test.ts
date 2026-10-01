// Downgrade, upgrade, removal and reward of dice.
// Heckles and Ovations do not exist yet, so these rules are exercised through the engine's internal pool operations; the Momentum tests reach upgrade and revival through the public interface.
import { describe, expect, it } from "vitest";
import type { Curio, FaceTraitIdentifier, RunState } from "../../src/engine";
import { newDie, power, size } from "../../src/engine/dice";
import { decayDie, grantDie, upgradeDie } from "../../src/engine/pool";
import { anEncounter, applied } from "./fixture";

const activeValues = (die: Curio) => die.faces.filter((face) => face.active).map((face) => face.value);
const dieOf = (state: RunState, id: number): Curio => {
  const die = state.pool.find((candidate) => candidate.id === id);
  if (die === undefined) throw new Error(`Die ${id} is not in the pool.`);
  return die;
};
const withFaceTrait = (die: Curio, value: number, trait: FaceTraitIdentifier): Curio => ({
  ...die,
  faces: die.faces.map((face) => (face.value === value ? { ...face, traits: [...face.traits, trait] } : face)),
});
const decay = (state: RunState, id: number) => applied(decayDie(state, id));
const upgrade = (state: RunState, id: number) => applied(upgradeDie(state, id));

describe("a die", () => {
  it("starts as a D6 of faces 1 to 6, without traits, every face active", () => {
    const die = newDie(1, 6);

    expect(die.faces.map((face) => face.value)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(die.faces.every((face) => face.active && face.traits.length === 0)).toBe(true);
    expect(die.traits).toEqual([]);
  });

  it("has a size and a power by its number of active faces", () => {
    const powers = [4, 6, 8, 10, 12].map((sides) => [size(newDie(1, sides)), power(newDie(1, sides))]);

    expect(powers).toEqual([
      [4, 0],
      [6, 1],
      [8, 2],
      [10, 3],
      [12, 4],
    ]);
  });
});

describe("a downgrade", () => {
  it("deactivates the highest-value faces, so a decayed D6 reads 1 2 3 4", () => {
    const state = anEncounter({ dice: [newDie(1, 6), newDie(2, 6)] });

    const die = dieOf(decay(state, 1).state, 1);

    expect(activeValues(die)).toEqual([1, 2, 3, 4]);
    expect(size(die)).toBe(4);
    expect(power(die)).toBe(0);
  });

  it("moves one size step and tells it", () => {
    const state = anEncounter({ dice: [newDie(1, 8), newDie(2, 6)] });

    const { state: next, events } = decay(state, 1);

    expect(activeValues(dieOf(next, 1))).toEqual([1, 2, 3, 4, 5, 6]);
    expect(events).toEqual([{ type: "dieDecayed", die: 1, from: 8, to: 6 }]);
  });

  it("keeps the deactivated faces, dormant, with their traits", () => {
    const state = anEncounter({ dice: [withFaceTrait(newDie(1, 6), 6, "bright"), newDie(2, 6)] });

    const die = dieOf(decay(state, 1).state, 1);

    expect(die.faces).toHaveLength(6);
    expect(die.faces.find((face) => face.value === 6)).toMatchObject({ active: false, traits: ["bright"] });
  });

  it("leaves the die showing an active face", () => {
    const six = { ...newDie(1, 6), showing: 5 };
    const state = anEncounter({ dice: [six, newDie(2, 6)] });

    const die = dieOf(decay(state, 1).state, 1);

    expect(die.faces[die.showing]?.active).toBe(true);
  });

  it("does not touch the other dice", () => {
    const state = anEncounter({ dice: [newDie(1, 6), newDie(2, 6)] });

    expect(dieOf(decay(state, 1).state, 2)).toEqual(dieOf(state, 2));
  });

  it("refuses a die that is not in the pool", () => {
    const state = anEncounter();

    expect(decayDie(state, 99)).toEqual({ kind: "rejected", reason: "dieNotInPool" });
  });
});

describe("an upgrade", () => {
  it("moves one size step along D4, D6, D8, D10, D12", () => {
    let state = anEncounter({ dice: [newDie(1, 4), newDie(2, 6)] });
    const sizes = [size(dieOf(state, 1))];
    for (let step = 0; step < 4; step += 1) {
      state = upgrade(state, 1).state;
      sizes.push(size(dieOf(state, 1)));
    }

    expect(sizes).toEqual([4, 6, 8, 10, 12]);
  });

  it("creates new faces for a size the die never held", () => {
    const state = anEncounter({ dice: [newDie(1, 6), newDie(2, 6)] });

    const { state: next, events } = upgrade(state, 1);

    expect(activeValues(dieOf(next, 1))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(events).toEqual([{ type: "dieUpgraded", die: 1, from: 6, to: 8 }]);
  });

  it("reactivates the faces the die held at that size, with their values and traits", () => {
    const marked = withFaceTrait(newDie(1, 6), 6, "bright");
    const decayed = decay(anEncounter({ dice: [marked, newDie(2, 6)] }), 1).state;

    const die = dieOf(upgrade(decayed, 1).state, 1);

    expect(activeValues(die)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(die.faces).toHaveLength(6);
    expect(die.faces.find((face) => face.value === 6)?.traits).toEqual(["bright"]);
  });

  it("gives back an upgraded then decayed die exactly what it had", () => {
    const marked = withFaceTrait(newDie(1, 8), 8, "bright");
    const state = anEncounter({ dice: [marked, newDie(2, 6)] });

    const backToD6 = upgrade(decay(decay(state, 1).state, 1).state, 1).state;
    const backToD8 = upgrade(backToD6, 1).state;

    expect(activeValues(dieOf(backToD6, 1))).toEqual([1, 2, 3, 4, 5, 6]);
    expect(dieOf(backToD8, 1).faces).toEqual(marked.faces);
  });

  it("gives a die that came as a D12 its own faces back too, size by size", () => {
    const state = anEncounter({ dice: [newDie(1, 12), newDie(2, 6)] });

    const decayed = decay(decay(state, 1).state, 1).state;
    const upgradedOnce = upgrade(decayed, 1).state;

    expect(activeValues(dieOf(decayed, 1))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(activeValues(dieOf(upgradedOnce, 1))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(dieOf(upgradedOnce, 1).faces).toHaveLength(12);
  });

  it("grows a D4 to a D10 of faces 1 to 10, which a decay then hides from the top", () => {
    const state = anEncounter({ dice: [newDie(1, 4), newDie(2, 6)] });

    const die = dieOf(upgrade(upgrade(upgrade(state, 1).state, 1).state, 1).state, 1);
    const decayed = dieOf(decay(anEncounter({ dice: [die, newDie(2, 6)] }), 1).state, 1);

    expect(activeValues(die)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(activeValues(decayed)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it("refuses a D12", () => {
    const state = anEncounter({ dice: [newDie(1, 12), newDie(2, 6)] });

    expect(upgradeDie(state, 1)).toEqual({ kind: "rejected", reason: "dieAtLargestSize" });
  });

  it("refuses a die that is not in the pool", () => {
    expect(upgradeDie(anEncounter(), 99)).toEqual({ kind: "rejected", reason: "dieNotInPool" });
  });
});

describe("a D4 that decays", () => {
  it("is removed from the pool into the removed list", () => {
    const state = anEncounter({ dice: [newDie(1, 4), newDie(2, 6)] });

    const { state: next, events } = decay(state, 1);

    expect(next.pool.map((die) => die.id)).toEqual([2]);
    expect(next.removed.map((die) => die.id)).toEqual([1]);
    expect(events).toEqual([{ type: "dieRemoved", die: 1 }]);
  });

  it("leaves the run going while one die remains", () => {
    const state = anEncounter({ dice: [newDie(1, 4), newDie(2, 4)] });

    expect(decay(state, 1).state.phase).toEqual({ kind: "encounter" });
  });

  it("loses the run when the pool is empty", () => {
    const state = anEncounter({ dice: [newDie(1, 4)] });

    const { state: next, events } = decay(state, 1);

    expect(next.pool).toEqual([]);
    expect(next.phase).toEqual({ kind: "defeat", reason: "emptyPool" });
    expect(events.at(-1)).toEqual({ type: "defeat", reason: "emptyPool" });
  });
});

describe("a die reward", () => {
  it("adds a new die of the rewarded size while the pool has room", () => {
    const state = anEncounter();

    const { state: next, events } = grantDie(state, 12);

    expect(next.pool).toHaveLength(5);
    const gained = next.pool.at(-1);
    expect(gained).toBeDefined();
    expect(activeValues(gained!)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(events).toEqual([{ type: "dieGained", die: gained!.id, size: 12 }]);
    expect(next.phase).toEqual({ kind: "encounter" });
  });

  it("gives each new die an id no other die of the run has had", () => {
    const state = decay(anEncounter({ dice: [newDie(1, 4), newDie(2, 6)] }), 1).state;

    const gained = grantDie(state, 6).state.pool.at(-1);

    expect(gained?.id).toBe(3);
  });

  it("opens a choice to discard a die for it when the pool holds 8 dice", () => {
    const dice = [1, 2, 3, 4, 5, 6, 7, 8].map((id) => newDie(id, 6));
    const state = anEncounter({ dice });

    const { state: next } = grantDie(state, 6);

    expect(next.pool).toHaveLength(8);
    expect(next.phase).toEqual({
      kind: "pending",
      choices: [{ type: "fullPool", reward: { kind: "newDie", size: 6 } }],
    });
  });
});
