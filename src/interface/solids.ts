// The five dice as solids: a tetrahedron, a cube, an octahedron, a pentagonal trapezohedron and a dodecahedron, and the plain 3D arithmetic to turn and project them.
// Pure numbers: nothing here knows about the canvas, so every function is testable without one.

export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];
// Row-major.
export type Mat3 = readonly [number, number, number, number, number, number, number, number, number];

// One face of a solid: where it is, which way it looks, the axes its numeral is drawn along, its outline in those axes and the radius of the circle that fits inside it.
export interface Facet {
  readonly centre: Vec3;
  readonly normal: Vec3;
  // The face's own axes: u to the right of its numeral and v down it.
  readonly u: Vec3;
  readonly v: Vec3;
  readonly outline: ReadonlyArray<Vec2>;
  readonly inradius: number;
  // The turn that brings this face to face the viewer, upright.
  readonly rest: Mat3;
}

const at = <T>(items: ReadonlyArray<T>, index: number): T => {
  const item = items[index];
  if (item === undefined) throw new Error(`No item at ${index}`);
  return item;
};

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, factor: number): Vec3 => [a[0] * factor, a[1] * factor, a[2] * factor];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const normalise = (a: Vec3): Vec3 => scale(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

export const identity: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

export const multiply = (a: Mat3, b: Mat3): Mat3 => {
  const entry = (m: Mat3, index: number): number => m[index] ?? 0;
  const cell = (row: number, column: number): number =>
    entry(a, row * 3) * entry(b, column) + entry(a, row * 3 + 1) * entry(b, 3 + column) + entry(a, row * 3 + 2) * entry(b, 6 + column);
  return [cell(0, 0), cell(0, 1), cell(0, 2), cell(1, 0), cell(1, 1), cell(1, 2), cell(2, 0), cell(2, 1), cell(2, 2)];
};

export const apply = (m: Mat3, v: Vec3): Vec3 => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];

// The turn by an angle about a unit axis.
export const turnAbout = (axis: Vec3, angle: number): Mat3 => {
  const [x, y, z] = axis;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const q = 1 - c;
  return [
    c + x * x * q,
    x * y * q - z * s,
    x * z * q + y * s,
    y * x * q + z * s,
    c + y * y * q,
    y * z * q - x * s,
    z * x * q - y * s,
    z * y * q + x * s,
    c + z * z * q,
  ];
};

const centreOf = (points: ReadonlyArray<Vec3>): Vec3 => scale(points.reduce(add, [0, 0, 0] as Vec3), 1 / points.length);

// A face from the vertices that make it, wound so that it looks outward, with its numeral's axes and its inscribed radius.
// With `edgeUp` the numeral stands on the face's first edge, as on a cube; otherwise it points at the first vertex.
const facetOf = (points: ReadonlyArray<Vec3>, edgeUp: boolean): Facet => {
  const centre = centreOf(points);
  const first = at(points, 0);
  const guess = normalise(cross(sub(at(points, 1), first), sub(at(points, 2), first)));
  const outward = dot(guess, centre) >= 0;
  const normal = outward ? guess : scale(guess, -1);
  const wound = outward ? points : [first, ...points.slice(1).reverse()];
  const top = edgeUp ? scale(add(first, at(wound, 1)), 0.5) : first;
  const v = normalise(sub(centre, top));
  const u = cross(normal, v);
  const outline = wound.map((point): Vec2 => [dot(sub(point, centre), u), dot(sub(point, centre), v)]);
  const inradius = outline.reduce((smallest, point, index) => {
    const next = at(outline, (index + 1) % outline.length);
    const edge: Vec2 = [next[0] - point[0], next[1] - point[1]];
    return Math.min(smallest, Math.abs(point[0] * edge[1] - point[1] * edge[0]) / Math.hypot(edge[0], edge[1]));
  }, Infinity);
  const w = cross(normal, u);
  return { centre, normal, u, v, outline, inradius, rest: [u[0], u[1], u[2], w[0], w[1], w[2], normal[0], normal[1], normal[2]] };
};

// The solid with its vertices scaled to a circumscribed radius, as faces given by the indices of their vertices.
const solidOf = (vertices: ReadonlyArray<Vec3>, faces: ReadonlyArray<ReadonlyArray<number>>, radius: number, edgeUp = false): ReadonlyArray<Facet> => {
  const furthest = Math.max(...vertices.map((vertex) => Math.hypot(...vertex)));
  const scaled = vertices.map((vertex) => scale(vertex, radius / furthest));
  return faces.map((indices) =>
    facetOf(
      indices.map((index) => at(scaled, index)),
      edgeUp,
    ),
  );
};

// The faces of a solid given their normals: the vertices furthest along each normal, in order around it.
const facesByNormals = (vertices: ReadonlyArray<Vec3>, normals: ReadonlyArray<Vec3>): ReadonlyArray<ReadonlyArray<number>> =>
  normals.map((normal) => {
    const furthest = Math.max(...vertices.map((vertex) => dot(vertex, normal)));
    const indices = vertices.flatMap((vertex, index) => (dot(vertex, normal) > furthest - 1e-6 ? [index] : []));
    const centre = centreOf(indices.map((index) => at(vertices, index)));
    const e1 = normalise(sub(at(vertices, at(indices, 0)), centre));
    const e2 = cross(normalise(normal), e1);
    const angleOf = (index: number): number => {
      const offset = sub(at(vertices, index), centre);
      return Math.atan2(dot(offset, e2), dot(offset, e1));
    };
    return [...indices].sort((a, b) => angleOf(a) - angleOf(b));
  });

const SIGNS = [-1, 1] as const;

const tetrahedron = (): ReadonlyArray<Facet> => {
  const vertices: ReadonlyArray<Vec3> = [
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
  ];
  return solidOf(
    vertices,
    facesByNormals(
      vertices,
      vertices.map((vertex) => scale(vertex, -1)),
    ),
    1.95,
  );
};

const CUBE: ReadonlyArray<Vec3> = SIGNS.flatMap((x) => SIGNS.flatMap((y) => SIGNS.map((z): Vec3 => [x, y, z])));

const cube = (): ReadonlyArray<Facet> =>
  solidOf(
    CUBE,
    facesByNormals(CUBE, [
      [0, 0, 1],
      [0, 0, -1],
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
    ]),
    Math.sqrt(3),
    true,
  );

const octahedron = (): ReadonlyArray<Facet> => {
  const vertices: ReadonlyArray<Vec3> = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  return solidOf(vertices, facesByNormals(vertices, CUBE), 1.62);
};

// The pentagonal trapezohedron: a zigzag ring of ten vertices above and below the equator, an apex at each pole, the whole stretched a little.
const trapezohedron = (): ReadonlyArray<Facet> => {
  const offset = 0.105;
  const stretch = 1.25;
  const apex = ((offset * (1 + Math.cos(Math.PI / 5))) / (1 - Math.cos(Math.PI / 5))) * stretch;
  const ring: ReadonlyArray<Vec3> = Array.from(
    { length: 10 },
    (_, k): Vec3 => [Math.cos((k * Math.PI) / 5), Math.sin((k * Math.PI) / 5), (k % 2 === 1 ? -offset : offset) * stretch],
  );
  const vertices: ReadonlyArray<Vec3> = [[0, 0, apex], [0, 0, -apex], ...ring];
  const onRing = (k: number): number => 2 + (((k % 10) + 10) % 10);
  const faces = Array.from({ length: 5 }, (_, pair) => 2 * pair).flatMap((k) => [
    [0, onRing(k), onRing(k + 1), onRing(k + 2)],
    [1, onRing(k + 1), onRing(k + 2), onRing(k + 3)],
  ]);
  return solidOf(vertices, faces, 1.6);
};

const dodecahedron = (): ReadonlyArray<Facet> => {
  const phi = (1 + Math.sqrt(5)) / 2;
  const inverse = 1 / phi;
  const vertices: ReadonlyArray<Vec3> = [
    ...CUBE,
    ...SIGNS.flatMap((a) =>
      SIGNS.flatMap(
        (b) =>
          [
            [0, a * inverse, b * phi],
            [a * inverse, b * phi, 0],
            [a * phi, 0, b * inverse],
          ] as ReadonlyArray<Vec3>,
      ),
    ),
  ];
  const normals: ReadonlyArray<Vec3> = SIGNS.flatMap((a) =>
    SIGNS.flatMap(
      (b) =>
        [
          [0, a * phi, b],
          [a * phi, b, 0],
          [a, 0, b * phi],
        ] as ReadonlyArray<Vec3>,
    ),
  );
  return solidOf(vertices, facesByNormals(vertices, normals), 1.5);
};

const SOLIDS: Readonly<Record<number, ReadonlyArray<Facet>>> = {
  4: tetrahedron(),
  6: cube(),
  8: octahedron(),
  10: trapezohedron(),
  12: dodecahedron(),
};

// The facets of a die of this size: as many as it has faces.
export const facetsOfSize = (size: number): ReadonlyArray<Facet> => SOLIDS[size] ?? SOLIDS[6] ?? [];

// The turn that shows a facet to the viewer, upright, then yawed a little about the line of sight.
export const restingTurn = (size: number, facet: number, yaw: number): Mat3 => {
  const facets = facetsOfSize(size);
  return multiply(turnAbout([0, 0, 1], yaw), at(facets, ((facet % facets.length) + facets.length) % facets.length).rest);
};

// The camera looks down at the table, tilted back by this much, and the light comes from the upper left.
export const TILT = -0.6;
export const SIN_TILT = Math.sin(0.6);
export const VIEW: Mat3 = turnAbout([1, 0, 0], TILT);
export const LIGHT: Vec3 = normalise([-0.4, 0.55, 0.75]);

// A facet's face-local axes on the screen, as the 2 × 2 matrix [[a, b], [c, d]] taking a point in the face to its screen offset (y down), per unit of the solid's size.
export const projectedAxes = (
  turn: Mat3,
  facet: Facet,
): { readonly a: number; readonly b: number; readonly c: number; readonly d: number; readonly centre: Vec2; readonly depth: number } => {
  const u = apply(turn, facet.u);
  const v = apply(turn, facet.v);
  const centre = apply(turn, facet.centre);
  return { a: u[0], b: v[0], c: -u[1], d: -v[1], centre: [centre[0], -centre[1]], depth: apply(turn, facet.normal)[2] };
};

// The singular decomposition of [[a, b], [c, d]] as a turn, a stretch along the turned axes and a second turn: M = Rot(first) · diag(stretch) · Rot(second).
// Canvas groups can only turn and then stretch, so nesting two of them draws anything the matrix can do, skews included.
export const decomposed = (a: number, b: number, c: number, d: number): { readonly first: number; readonly second: number; readonly stretch: Vec2 } => {
  const e = (a + d) / 2;
  const f = (a - d) / 2;
  const g = (c + b) / 2;
  const h = (c - b) / 2;
  const q = Math.hypot(e, h);
  const r = Math.hypot(f, g);
  const angleF = Math.atan2(g, f);
  const angleH = Math.atan2(h, e);
  return { first: (angleH + angleF) / 2, second: (angleH - angleF) / 2, stretch: [q + r, q - r] };
};
