// The dice as solids: each has as many facets as faces, every facet looks outward, and the turns and projections agree with each other.
import { expect as check, describe, test } from "vitest";

import { apply, decomposed, dot, facetsOfSize, type Mat3, multiply, projectedAxes, restingTurn, turnAbout, VIEW } from "../../src/interface/solids";

const SIZES = [4, 6, 8, 10, 12] as const;

describe("the solids", () => {
  test.each(SIZES)("a D%i has as many facets as faces", (size) => {
    check(facetsOfSize(size)).toHaveLength(size);
  });

  test.each(SIZES)("every facet of a D%i looks outward from its own centre, with an outline and room for a numeral", (size) => {
    for (const facet of facetsOfSize(size)) {
      check(dot(facet.normal, facet.centre)).toBeGreaterThan(0);
      check(Math.hypot(...facet.normal)).toBeCloseTo(1);
      check(facet.outline.length).toBeGreaterThanOrEqual(3);
      check(facet.inradius).toBeGreaterThan(0.2);
    }
  });

  test.each(SIZES)("the resting turn of every facet of a D%i brings it to face the viewer", (size) => {
    facetsOfSize(size).forEach((facet, index) => {
      const [x, y, z] = apply(restingTurn(size, index, 0), facet.normal);
      check(x).toBeCloseTo(0);
      check(y).toBeCloseTo(0);
      check(z).toBeCloseTo(1);
    });
  });

  test("a die of an unknown size is drawn as a D6", () => {
    check(facetsOfSize(7)).toHaveLength(6);
  });

  test("a turn about an axis leaves the axis where it was and keeps lengths", () => {
    const axis: [number, number, number] = [0, 0.6, 0.8];
    const turned = apply(turnAbout(axis, 1.3), axis);
    check(turned[0]).toBeCloseTo(0);
    check(turned[1]).toBeCloseTo(0.6);
    check(turned[2]).toBeCloseTo(0.8);
    check(Math.hypot(...apply(turnAbout(axis, 2.1), [3, 4, 5]))).toBeCloseTo(Math.hypot(3, 4, 5));
  });

  test("a cube tilted back shows its front and its top, and not the faces behind them", () => {
    const facets = facetsOfSize(6);
    const turn: Mat3 = multiply(VIEW, restingTurn(6, 0, 0));
    const depths = facets.map((facet) => projectedAxes(turn, facet).depth);
    check(depths.filter((depth) => depth > 0.015)).toHaveLength(2);
    check(Math.max(...depths)).toBeGreaterThan(0.8);
  });
});

describe("a skewed face as two turns and a stretch", () => {
  test.each([
    [1, 0, 0, 1],
    [0.7, -0.4, 0.3, 0.9],
    [-0.2, 0.8, 0.9, 0.1],
    [1.3, 0.5, 0.5, 0.2],
    [0.4, 0.4, -0.4, 0.4],
  ])("rebuilds [[%f, %f], [%f, %f]]", (a, b, c, d) => {
    const { first, second, stretch } = decomposed(a, b, c, d);
    const turn = (angle: number): [[number, number], [number, number]] => [
      [Math.cos(angle), -Math.sin(angle)],
      [Math.sin(angle), Math.cos(angle)],
    ];
    const [[f00, f01], [f10, f11]] = turn(first);
    const [[s00, s01], [s10, s11]] = turn(second);
    const [p, q] = stretch;
    const rebuilt = [f00 * p * s00 + f01 * q * s10, f00 * p * s01 + f01 * q * s11, f10 * p * s00 + f11 * q * s10, f10 * p * s01 + f11 * q * s11];
    rebuilt.forEach((value, index) => check(value).toBeCloseTo([a, b, c, d][index] ?? 0));
  });
});
