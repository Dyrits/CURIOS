
// ---------------------------------------------------------------- requests: text, stamps, dots
const shortNeed = q => {
  let t = C.needText(q.need).replace(/^include /, '');
  t = t.replace(/^score at least (\d+) dice$/, '$1 dice score').replace(/^an? /, '').replace(/ and an? /g, ' + ').replace(/ and /g, ' + ').replace(/ or more/g, '+');
  return cap(t);
};
function stampOf(q) {
  if (q.result === 'ok') return q.via === 'claque' ? 'claque' : q.via === 'mastery' || q.via === 'star' ? 'mastery' : 'fulfilled';
  if (q.result === 'saved') return 'warded';
  if (q.result === 'ko') return 'failed';
  if (q.result === 'unplayed') return 'unplayed';
  return null;
}
const wardOf = q => q.type === 'heckle' ? 'parasol' : 'net';
function stampText(q, st = stampOf(q)) {
  return { fulfilled: 'Fulfilled by the roll', mastery: 'Fulfilled by Mastery', claque: 'Answered by the Claque', warded: `Failed, warded by a ${wardOf(q) === 'net' ? 'Safety net' : 'Parasol'}`, failed: 'Failed', unplayed: 'Unplayed' }[st] || '';
}
function masteryHTML(q, withNote = true) {
  const T = S ? S.tuning : C.defaultTuning();
  const parts = q.mastery.map(m => { const met = S && C.starsOf(S, m.type) >= m.stars; return `<span class="${met ? '' : 'unmet'} nowrap">${C.FIG_NAMES[m.type]} ${starsI(m.stars, 12)}</span>`; });
  let note = '';
  if (withNote && S) { const un = q.mastery.find(m => C.starsOf(S, m.type) < m.stars); if (un) note = `<span class="dim sm">${C.FIG_NAMES[un.type]}: ${S.levels[un.type].count} of ${T.stars[un.stars - 1]} scorings</span>`; }
  return `<span>Mastery:</span> ${parts.join('<span>+</span>')} ${note}`;
}
const bonusLine = q => { const n = S ? S.tuning.reqBouquets : 2, b = C.bonusText(q.bonus); return `${n} bouquets${b ? ' and ' + b : ''}`; };
function reqTip(q, i) {
  const cov = S && C.masteryCovers(S, q), st = stampOf(q);
  return `<b class="h">${TYPE_NAMES[q.type]}, turn ${i + 1}</b>The line-up should ${esc(C.needText(q.need))}.<div class="sub">${C.DEPTHS[q.depth - 1]} depth.</div><div>${masteryHTML(q, false)}</div>${cov && !q.result ? '<div><b>Covered by Mastery</b>: it counts as fulfilled whatever the roll.</div>' : ''}<div>Fulfilled: ${rich(bonusLine(q))}, for the rest of the encounter.</div><div>Failed: ${esc(C.penaltyText(q))}.</div>${st ? `<div class="sub">${stampText(q, st)}.</div>` : ''}${q.type === 'scandal' ? '<div class="sub">Scandal effects are placeholders.</div>' : ''}`;
}
// One request dot on a performance line, with its stamp (after mock-up C).
function reqDot(q, x, y, r, { current = false, stake = false, stamp = null, dim = false, covered = false, tip = '' } = {}) {
  let s = `<g ${tip ? tipA(tip) : ''}>`;
  s += circle(x, y, r * 1.55, current ? P : 'transparent', current ? 'stroke="#000" stroke-width="1.6"' : '');
  if (stake) s += circle(x, y, r * 1.55, 'none', `stroke="${R}" stroke-width="1.6" stroke-dasharray="4 3"`);
  if (covered && !stamp) s += circle(x, y, r * 1.4, 'none', 'stroke="#000" stroke-width="1.3" stroke-dasharray="3 3"');
  s += G(q.type, x, y, r * 2.1, stamp === 'unplayed' || dim ? 'opacity=".35"' : stamp ? 'opacity=".9"' : '');
  if (stamp === 'fulfilled' || stamp === 'claque') s += circle(x, y, r * 1.4, 'none', 'stroke="#000" stroke-width="2"');
  if (stamp === 'claque') s += circle(x + r * 1.05, y + r * 1.0, r * 0.7, P) + G('claque', x + r * 1.05, y + r * 1.0, r * 1.2);
  if (stamp === 'mastery') { s += circle(x, y, r * 1.4, 'none', 'stroke="#000" stroke-width="1.6" stroke-dasharray="4 3"'); s += G('star', x + r * 1.05, y - r * 1.05, r * 1.05); }
  if (stamp === 'warded' || stamp === 'failed') s += `<path d="M${x - r * 1.2} ${y - r * 1.2}L${x + r * 1.2} ${y + r * 1.2}M${x + r * 1.2} ${y - r * 1.2}L${x - r * 1.2} ${y + r * 1.2}" stroke="#000" stroke-width="${stamp === 'failed' ? 2.8 : 1.3}"/>`;
  if (stamp === 'warded') s += circle(x + r * 1.05, y + r * 1.0, r * 0.72, P) + G(wardOf(q), x + r * 1.05, y + r * 1.0, r * 1.25);
  if (stamp === 'unplayed') s += circle(x, y, r * 1.4, 'none', `stroke="${GY}" stroke-width="1.4" stroke-dasharray="2 3"`);
  return s + '</g>';
}
const stampKey = () => {
  const it = (g, t) => `<div class="nowrap" style="display:flex;align-items:center;justify-content:flex-end;gap:4px">${t}${I(g, 13)}</div>`;
  return `<div class="sm dim">${it('fulfilled', 'fulfilled')}${it('bymastery', 'by Mastery')}${it('warded', 'warded')}${it('failed', 'failed')}</div>`;
};

// ---------------------------------------------------------------- head: the run line
const hist = () => S ? (S._pageHist || (S._pageHist = {})) : {};
const runPts = (x0, x1, y) => Array.from({ length: 18 }, (_, i) => { const c = Math.floor(i / 6), k = i % 6; return [+(x0 + (c * 7 + k) / 19 * (x1 - x0)).toFixed(1), y]; });
const RUN_X0 = 60, RUN_X1 = 560, RUN_Y = 28;
function runTip(r) {
  const h = hist()[r], cur = S && S.round === r, E = S && S.enc;
  const rule = S && S.jury[r] && C.RULE[S.jury[r]];
  if (cur) return `<b class="h">Round ${r} of 18</b>${E ? esc(E.name) : S.phase === 'shop' ? 'The shop' : 'Choose a performance'}${rule ? `<div>${r === 18 ? 'The Academy' : 'Jury'}: ${esc(rule.name)}. ${esc(rule.desc)}</div>` : ''}`;
  if (h && h.k === 'cleared') return `<b class="h">Round ${r}</b>Cleared a ${esc(h.name)}${h.ov ? ' with an Ovation' : ''}.`;
  if (h && h.k === 'skip') return `<b class="h">Round ${r}</b>Skipped for a Favour: ${esc(h.favour)}.`;
  if (r === 18) return `<b class="h">Round 18: the Academy</b>The final Jury. Huge goal, half the rerolls.`;
  if (r % 6 === 0) return `<b class="h">Round ${r}: Jury</b>${rule ? `${esc(rule.name)}: ${esc(rule.desc)}` : 'Its rule is drawn at the start of its cycle.'}${S && r < S.round ? '<div class="sub">Cleared.</div>' : ''}`;
  return `<b class="h">Round ${r}</b>${S && r < S.round ? 'Played.' : 'To come.'}`;
}
function renderHead() {
  const el = $('#head');
  const cur = S && ui.phase !== 'title' ? S.round : 0, pts = runPts(RUN_X0, RUN_X1, RUN_Y), dr = 3.4;
  let s = line(pts[0][0], RUN_Y, pts[17][0], RUN_Y, 1.3);
  if (cur > 1) s += line(pts[0][0], RUN_Y, pts[cur - 1][0], RUN_Y, 2.9);
  const ov = S ? S.stats.ovationRounds || [] : [];
  for (let r = 1; r <= 18; r++) {
    const [x, y] = pts[r - 1], past = r < cur, h = hist()[r], t = tipA(runTip(r));
    let d = '';
    if (r === cur) d = circle(x, y, dr * 2.9, 'none', `stroke="${R}" stroke-width="1.2"`) + circle(x, y, dr * 1.75, R);
    else if (r === 18) d = circle(x, y, dr * 3.1, P, 'stroke="#000" stroke-width="2.6"') + circle(x, y, dr * 1.9, Y) + circle(x, y, dr * 0.8, '#000');
    else if (r % 6 === 0) d = circle(x, y, dr * 2.2, past ? '#000' : P, 'stroke="#000" stroke-width="2.4"') + (past ? '' : circle(x, y, dr * 0.8, '#000'));
    else if (h && h.k === 'skip') d = circle(x, y, dr, P, 'stroke="#000" stroke-width="1.5"') + line(x - dr * 1.8, y + dr * 1.8, x + dr * 1.8, y - dr * 1.8, 1.3);
    else if (past) d = circle(x, y, dr, '#000') + (ov.includes(r) ? circle(x, y, dr * 1.9, 'none', 'stroke="#000" stroke-width="1"') : '');
    else d = circle(x, y, dr, P, 'stroke="#000" stroke-width="1.5"');
    s += `<g ${t}>${d}${circle(x, y, 10, 'transparent')}</g>`;
  }
  let txt = '', sub = '';
  if (S && cur) {
    const E = S.enc, spec = E || (S.offers && S.offers.encounters.length === 1 ? S.offers.encounters[0] : null);
    const where = E ? E.name : S.phase === 'shop' || ui.phase === 'shop' ? 'the shop' : 'choose a performance';
    txt = `Round <b class="num">${cur}</b> of 18, ${esc(where)}`;
    const rule = spec && spec.rule ? C.RULE[spec.rule] : null;
    const cyc = Math.ceil(cur / 6) * 6, jr = S.jury[cyc] && C.RULE[S.jury[cyc]];
    sub = rule ? `<b>${esc(rule.name)}</b>: ${esc(low(rule.desc))}` : jr ? `${cyc === 18 ? 'The Academy' : 'Jury'} of round ${cyc}: ${esc(jr.name)}, ${esc(low(jr.desc))}` : '';
  }
  el.innerHTML = svgBox(1280, 60, s) + H(592, 16, 470, `<div class="md nowrap">${txt}</div><div class="sm dim nowrap" style="overflow:hidden;text-overflow:ellipsis">${sub}</div>`)
    + (S && cur ? H(1040, 10, 130, `<div class="cond num nowrap" style="font-size:28px;line-height:1;display:flex;justify-content:flex-end;align-items:center;gap:4px">${I('bouquet', 26)}<span>${S.bouquets}</span></div>`, 'pe', tipA(`<b class="h">${S.bouquets} bouquets</b>Spent in the shop. Requests pay ${S.tuning.reqBouquets} each when fulfilled.`)) : '');
}

// ---------------------------------------------------------------- the performance line
const PERF_LY = 108, PERF_X0 = 60, PERF_X1 = 1196;
function renderPerf() {
  const box = $('#perf'), E = S && S.enc;
  if (!E) { box.innerHTML = ''; return; }
  const n = E.requests.length, LY = PERF_LY, X0 = PERF_X0, X1 = PERF_X1, xs = i => X0 + (i + 0.5) * (X1 - X0) / n;
  const bow = !!ui.bowing, ti = E.turn - 1, tq = E.requests[ti];
  const curI = !bow && tq && (!tq.result || ui.phase === 'scoring') ? ti : -1;
  const hideCur = ui.phase === 'scoring' && !ui.reqShown;
  const rp = runPts(RUN_X0, RUN_X1, RUN_Y)[S.round - 1];
  let s = line(rp[0] - 10, RUN_Y + 12, X0, LY - 20, 0.8) + line(rp[0] + 10, RUN_Y + 12, X1, LY - 20, 0.8) + line(X0, LY, X1, LY, 3);
  let h = '';
  E.requests.forEach((q, i) => {
    const x = xs(i), isCur = i === curI, noTurn = i >= E.maxTurns;
    const stamp = isCur && hideCur ? null : stampOf(q);
    const stake = bow && i >= E.turn && !q.result && !noTurn;
    const covered = !q.result && C.masteryCovers(S, q);
    s += circle(x, LY, isCur ? 31 : 21, P);
    s += reqDot(q, x, LY, isCur ? 20 : 13, { current: isCur, stake, stamp, dim: noTurn, covered, tip: reqTip(q, i) });
    if (!isCur) {
      const under = stamp ? stampText(q, stamp) : noTurn ? 'No turn for it' : stake ? 'At stake if you stay' : covered ? 'Mastery covers it' : i === ti && !bow ? 'This turn' : 'To come';
      h += `<div class="plab" style="left:${(x - 95).toFixed(0)}px;top:${LY + 24}px" ${tipA(reqTip(q, i))}><b>${esc(shortNeed(q))}</b><span class="dim">${under}</span></div>`;
    }
  });
  const clean = E.clean !== false;
  s += `<g ${tipA(clean ? '<b class="h">Clean so far</b>Every played request fulfilled or warded. An Ovation needs all six played: Curtain call if the goal comes early.' : '<b class="h">No longer clean</b>A request failed without a ward: no Ovation this encounter.')}>${G(clean ? 'clean' : 'unclean', X1 + 34, LY, 26)}${circle(X1 + 34, LY, 15, 'transparent')}</g>`;
  if (curI >= 0) {
    const q = tq, x = xs(curI), cx = Math.max(420, Math.min(860, x));
    s += `<path d="M${x - 14} ${LY + 34}L${x} ${LY + 50}L${x + 14} ${LY + 34}" fill="none" stroke="#000" stroke-width="1.2"/>`;
    const cov = C.masteryCovers(S, q), claque = E.ts && E.ts.claque;
    const ward = q.type === 'heckle' && S.parasols > 0 ? ' Your Parasol would ward it.' : q.type === 'snub' && S.nets > 0 ? ' Your Safety net would catch it.' : '';
    const st = hideCur ? null : stampOf(q);
    h += `<div class="abs ac" style="left:${cx - 400}px;top:${LY + 52}px;width:800px">
      <div class="rq-head">${I(q.type, 15)}<span>${TYPE_NAMES[q.type]}, turn ${curI + 1} of ${E.maxTurns}</span><span class="dim">${C.DEPTHS[q.depth - 1]}</span>${st ? `<b style="margin-left:6px">${stampText(q, st)}</b>` : ''}</div>
      <div class="rq-text">The line-up should ${esc(C.needText(q.need))}.</div>
      <div class="rq-mast">${masteryHTML(q)}${claque ? '<span class="cov">The Claque will answer it.</span>' : cov ? '<span class="cov">Covered: fulfilled whatever the roll.</span>' : ''}</div>
      <div class="rq-stakes">Fulfilled: ${rich(bonusLine(q))}. Failed: ${esc(C.penaltyText(q))}.${ward}</div></div>`;
  }
  if (bow) {
    const left = E.maxTurns - E.turn;
    h += `<div class="abs ac" style="left:240px;top:${LY + 60}px;width:800px"><div class="rq-head">${tq ? I(tq.type, 15) : ''}<span>${tq ? `${TYPE_NAMES[tq.type]} ${tq.result === 'ok' ? 'fulfilled' : tq.result === 'saved' ? 'warded' : 'failed'}` : 'No request this turn'}</span></div>
      <div class="rq-text" style="font-size:22px">Turn ${E.turn} scored <span class="num">${fmt(E.last ? E.last.total : 0)}</span>. The goal is reached with ${left} turn${left > 1 ? 's' : ''} left.</div><div class="sm dim">Bow or Curtain call: choose once; the choice cannot be undone.</div></div>`;
  }
  box.innerHTML = svgBox(1280, 272, s) + h;
}

// ---------------------------------------------------------------- score column
function renderSide() {
  const E = S && S.enc, box = $('#scoreCol');
  if (!E) { box.innerHTML = ''; return; }
  const shown = ui.shownScore ?? E.score, frac = Math.max(0, Math.min(1.04, shown / Math.max(1, E.goal)));
  const VX = 190, VT = 24, VB = 286, reached = shown >= E.goal;
  let s = line(VX, VT, VX, VB, 1.2) + (frac > 0 ? line(VX, VB, VX, VB - (VB - VT) * frac, 9, R) : '') + circle(VX, VT, 7, reached ? R : P, 'stroke="#000" stroke-width="2"');
  const str = fmt(shown), fs = str.length > 9 ? 30 : str.length > 7 ? 40 : str.length > 5 ? 50 : 58;
  box.innerHTML = svgBox(220, 296, s) + H(0, 10, 172, `<div class="md ar nowrap">Goal <b class="num">${fmt(E.goal)}</b></div>`)
    + H(0, 56, 172, `<div class="ar"><span id="encScore" class="cond num" style="font-size:${fs}px">${str}</span><div class="md">${reached ? `<span style="color:${R}">goal reached</span>` : 'score'}</div>
      <div class="sm" style="margin-top:6px">Turn <b>${Math.min(E.turn, E.maxTurns)}</b> of ${E.maxTurns}</div><div class="sm">Bounty ${bq(E.bounty, 13)}</div>${E.curtain ? `<div class="sm" style="color:${R};font-weight:700">Curtain call</div>` : ''}</div>`)
    + H(0, 212, 172, stampKey());
}

// ---------------------------------------------------------------- right column: rerolls, wards, Tricks, Sleeves
function renderRerolls(sel) {
  const E = S && S.enc, box = $('#rrArea');
  if (!E) { box.innerHTML = ''; setText('rerollSub', ' '); return; }
  ui.rrMax = Math.max(ui.rrMax || 0, E.rerolls);
  const max = ui.rrMax;
  let s = line(20, 14, 20, 282, 1.2);
  if (max <= 8) for (let i = 0; i < max; i++) s += circle(40 + i * 17, 22, 6, i < E.rerolls ? R : P, 'stroke="#000" stroke-width="1.3"');
  else s += `<text x="34" y="29" font-family='${FONT}' font-weight="700" font-size="20">${E.rerolls}</text>`;
  box.innerHTML = svgBox(250, 296, `<g ${tipA(`<b class="h">Rerolls: ${E.rerolls} left</b>Shared by every turn of this encounter. Select dice on the stage, then reroll them.`)}>${s}${circle(96, 22, 60, 'transparent')}</g>`);
  setText('rerollSub', `${E.rerolls} of ${max} left${sel ? `, ${sel} selected` : ''}`);
}
function renderWards() {
  const box = $('#wardArea');
  if (!S || !S.enc) { box.innerHTML = ''; return; }
  const item = (g, x, n, name, desc) => `<g ${tipA(`<b class="h">${name} ×${n}</b>${esc(desc)}`)}${n ? '' : ' opacity=".35"'}>${G(g, x, 76, 26)}${circle(x + 8, 76, 18, 'transparent')}<text x="${x + 18}" y="83" font-family='${FONT}' font-weight="700" font-size="14">${n}</text></g>`;
  box.innerHTML = svgBox(250, 296, item('parasol', 44, S.parasols, 'Parasol', 'Wards one failed Heckle: the die does not decay. Spent automatically, kept until used.')
    + item('net', 114, S.nets, 'Safety net', 'Wards one failed Snub: the line-up keeps its score. Spent automatically, kept until used.'));
}
function renderTricks() {
  const box = $('#trickArea'); box.innerHTML = '';
  if (!S || !S.enc) return;
  for (let i = 0; i < 2; i++) {
    const t = S.tricks[i], y = 124 + i * 50;
    if (!t) { box.insertAdjacentHTML('beforeend', H(14, y - 18, 220, svgBox(40, 36, `<path d="M6 2L34 18L6 34Z" fill="none" stroke="${GY}" stroke-width="1.2" stroke-dasharray="3 3"/>`) + `<div class="sm dim" style="margin-left:44px;padding-top:9px">Empty Trick slot</div>`)); continue; }
    const def = C.TRICKS[t.id], cost = C.trickCost(S, i), armed = ui.armed && ui.armed.kind === 'trick' && ui.armed.slot === i;
    const el = document.createElement('div');
    el.className = 'card trick' + (armed ? ' armed' : '');
    el.style.cssText = `left:14px;top:${y - 20}px;width:230px;height:42px`;
    el.innerHTML = svgBox(44, 40, `<circle class="hl" cx="17" cy="20" r="19" fill="${Y}"/><path d="M6 4L36 20L6 36Z" fill="${i ? R : B}"/>`) + `<div style="margin-left:46px"><div class="cn">${esc(def.name)} ${I(t.id, 15)}</div><div class="cs">Strain ${strainDots(t.strain)} · ${cost === 0 ? 'next use free' : `next use ${cost} bouquets`}</div></div>`;
    el.onclick = () => armTrick(i);
    hoverTip(el, () => `<b class="h">${esc(def.name)}</b><div class="sub">Trick. Strain ${t.strain}: this use costs ${cost ? cost + ' bouquets' : 'nothing'}, then Strain rises by 1. Each new encounter lowers Strain by 1.</div>${esc(def.desc)}`);
    box.appendChild(el);
  }
}
function renderSleeves() {
  const box = $('#sleeveArea'); box.innerHTML = '';
  if (!S || !S.enc) return;
  ['Left', 'Right'].forEach((side, i) => {
    const id = S.sleeves[i], y = 226 + i * 42;
    if (!id) { box.insertAdjacentHTML('beforeend', H(14, y - 18, 220, svgBox(40, 36, `<path d="M6 1A17 17 0 0 1 6 35Z" fill="none" stroke="${GY}" stroke-width="1.2" stroke-dasharray="3 3"/>`) + `<div class="sm dim" style="margin-left:44px;padding-top:9px">${side} Sleeve, empty</div>`)); return; }
    const A = C.ALTERATIONS[id], armed = ui.armed && ui.armed.kind === 'alt' && ui.armed.sleeve === i;
    const el = document.createElement('div');
    el.className = 'card alt' + (armed ? ' armed' : '');
    el.style.cssText = `left:14px;top:${y - 19}px;width:230px;height:38px`;
    el.innerHTML = svgBox(44, 38, `<circle class="hl" cx="20" cy="19" r="18" fill="${Y}"/><path d="M6 2A17 17 0 0 1 6 36Z" fill="${P}" stroke="#000" stroke-width="1.3"/>${G(id, 26, 19, 22)}`) + `<div style="margin-left:46px"><div class="cn">${esc(A.name)}</div><div class="cs">${side} Sleeve${id === 'claque' ? ', click to use' : ''}</div></div>`;
    el.onclick = () => armAlt(i);
    hoverTip(el, () => `<b class="h">${esc(A.name)}</b><div class="sub">Alteration in the ${side.toLowerCase()} Sleeve. Single use, during a turn${id === 'claque' ? '' : ', on the showing face of chosen dice'}.</div>${rich(A.desc)}${A.trait ? `<div class="sub">${C.FACE_TRAITS[A.trait].name}: ${esc(C.FACE_TRAITS[A.trait].desc)}</div>` : ''}`);
    box.appendChild(el);
  });
}

// ---------------------------------------------------------------- Charms, in slot order
const CHARM_X = i => 70 + i * 86, CHARM_Y = 60;
function charmTip(J, i) {
  const def = C.CHARM[J.id];
  return `<b class="h">${esc(def.name)}</b><div class="sub">${RAR[def.r]} Charm, ${def.price} bouquets${J.copies > 1 ? `, stack of ${J.copies}` : ''}</div>${rich(def.desc)}${def.state ? `<div class="sub">Now: ${esc(def.state(J, S))}</div>` : ''}${i != null ? `<div class="sub">Slot ${i + 1} of 6 in trigger order. Drag to reorder.</div>` : ''}`;
}
function renderCharms() {
  const box = $('#charmArea');
  const list = S && S.enc ? S.charms : [];
  let s = '';
  if (S && S.enc) {
    s = line(40, CHARM_Y, 525, CHARM_Y, 1.4);
    for (let i = list.length; i < 6; i++) s += circle(CHARM_X(i), CHARM_Y, 9, P, 'stroke="#000" stroke-dasharray="3 3"');
  }
  box.innerHTML = svgBox(545, 148, s) + (S && S.enc ? `<div class="abs sm dim" style="left:40px;top:12px">Charms, in slot order</div>` : '') + (S && S.enc && !list.length ? '<div class="hintC">Charms you gain appear here, triggering left to right.</div>' : '');
  for (let i = 0; i < list.length; i++) {
    const J = list[i], def = C.CHARM[J.id], el = document.createElement('div');
    el.className = 'card'; el.dataset.slot = i;
    el.style.left = (CHARM_X(i) - 43) + 'px';
    el.innerHTML = `<svg width="50" height="50" viewBox="0 0 24 24" style="transition:transform .12s"><circle cx="12" cy="12" r="11.6" fill="${P}"/>${charmFrag(J.id, def.r)}</svg><div class="cn">${esc(def.name)}</div>${def.state ? `<div class="cs">${esc(def.state(J, S))}</div>` : ''}${J.copies > 1 ? `<div class="badge">×${J.copies}</div>` : ''}`;
    el.draggable = true;
    el.addEventListener('dragstart', e => { if (ui.phase === 'scoring') { e.preventDefault(); return; } e.dataTransfer.setData('text/plain', String(i)); el.classList.add('dragging'); hideTip(); });
    el.addEventListener('dragend', () => el.classList.remove('dragging'));
    el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('dropto'); });
    el.addEventListener('dragleave', () => el.classList.remove('dropto'));
    el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('dropto'); const from = +e.dataTransfer.getData('text/plain'); if (from !== i) { C.moveCharm(S, from, i); C.log(S, `Charm order changed: ${S.charms.map(x => C.CHARM[x.id].name).join(', ')}.`); renderAll(); refreshPreview(); } });
    hoverTip(el, () => charmTip(J, i));
    box.appendChild(el);
  }
}

// ---------------------------------------------------------------- controls and hint
function renderControls() {
  const E = S && S.enc, choose = ui.phase === 'choose';
  const sel = playDice().filter(d => view(d).sel).length;
  const rb = $('#rerollBtn');
  rb.disabled = !(choose && !ui.armed && E && E.rerolls > 0 && sel > 0);
  rb.style.display = E ? '' : 'none';
  renderRerolls(sel);
  const cb = $('#commitBtn');
  cb.disabled = !(choose && !ui.armed);
  cb.style.display = E ? '' : 'none';
  $('#cascade').style.display = E ? '' : 'none';
  cb.classList.toggle('counting', !!(ui.totalShown || ui.phase === 'scoring'));
  setText('commitSub', ui.totalShown ? 'this turn' : 'Commit');
  renderHint();
}
function renderHint() {
  const h = $('#hint');
  const A = ui.armed;
  if (A) {
    let msg = '', btns = '';
    if (A.kind === 'trick') {
      const id = S.tricks[A.slot].id;
      if (id === 'nudge') { msg = A.picks.length ? 'Nudge: move the showing value' : 'Nudge: click a die.'; if (A.picks.length) btns = `<button class="mini go" data-dir="-1">${I('lower', 11)} Lower</button><button class="mini go" data-dir="1">${I('higher', 11)} Higher</button>`; }
      if (id === 'echo') msg = A.picks.length ? 'Echo: now click the target die.' : 'Echo: click the source die.';
      if (id === 'exchange') msg = A.picks.length ? 'Exchange: click the second die.' : 'Exchange: click the first die.';
      if (id === 'whistle') { msg = 'Whistle: shift the values named by this turn’s request.'; btns = `<button class="mini go" data-dir="-1">${I('lower', 11)} One down</button><button class="mini go" data-dir="1">${I('higher', 11)} One up</button>`; }
    } else {
      const al = C.ALTERATIONS[S.sleeves[A.sleeve]];
      msg = `${al.name}: click ${al.min ? '2 dice (the first receives)' : 'up to ' + al.max + (al.max > 1 ? ' dice' : ' die')}. ${A.picks.length} chosen.`;
      if (A.picks.length >= (al.min || 1)) btns = `<button class="mini go" data-apply>Apply</button>`;
    }
    h.innerHTML = `<span>${esc(msg)}</span>${btns}<button class="mini" data-cancel>Cancel</button>`;
    h.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => finishTrick(+b.dataset.dir));
    const ap = h.querySelector('[data-apply]'); if (ap) ap.onclick = finishAlt;
    h.querySelector('[data-cancel]').onclick = disarm;
    return;
  }
  if (ui.phase === 'choose' && ui.preview) {
    h.innerHTML = ui.hintText || `<span class="dim">Click dice to select them for a reroll, a Trick or an Alteration; then Reroll or Commit.</span>`;
    renderPreview();
    return;
  }
  h.innerHTML = ui.hintText || '';
}
function renderAll() {
  renderHead(); renderPerf(); renderSide(); renderCharms(); renderWards(); renderTricks(); renderSleeves(); renderControls();
  if (window.CuriosNotebook) window.CuriosNotebook.refresh();
}

// ---------------------------------------------------------------- tooltip
const tip = $('#tip');
function toDesign(ev) { const r = wrap.getBoundingClientRect(); return { x: (ev.clientX - r.left) / SCALE, y: (ev.clientY - r.top) / SCALE }; }
function showTip(html, x, y) {
  tip.innerHTML = html; tip.style.display = 'block';
  const w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.max(6, Math.min(1280 - w - 6, x - w / 2)) + 'px';
  tip.style.top = (y + h + 16 > 720 ? y - h - 14 : y + 16) + 'px';
}
function hideTip() { tip.style.display = 'none'; }
function hoverTip(el, fn) {
  el.addEventListener('mouseenter', ev => { const p = toDesign(ev); showTip(fn(), p.x, p.y); });
  el.addEventListener('mousemove', ev => { const p = toDesign(ev); if (tip.style.display === 'block') showTip(tip.innerHTML, p.x, p.y); ev.stopPropagation(); });
  el.addEventListener('mouseleave', hideTip);
}
// Elements drawn as markup carry their tip in data-tip.
let tipEl = null;
app.addEventListener('mousemove', ev => {
  if (ev.target === cv) return;
  const el = ev.target.closest && ev.target.closest('[data-tip]');
  if (el) { const p = toDesign(ev); showTip(el.getAttribute('data-tip'), p.x, p.y); tipEl = el; }
  else if (tipEl) { hideTip(); tipEl = null; }
});
app.addEventListener('mouseleave', () => { hideTip(); tipEl = null; });
function dieTip(d) {
  const act = C.activeFaces(d), dorm = d.faces.filter(f => !f.on);
  const faceLine = f => `${C.val(f)}${f.tmpV != null ? ' (printed ' + f.v + ')' : ''}${f.traits.length ? ' ' + f.traits.map(t => C.FACE_TRAITS[t].name).join('+') : ''}`;
  const sf = C.showing(d);
  const size = C.dieSize(d) || 4;
  const flat = settings.dice === 'flat', [fc, fi] = FLATCOL[size] || FLATCOL[6], mat = SIZEMAT[size] || SIZEMAT[6];
  const tile = (f, on) => { const m = f.traits.find(t => TRAITMAT[t]); const bg = f.traits.includes('wild') && !m ? `linear-gradient(135deg,${Y},${R},${B},${GR})` : m ? `linear-gradient(135deg,${TRAITMAT[m][0]},${TRAITMAT[m][1]})` : flat ? fc : `linear-gradient(135deg,${mat[0]},${mat[1]})`;
    return `<span class="ft${on ? '' : ' dorm'}${f === sf && !d.hidden ? ' up' : ''}" style="background:${bg};color:${flat && !m ? fi : mat[3]}">${C.val(f)}${f.traits.length ? `<i>${f.traits.map(t => `<b style="background:${TRAITDOT[t]}"></b>`).join('')}</i>` : ''}</span>`; };
  const traitsSeen = [...new Set(d.faces.flatMap(f => f.traits))];
  const kind = { 4: 'bone tetrahedron', 6: 'ivory cube', 8: 'jade octahedron', 10: 'lapis trapezohedron', 12: 'gilt dodecahedron' }[size];
  const shape = { 4: 'yellow triangle', 6: 'red square', 8: 'blue diamond', 10: 'green kite', 12: 'black pentagon' }[size];
  return `<b class="h">${d.extra ? 'Extra plain d6' : 'Curio'}: d${size}, power ${C.power(d)}</b><div class="sub">${flat ? shape : kind}</div>` +
    `<div class="faces">${act.slice().sort((a, b) => C.val(a) - C.val(b)).map(f => tile(f, true)).join('')}${dorm.map(f => tile(f, false)).join('')}</div>` +
    `<div class="sub">Showing ${d.hidden ? 'a hidden face' : faceLine(sf)}.${dorm.length ? ' Faded faces are dormant until an upgrade.' : ''}</div>` +
    traitsSeen.map(t => `<div class="sub">${IF(`<circle cx="12" cy="12" r="7" fill="${TRAITDOT[t]}"/>`, 10)} ${C.FACE_TRAITS[t].name}: ${esc(C.FACE_TRAITS[t].desc)}</div>`).join('') +
    d.traits.map(t => `<div><b>${C.DIE_TRAITS[t].name}</b>: ${rich(C.DIE_TRAITS[t].desc)}</div>`).join('');
}

// ---------------------------------------------------------------- stage input
function stagePoint(ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * SW, y: (ev.clientY - r.top) / r.height * SH }; }
function dieAt(p) {
  let best = null, bd = 1e9;
  for (const d of playDice()) {
    const v = view(d); if (v.off) continue;
    const { cx, cy } = dieScreen(v), dd = Math.hypot(p.x - cx, p.y - cy);
    if (dd < DIE_H * 1.5 && dd < bd) { bd = dd; best = d; }
  }
  return best;
}
cv.addEventListener('pointermove', ev => {
  const d = dieAt(stagePoint(ev));
  playDice().forEach(x => { view(x).hover = x === d; });
  if (d && ui.phase !== 'scoring') { const p = toDesign(ev); showTip(dieTip(d), p.x, p.y); } else hideTip();
});
cv.addEventListener('pointerleave', hideTip);
cv.addEventListener('click', ev => {
  if (ui.phase !== 'choose' || ui.lock) return;
  const d = dieAt(stagePoint(ev));
  if (!d) return;
  if (ui.armed) return pickForArmed(d);
  const v = view(d); v.sel = !v.sel; v.selAt = performance.now(); v.sel ? sfx.select() : sfx.unselect();
  renderControls();
});
// Dice already selected, in the order they were clicked, become the Trick's or Alteration's targets.
function takeSelection() {
  const ids = playDice().filter(d => view(d).sel).sort((a, b) => view(a).selAt - view(b).selAt).map(d => d.id);
  playDice().forEach(d => { view(d).sel = false; });
  return ids;
}
