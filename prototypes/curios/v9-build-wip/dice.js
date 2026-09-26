// Face fill clipped to the face outline, then the numeral scaled to the face's inscribed circle. Numerals always, never pips.
function drawFace(c, f, F, o) {
  const mat = SIZEMAT[o.size] || SIZEMAT[6];
  const main = f.traits.find(t => TRAITMAT[t]);
  const r = F.inr;
  polyPath(c, F.poly); c.fillStyle = mat[2]; c.fill();
  c.save();
  if (o.size === 6) { c.beginPath(); rr(c, -0.9, -0.9, 1.8, 1.8, 0.27); } else polyPath(c, F.poly, 0.9);
  c.clip();
  let gr = c.createLinearGradient(-r, -r, r, r);
  if (f.traits[0] === 'wild' || (!main && f.traits.includes('wild'))) [Y, R, B, GR, V].forEach((col, i) => gr.addColorStop(i / 4, col));
  else { const m = main ? TRAITMAT[main] : mat; gr.addColorStop(0, m[0]); gr.addColorStop(1, m[1]); }
  c.fillStyle = gr; c.fillRect(-3, -3, 6, 6);
  c.scale(r * 0.9, r * 0.9);
  if (o.hidden) {
    c.fillStyle = '#000'; c.fillRect(-4, -4, 8, 8);
    c.save(); c.scale(0.02, 0.02); c.fillStyle = P; c.font = `700 80px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 6); c.restore();
    c.restore(); return;
  }
  if (f.traits.includes('steel')) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 0.035; for (let y = -1.6; y < 1.7; y += 0.13) { c.beginPath(); c.moveTo(-1.7, y); c.lineTo(1.7, y + 0.1); c.stroke(); } }
  if (f.traits.includes('etched')) { c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 0.06; c.beginPath(); c.arc(0, 0, 0.88, 0, 7); c.stroke(); }
  if (f.traits.includes('sheltering')) { c.fillStyle = GR; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-0.36 + i * 0.36, -0.9, 0.18, 0, PI); c.fill(); } }
  const v = C.val(f), ink = mat[3];
  c.save(); c.scale(0.02, 0.02); c.fillStyle = v === 1 && (o.size === 4 || o.size === 6) ? R : ink; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 ${v >= 10 ? 64 : 84}px ${FONT}`; c.fillText(String(v), 0, 5);
  if (v === 6 || v === 9) c.fillRect(-17, 40, 34, 6);
  c.restore();
  if (f.tmpV != null) { c.strokeStyle = V; c.lineWidth = 0.08; c.setLineDash([0.15, 0.1]); c.beginPath(); c.arc(0, 0, 0.95, 0, 7); c.stroke(); c.setLineDash([]); }
  if (main === 'glass' || main === 'gilded') { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(-1.2, 0.1); c.lineTo(0.1, -1.2); c.lineTo(0.45, -1.2); c.lineTo(-1.2, 0.45); c.closePath(); c.fill(); }
  f.traits.forEach((t, i) => { const x = (i - (f.traits.length - 1) / 2) * 0.32; c.fillStyle = TRAITDOT[t]; c.beginPath(); c.arc(x, 0.74, 0.13, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.04; c.stroke(); });
  if (o.muted) {
    c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(-4, -4, 8, 8);
    c.strokeStyle = R; c.lineWidth = 0.13; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.55, -0.55); c.lineTo(0.55, 0.55); c.moveTo(0.55, -0.55); c.lineTo(-0.55, 0.55); c.stroke();
  }
  c.restore();
}
function drawDie(c, d, v, cx, cy, h, alpha) {
  const size = C.dieSize(d) || 4, solid = solidOf(size);
  if (v.size !== size) { v.size = size; assignSlots(d, v, Math.min(v.upSlot, solid.length - 1)); if (!v.anim) v.R = restRot(v.upSlot, 0, size); }
  if (settings.dice === 'flat') return drawFlatDie(c, d, v, cx, cy, h, alpha);
  const Mx = mul(VIEW, v.R);
  c.globalAlpha = alpha;
  for (let i = 0; i < solid.length; i++) {
    const F = solid[i], N = mv(Mx, F.n);
    if (N[2] <= 0.015) continue;
    const U = mv(Mx, F.u), W = mv(Mx, F.v), P0 = mv(Mx, F.c);
    c.setTransform(K * U[0] * h, -K * U[1] * h, K * W[0] * h, -K * W[1] * h, K * (cx + P0[0] * h), K * (cy - P0[1] * h));
    const up = i === v.upSlot;
    const face = up ? d.faces[d.up] : d.faces[v.slots[i]] || d.faces[d.up];
    drawFace(c, face, F, { size, hidden: up && d.hidden, muted: up && !v.anim && S && S.enc && C.muted(S, face) });
    const sh = 0.6 + 0.4 * Math.max(0, N[0] * LIGHT[0] + N[1] * LIGHT[1] + N[2] * LIGHT[2]);
    if (sh < 0.99) { polyPath(c, F.poly); c.fillStyle = `rgba(22,14,0,${(1 - sh) * 0.85})`; c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 0.03; polyPath(c, F.poly); c.stroke();
  }
  c.globalAlpha = 1;
  c.setTransform(1, 0, 0, 1, 0, 0);
}
// Flat Kandinsky dice (mock-up C): yellow triangle d4, red square d6, blue diamond d8, green kite d10, black pentagon d12.
const FLATPOLY = (() => {
  const reg = (n, r, rot, dy = 0) => Array.from({ length: n }, (_, i) => { const a = rot + i * 2 * PI / n; return [r * Math.cos(a), r * Math.sin(a) + dy]; });
  return { 4: reg(3, 1.22, -PI / 2, 0.12), 6: [[-0.82, -0.82], [0.82, -0.82], [0.82, 0.82], [-0.82, 0.82]], 8: [[0, -1.12], [0.84, 0], [0, 1.12], [-0.84, 0]], 10: [[0, -1.12], [0.86, -0.22], [0, 1.14], [-0.86, -0.22]], 12: reg(5, 1.02, -PI / 2, 0.04) };
})();
const FLATTXT = { 4: [0.62, 0.3], 6: [0.98, 0.05], 8: [0.78, 0.04], 10: [0.74, -0.06], 12: [0.86, 0.1] };
const HALOS = [Y, B, R, Y, R, B, R, B];
const FLAT_K = 1.42;
function drawFlatDie(c, d, v, cx, cy, h, alpha) {
  const size = FLATPOLY[C.dieSize(d)] ? C.dieSize(d) : 6, Rr = h * FLAT_K, [fill, ink] = FLATCOL[size];
  const a = v.anim;
  // While tumbling, the numeral flickers through the die's other faces.
  let face = d.faces[d.up];
  if (a && a.type === 'roll' && a.t < 0.8 && v.slots.length) face = d.faces[v.slots[Math.floor(Math.max(0, a.t) * 14) % v.slots.length]] || face;
  c.setTransform(K, 0, 0, K, K * cx, K * cy); c.rotate(v.frot || 0);
  c.globalAlpha = alpha * 0.8; c.fillStyle = HALOS[d.id % HALOS.length]; c.beginPath(); c.arc(Rr * 0.66, -Rr * 0.6, Rr * 0.36, 0, 7); c.fill();
  c.globalAlpha = alpha;
  const shape = () => { c.beginPath(); FLATPOLY[size].forEach(([x, y], k) => k ? c.lineTo(x * Rr, y * Rr) : c.moveTo(x * Rr, y * Rr)); c.closePath(); };
  shape();
  const hidden = d.hidden && face === d.faces[d.up];
  const main = face.traits.find(t => TRAITMAT[t]);
  if (hidden) c.fillStyle = '#000';
  else if (face.traits.includes('wild')) { const gr = c.createLinearGradient(-Rr, -Rr, Rr, Rr); [Y, R, B, GR, V].forEach((col, i) => gr.addColorStop(i / 4, col)); c.fillStyle = gr; }
  else c.fillStyle = main === 'glass' ? '#A9C9E8' : fill;
  c.fill();
  if (size === 12 && !hidden) { c.strokeStyle = 'rgba(236,227,203,.35)'; c.lineWidth = 1; c.stroke(); }
  const [fs, dy] = FLATTXT[size];
  if (hidden) {
    const sz = Rr * fs; c.fillStyle = P; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${sz}px ${FONT}`; c.fillText('?', 0, dy * Rr + sz * 0.04);
  } else {
    const val = C.val(face), sz = Rr * fs * (val >= 10 ? 0.8 : 1);
    const inkC = main === 'glass' ? '#000' : ink;
    c.fillStyle = val === 1 && size !== 6 && size !== 4 ? inkC : inkC; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${sz}px ${FONT}`;
    c.fillText(String(val), 0, dy * Rr + sz * 0.04);
    if (val === 6 || val === 9) c.fillRect(-sz * 0.2, dy * Rr + sz * 0.46, sz * 0.4, sz * 0.07);
    if (face.tmpV != null) { c.strokeStyle = V; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.arc(0, dy * Rr, Rr * 0.62, 0, 7); c.stroke(); c.setLineDash([]); }
    face.traits.forEach((t, i) => { const x = (i - (face.traits.length - 1) / 2) * Rr * 0.3; c.fillStyle = TRAITDOT[t]; c.beginPath(); c.arc(x, dy * Rr + sz * 0.62, Rr * 0.11, 0, 7); c.fill(); c.strokeStyle = P; c.lineWidth = 1.2; c.stroke(); });
    if (!a && S && S.enc && C.muted(S, face)) {
      shape(); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill();
      c.strokeStyle = R; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-Rr * 0.45, -Rr * 0.45); c.lineTo(Rr * 0.45, Rr * 0.45); c.moveTo(Rr * 0.45, -Rr * 0.45); c.lineTo(-Rr * 0.45, Rr * 0.45); c.stroke();
    }
  }
  c.globalAlpha = 1;
  c.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------------------------------------------------------------- dice views
const views = new Map();
let ghosts = [];
const animWaiters = [];
const animDone = () => new Promise(r => { animWaiters.push(r); });
function view(d) {
  let v = views.get(d.id);
  if (!v) { v = { x: SW / 2, y: SH + 200, z: 0, lift: 0, pop: 0, alpha: 1, R: restRot(0, 0, C.dieSize(d)), anim: null, off: true, sel: false, pick: 0, slots: [], upSlot: 0, size: C.dieSize(d), frot: 0 }; views.set(d.id, v); }
  return v;
}
function assignSlots(d, v, upSlot) {
  const n = solidOf(C.dieSize(d)).length;
  v.upSlot = upSlot = Math.min(upSlot, n - 1); v.size = C.dieSize(d); v.slots = new Array(n);
  const others = d.faces.map((f, i) => [f, i]).filter(([f, i]) => f.on && i !== d.up).map(([, i]) => i);
  for (let s = 0, k = 0; s < n; s++) {
    if (s === upSlot) { v.slots[s] = d.up; continue; }
    v.slots[s] = others.length ? others[(k++ + d.id) % others.length] : d.up;
  }
}
const SLOT_Y = 170, DIE_H = 24;
const playDice = () => S && S.enc ? C.inPlay(S) : [];
// Dice land at random across the stage without overlapping (DECISIONS round 23, answer 8).
// Distances are measured on the tilted floor, so dice may sit closer front to back than side to side.
function landingSpot(d) {
  const others = playDice().filter(o => o !== d).map(o => view(o)).filter(o => o.tx != null);
  let best = null, bestGap = -1;
  for (let k = 0; k < 80; k++) {
    const x = 60 + rand() * (SW - 120), y = 92 + rand() * (SH - 130);
    const gap = others.reduce((m, o) => Math.min(m, Math.hypot((x - o.tx) / 88, (y - o.ty) / 70)), 9);
    if (gap >= 1) return { x, y };
    if (gap > bestGap) { bestGap = gap; best = { x, y }; }
  }
  return best;
}
function throwDie(d, delay, inPlace) {
  const v = view(d);
  const up = Math.floor(rand() * solidOf(C.dieSize(d)).length);
  assignSlots(d, v, up);
  v.tx = null;
  const spot = landingSpot(d), x1 = spot.x, y1 = spot.y;
  v.tx = x1; v.ty = y1;
  const ax = rand() - 0.5, ay = rand() - 0.5, az = rand() - 0.5, an = Math.hypot(ax, ay, az) || 1;
  const fromOff = v.off || !inPlace;
  v.anim = { type: 'roll', t: -delay, dur: reduced ? 0.25 : (inPlace ? 0.75 + rand() * 0.2 : 0.95 + rand() * 0.3), x0: fromOff ? Math.min(SW - 40, x1 + 40 + rand() * 160) : v.x, y0: fromOff ? SH + 90 : v.y, x1, y1, H: inPlace ? 130 + rand() * 40 : 110 + rand() * 60, axis: [ax / an, ay / an, az / an], th: (inPlace ? 3 : 4) * PI + rand() * 3 * PI, Rt: restRot(up, (rand() - 0.5) * 0.5, C.dieSize(d)), B: 3.5, lastB: 0,
    fr0: (rand() - 0.5) * 0.5, fspin: (rand() < 0.5 ? -1 : 1) * (5 + rand() * 5) };
  v.off = false; v.alpha = 1;
}
function flipDie(d) {
  const v = view(d), up = (v.upSlot + 1) % solidOf(C.dieSize(d)).length;
  assignSlots(d, v, up);
  const a = [rand() - 0.5, 0, rand() - 0.5], n = Math.hypot(...a) || 1;
  v.anim = { type: 'roll', t: 0, dur: 0.5, x0: v.x, y0: v.y, x1: v.x, y1: v.y, H: 60, axis: [a[0] / n, 0, a[2] / n], th: 2 * PI, Rt: restRot(up, (rand() - 0.5) * 0.4, C.dieSize(d)), B: 1.5, lastB: 0, fr0: v.frot || 0, fspin: 2 * PI };
}
function exitDie(d, delay, fall) {
  const v = view(d);
  v.anim = { type: 'exit', t: -delay, dur: fall ? 0.8 : 0.45, x0: v.x, y0: v.y, x1: fall ? v.x - 40 : v.x + 380 + rand() * 100, y1: fall ? SH + 160 : -120, R0: v.R, axis: [rand() - 0.5, rand() - 0.5, 1], th: 3 * PI, fr0: v.frot || 0 };
  const n = Math.hypot(...v.anim.axis); v.anim.axis = v.anim.axis.map(x => x / n);
}
function stepView(v, dt, targetX) {
  const a = v.anim;
  if (a) {
    a.t += dt / a.dur;
    const p = Math.max(0, Math.min(1, a.t));
    if (a.t < 0) { if (a.type === 'roll' && a.y0 > SH) { v.x = a.x0; v.y = a.y0; v.z = 0; } return true; }
    if (a.type === 'roll') {
      const e = 1 - Math.pow(1 - p, 3), e2 = 1 - Math.pow(1 - p, 2);
      v.x = lerp(a.x0, a.x1, e2); v.y = lerp(a.y0, a.y1, e2);
      v.z = a.H * Math.pow(1 - p, 1.6) * Math.abs(Math.sin(PI * p * a.B));
      const b = Math.floor(p * a.B); if (b > a.lastB) { a.lastB = b; sfx.clack(Math.pow(1 - p, 0.7)); }
      v.R = mul(a.Rt, rotAxis(a.axis[0], a.axis[1], a.axis[2], a.th * (1 - e)));
      v.frot = a.fr0 + a.fspin * (1 - e);
      if (p >= 1) { v.R = a.Rt; v.z = 0; v.frot = a.fr0; v.anim = null; }
    } else {
      const e = p * p;
      v.x = lerp(a.x0, a.x1, e); v.y = lerp(a.y0, a.y1, e); v.z = Math.sin(p * PI) * 60;
      v.R = mul(a.R0, rotAxis(a.axis[0], a.axis[1], a.axis[2], a.th * e)); v.alpha = 1 - p;
      v.frot = a.fr0 + 6 * e;
      if (p >= 1) { v.anim = null; v.off = true; v.alpha = 1; }
    }
    return true;
  }
  if (!v.off && targetX != null) v.x += (targetX - v.x) * Math.min(1, dt * 10);
  return false;
}
function updateDice(dt) {
  let busy = false;
  const list = playDice();
  list.forEach(d => {
    const v = view(d);
    if (stepView(v, dt, v.tx)) busy = true;
    const tl = v.sel ? 26 : v.pick ? 18 : v.hover && ui.phase === 'choose' ? 7 : 0;
    v.lift += (tl - v.lift) * Math.min(1, dt * 14);
    v.pop = Math.max(0, v.pop - dt * 3.2);
  });
  ghosts = ghosts.filter(gh => { if (stepView(gh.v, dt)) { busy = true; return true; } return false; });
  if (!busy && animWaiters.length) animWaiters.splice(0).forEach(r => r());
}
function dieScreen(v) { const z = v.z + v.lift + Math.sin(v.pop * PI) * 18; return { cx: v.x, cy: v.y - (DIE_H + z) * SIN_T, z }; }

// ---------------------------------------------------------------- stage drawing
let stageImg = null, stageTint = 'matinee';
// The stage: a plane of darker cream with one large faint disc in the encounter's colour.
function buildStage() {
  stageImg = document.createElement('canvas'); stageImg.width = cv.width; stageImg.height = cv.height;
  const c = stageImg.getContext('2d'); c.scale(K, K);
  c.fillStyle = P2; c.fillRect(0, 0, SW, SH);
  const col = (KIND_COL[stageTint] || KIND_COL.matinee)[0];
  c.globalAlpha = 0.07; c.fillStyle = col; c.beginPath(); c.arc(SW * 0.84, SH * 0.22, 128, 0, 7); c.fill();
  c.globalAlpha = 0.85; c.beginPath(); c.arc(SW * 0.84 + 96, SH * 0.22 - 44, 8, 0, 7); c.fill();
  c.globalAlpha = 0.5; c.strokeStyle = '#000'; c.lineWidth = 0.8;
  c.beginPath(); c.moveTo(0, SH * 0.82); c.lineTo(SW * 0.36, SH); c.stroke();
  c.beginPath(); c.moveTo(SW * 0.1, SH); c.lineTo(SW * 0.16, SH * 0.7); c.stroke();
  c.globalAlpha = 1;
}
const floats = [], parts = [];
// Floating counts: a coloured pill with its number (Applause yellow, Encore red, Éclat blue, bouquets rose).
const FLOAT_KIND = { a: [Y, '#000'], e: [R, P], x: [B, P], b: [RO, '#000'], i: [P, '#000'], k: ['#000', P], ko: [R, P] };
function floatText(x, y, text, kind = 'i', size = 22) {
  const n = floats.filter(f => Math.abs(f.x - x) < 40 && f.t < 0.45).length;
  floats.push({ x, y: y - n * 26, text, kind: FLOAT_KIND[kind] ? kind : 'i', size, t: 0 });
}
function burst(x, y, color, n = 14, spd = 220, petal = false) {
  for (let i = 0; i < n; i++) { const a = rand() * PI * 2, s = spd * (0.3 + rand()); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, t: 0, life: 0.6 + rand() * 0.6, color: Array.isArray(color) ? color[i % color.length] : color, r: 2 + rand() * 3, petal, rot: rand() * 7, spin: (rand() - 0.5) * 10 }); }
}
function drawTable(dt) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  if (stageImg) g.drawImage(stageImg, 0, 0);
  g.setTransform(K, 0, 0, K, 0, 0);
  const flat = settings.dice === 'flat';
  const list = playDice().map(d => [d, view(d)]).concat(ghosts.map(gh => [gh.d, gh.v]))
    .filter(([, v]) => (!v.off || v.anim) && !(v.anim && v.anim.t < 0)).sort((a, b) => a[1].y - b[1].y);
  const scoring = ui.phase === 'choose' && ui.preview ? ui.preview.scoring : null;
  const dimOf = (d, v) => scoring && !v.anim && !scoring.includes(d.id) && !v.sel && !v.pick ? 0.5 : 1;
  for (const [d, v] of list) {
    const { z, cx, cy } = dieScreen(v), s = 1 / (1 + z / 160);
    if (!flat) {
      g.globalAlpha = 0.22 * s * v.alpha;
      g.fillStyle = 'rgb(70,50,15)'; g.beginPath(); g.ellipse(v.x + 5, v.y + 4, DIE_H * 1.5 * (1 + z / 300), DIE_H * 0.62 * (1 + z / 300), 0, 0, 7); g.fill();
    }
    g.globalAlpha = v.alpha;
    if (v.sel || v.pick) {
      g.strokeStyle = v.pick ? B : R; g.lineWidth = 3;
      g.beginPath();
      if (flat) g.arc(cx, cy, DIE_H * FLAT_K * 1.28, 0, 7); else g.ellipse(v.x, v.y + 2, DIE_H * 1.45, DIE_H * 0.6, 0, 0, 7);
      g.stroke();
      if (v.pick) { g.fillStyle = B; g.font = `700 12px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(v.pick), cx + DIE_H * 1.5, cy - DIE_H * 1.3); }
    }
    if (!v.anim && ui.phase !== 'title' && d.extra) {
      g.font = `500 11px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = GY;
      g.fillText('extra d' + C.dieSize(d), v.x, v.y + DIE_H * 1.2);
    }
    g.globalAlpha = 1;
  }
  for (const [d, v] of list) {
    const { cx, cy } = dieScreen(v);
    const hs = DIE_H * (1 + v.pop * 0.18) * (1 + v.z / 900);
    drawDie(g, d, v, cx, cy, hs, v.alpha * (d.extra ? 0.92 : 1) * dimOf(d, v));
    g.setTransform(K, 0, 0, K, 0, 0);
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.petal ? 200 : 520) * dt; p.vx *= p.petal ? 0.985 : 1; p.rot += p.spin * dt;
    if (p.t > p.life) { parts.splice(i, 1); continue; }
    g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.color;
    if (p.petal) { g.beginPath(); g.arc(p.x, p.y, p.r * 1.3, 0, 7); g.fill(); }
    else { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.beginPath(); g.moveTo(0, -p.r); g.lineTo(p.r, p.r); g.lineTo(-p.r, p.r); g.closePath(); g.fill(); g.restore(); }
  }
  g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i]; f.t += dt;
    if (f.t > 1.1) { floats.splice(i, 1); continue; }
    const p = f.t / 1.1, s2 = p < 0.15 ? 0.5 + p / 0.15 * 0.7 : 1.2 - Math.min(0.2, (p - 0.15) * 2);
    g.globalAlpha = p > 0.75 ? (1 - p) / 0.25 : 1;
    const fs = Math.round(f.size * s2), [bg, ink] = FLOAT_KIND[f.kind];
    g.font = `700 ${fs}px ${FONT}`;
    const w = g.measureText(f.text).width + fs * 0.9, h = fs * 1.3, x = f.x, y = f.y - p * 40;
    g.fillStyle = bg; g.beginPath(); rr(g, x - w / 2, y - h / 2, w, h, h / 2); g.fill();
    if (f.kind === 'i') { g.strokeStyle = '#000'; g.lineWidth = 1.5; g.stroke(); }
    g.fillStyle = ink; g.fillText(f.text, x, y + fs * 0.04);
  }
  g.globalAlpha = 1;
}
