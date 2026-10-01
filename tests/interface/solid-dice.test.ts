// The solid dice: which face is on which facet, where the die lands and how it turns on the way, and that the stage draws both kinds of die.
import { Array, Option } from "effect";
import { expect as check, describe, test } from "vitest";

import type { Curio } from "../../src/engine";
import { type DieSprite, type Model, modelForSeed } from "../../src/interface/model";
import { facesOnFacets, landingFacet, orientationAt, solidBody } from "../../src/interface/solid-dice";
import { apply, facetsOfSize, multiply, restingTurn, VIEW } from "../../src/interface/solids";
import { stageShapes } from "../../src/interface/stage-shapes";
import { opened } from "./support";

const sprite = (id: number, size: number, overrides: Partial<DieSprite> = {}): DieSprite => ({
  id,
  size,
  value: 1,
  placed: true,
  x: 200,
  y: 150,
  angle: 0.2,
  fromX: 200,
  fromY: 400,
  fromAngle: -6,
  thrownAt: 1000,
  lit: false,
  ...overrides,
});

const curioOf = (id: number, size: number, showing = 0): Curio => ({
  id,
  traits: [],
  showing,
  faces: Array.makeBy(size, (index) => ({ value: index + 1, traits: [], active: true, appearedAt: 4 })),
});

describe("which face is on which facet", () => {
  test.each([4, 6, 8, 10, 12])("every face of a D%i is on exactly one facet", (size) => {
    const looks = facesOnFacets(sprite(3, size, { value: 2 }), Option.some(curioOf(3, size, 1)), 0);
    check(looks).toHaveLength(size);
    check([...looks.map((look) => look.value)].sort((a, b) => a - b)).toEqual(Array.makeBy(size, (index) => index + 1));
  });

  test("the landing facet shows the face the die shows", () => {
    const looks = facesOnFacets(sprite(3, 6, { value: 5 }), Option.some(curioOf(3, 6, 4)), 3);
    check(looks[3]?.value).toBe(5);
  });

  test("a Wild or an echoed face carries its marks onto the facet", () => {
    const curio: Curio = {
      ...curioOf(3, 6, 0),
      faces: curioOf(3, 6, 0).faces.map((face, index) => (index === 0 ? { ...face, traits: ["wild"], borrowed: 4 } : face)),
    };
    const [landed] = facesOnFacets(sprite(3, 6, { value: 4 }), Option.some(curio), 0);
    check(landed).toEqual({ value: 4, traits: ["wild"], borrowed: true });
  });

  test("a die the pool does not know is still drawn, with its shown value on the landing facet", () => {
    const looks = facesOnFacets(sprite(9, 8, { value: 3 }), Option.none(), 2);
    check(looks).toHaveLength(8);
    check(looks[2]?.value).toBe(3);
  });
});

describe("the throw of a solid die", () => {
  test("lands on one of its facets, the same one every time it is asked", () => {
    const die = sprite(4, 12);
    check(landingFacet(die)).toBe(landingFacet(die));
    check(landingFacet(die)).toBeGreaterThanOrEqual(0);
    check(landingFacet(die)).toBeLessThan(12);
  });

  test("lands on different facets for different dice and different throws", () => {
    const landings = new Set(Array.makeBy(20, (index) => landingFacet(sprite(index + 1, 12, { thrownAt: 500 * index }))));
    check(landings.size).toBeGreaterThan(4);
  });

  test("comes to rest with the landing facet turned to the viewer", () => {
    const die = sprite(4, 8);
    const turn = multiply(VIEW, orientationAt(die, 1, 0));
    const facing = facetsOfSize(8).map((facet) => apply(turn, facet.normal)[2]);
    check(facing[landingFacet(die)]).toBeGreaterThan(0.8);
  });

  test("tumbles, then settles smoothly into its rest", () => {
    const die = sprite(4, 6);
    const rest = orientationAt(die, 1, 0);
    check(orientationAt(die, 0.2, 0)).not.toEqual(rest);
    const almost = orientationAt(die, 0.999, 0);
    almost.forEach((value, index) => check(value).toBeCloseTo(rest[index] ?? 0, 1));
  });

  test("rests on its facet with the yaw it landed with, which the sort straightens", () => {
    const die = sprite(4, 6, { angle: 0.3 });
    check(orientationAt(die, 1, 1)).toEqual(restingTurn(6, landingFacet(die), 0));
    check(orientationAt(die, 1, 0)).toEqual(restingTurn(6, landingFacet(die), 0.3));
  });
});

describe("drawing a solid die", () => {
  const solid = (size: number, overrides = {}) => ({
    die: sprite(5, size),
    curio: Option.some(curioOf(5, size)),
    x: 100,
    y: 100,
    progress: 1,
    sorted: 0,
    hidden: false,
    muted: false,
    lit: false,
    ...overrides,
  });

  test.each([4, 6, 8, 10, 12])("a D%i at rest shows its front facets and not those behind them", (size) => {
    const count = solidBody(solid(size)).length;
    check(count).toBeGreaterThanOrEqual(1);
    check(count).toBeLessThan(size);
  });

  test("a hidden die shows a question mark and not its value", () => {
    const text = JSON.stringify(solidBody(solid(6, { hidden: true })));
    check(text).toContain('"?"');
  });
});

describe("the stage with each kind of die", () => {
  const drawn = (model: Model): number => stageShapes(model, () => Option.none()).length;

  test("draws solids by default and flat shapes when asked, the same number of dice", () => {
    const screen = opened();
    const flat: Model = { ...screen, settings: { ...screen.settings, flatDice: true } };
    const solids: Model = { ...screen, settings: { ...screen.settings, flatDice: false } };
    check(drawn(flat)).toBe(drawn(solids));
    check(JSON.stringify(stageShapes(solids, () => Option.none()))).not.toEqual(JSON.stringify(stageShapes(flat, () => Option.none())));
  });

  test("draws every placed die", () => {
    const screen = opened();
    check(screen.dice.length).toBeGreaterThan(0);
    check(drawn(modelForSeed(7))).toBeLessThan(drawn(screen));
  });
});
