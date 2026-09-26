// ---------------------------------------------------------------- 3D dice (after Loaded)
const cv = $('#table'), g = cv.getContext('2d');
const SW = 780, SH = 296;
let SCALE = 1, K = 1;
const rotAxis = (ax, ay, az, t) => { const c = Math.cos(t), s = Math.sin(t), q = 1 - c; return [c + ax * ax * q, ax * ay * q - az * s, ax * az * q + ay * s, ay * ax * q + az * s, c + ay * ay * q, ay * az * q - ax * s, az * ax * q - ay * s, az * ay * q + ax * s, c + az * az * q]; };
const mul = (A, B) => { const R = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return R; };
const mv = (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
const TILT = -0.6, SIN_T = Math.sin(0.6);
const VIEW = rotAxis(1, 0, 0, TILT);
const LIGHT = (() => { const l = [-0.4, 0.55, 0.75], n = Math.hypot(...l); return l.map(x => x / n); })();
// One convex solid per die size. Each face carries its centre, normal, text axes (u right,
// v down), its outline in face coordinates and its inradius, so a face draws like a d6 face.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const n = Math.hypot(...a) || 1; return a.map(x => x / n); };
function buildSolid(verts, faces, radius, edgeUp) {
  const R = Math.max(...verts.map(v => Math.hypot(...v)));
  verts = verts.map(v => v.map(x => x * radius / R));
  const out = faces.map(idx => {
    const pts = idx.map(i => verts[i]);
    const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length, a[2] + p[2] / pts.length], [0, 0, 0]);
    let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
    if (dot(n, c) < 0) { n = n.map(x => -x); pts.splice(1, pts.length - 1, ...pts.slice(1).reverse()); }
    const top = edgeUp ? pts[0].map((x, k) => (x + pts[1][k]) / 2) : pts[0];
    const v = norm(sub(c, top)), u = cross(n, v);
    const poly = pts.map(p => { const d = sub(p, c); return [dot(d, u), dot(d, v)]; });
    let inr = 1e9;
    poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], e = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...e); inr = Math.min(inr, Math.abs(p[0] * e[1] - p[1] * e[0]) / L); });
    return { c, n, u, v, poly, inr, rest: [...u, ...cross(n, u), ...n] };
  });
  return out;
}
// Faces of a solid from its face normals: the vertices furthest along each normal, in ring order.
function facesByNormals(verts, normals) {
  return normals.map(n => {
    const m = Math.max(...verts.map(v => dot(v, n)));
    const idx = verts.map((v, i) => [v, i]).filter(([v]) => dot(v, n) > m - 1e-6).map(([, i]) => i);
    const c = idx.reduce((a, i) => a.map((x, k) => x + verts[i][k] / idx.length), [0, 0, 0]);
    const e1 = norm(sub(verts[idx[0]], c)), e2 = cross(norm(n), e1);
    return idx.sort((i, j) => Math.atan2(dot(sub(verts[i], c), e2), dot(sub(verts[i], c), e1)) - Math.atan2(dot(sub(verts[j], c), e2), dot(sub(verts[j], c), e1)));
  });
}
const SOLIDS = (() => {
  const cube = [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]];
  const cubeN = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
  const tet = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  const oct = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const octN = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z])));
  const ph = (1 + Math.sqrt(5)) / 2, ip = 1 / ph;
  const dod = cube.concat([-1, 1].flatMap(a => [-1, 1].flatMap(b => [[0, a * ip, b * ph], [a * ip, b * ph, 0], [a * ph, 0, b * ip]])));
  const dodN = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [[0, a * ph, b], [a * ph, b, 0], [a, 0, b * ph]]));
  // Pentagonal trapezohedron: a zigzag ring at heights ±a, apexes at ±a(1 + cos 36°)/(1 − cos 36°), stretched in z.
  const a = 0.105, H = a * (1 + Math.cos(PI / 5)) / (1 - Math.cos(PI / 5)), zs = 1.25;
  const d10 = [[0, 0, H * zs], [0, 0, -H * zs]];
  for (let k = 0; k < 10; k++) { const t = k * PI / 5; d10.push([Math.cos(t), Math.sin(t), (k % 2 ? -a : a) * zs]); }
  const ring = k => 2 + ((k % 10) + 10) % 10;
  const d10F = [];
  for (let k = 0; k < 10; k += 2) { d10F.push([0, ring(k), ring(k + 1), ring(k + 2)]); d10F.push([1, ring(k + 1), ring(k + 2), ring(k + 3)]); }
  return {
    4: buildSolid(tet, facesByNormals(tet, tet.map(v => v.map(x => -x))), 1.95),
    6: buildSolid(cube, facesByNormals(cube, cubeN), Math.sqrt(3), true),
    8: buildSolid(oct, facesByNormals(oct, octN), 1.62),
    10: buildSolid(d10, d10F, 1.6),
    12: buildSolid(dod, facesByNormals(dod, dodN), 1.5),
  };
})();
const solidOf = size => SOLIDS[size] || SOLIDS[6];
const restRot = (i, yaw, size = 6) => { const F = solidOf(size); return mul(rotAxis(0, 0, 1, yaw), F[i % F.length].rest); };
// Body material by size, recoloured to the palette (mock-up C): light, dark, edge, numeral.
// Bone d4, ivory d6, jade d8, lapis d10, gilt d12.
const SIZEMAT = { 4: ['#F4EBD2', '#D9C89B', '#9E8B5E', '#1b1407'], 6: ['#FFFDF7', '#E8DFC9', '#B4A887', '#000'], 8: ['#63B585', '#2E7A4E', '#1A4F31', '#F6F0DF'], 10: ['#4D6ED4', '#1C3F9C', '#0F2766', '#F6F0DF'], 12: ['#FFD949', '#F2B705', '#A07800', '#000'] };
const TRAITMAT = { gilded: ['#ffe083', '#d99a1e'], glass: ['rgba(215,240,255,.7)', 'rgba(130,185,230,.55)'], bright: ['#dcecff', '#88b5f0'], fervent: ['#ffe0d6', '#ef8a74'], steel: ['#d5dbe2', '#7e8895'], etched: null, sheltering: null, wild: null };
const TRAITDOT = { gilded: '#F2B705', glass: '#8cc7ef', bright: '#1C3F9C', fervent: '#D52B1E', wild: '#6B3D99', steel: '#72695A', etched: '#000', sheltering: '#2E7A4E' };
function rr(c, x, y, w, h, r) { if (c.roundRect) { c.roundRect(x, y, w, h, r); return; } c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function polyPath(c, poly, k = 1) { c.beginPath(); poly.forEach(([x, y], i) => i ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k)); c.closePath(); }
