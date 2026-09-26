
// ---------------------------------------------------------------- small DOM helpers
function setText(id, t) { const el = document.getElementById(id); if (el) el.textContent = t; }
function bump(el) { if (typeof el === 'string') el = document.getElementById(el); if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); setTimeout(() => el.classList.remove('bump'), 90); }
function shakeApp() { if (reduced) return; app.classList.remove('shake'); void app.offsetWidth; app.classList.add('shake'); }

// ---------------------------------------------------------------- tricks and alterations
function disarm() { if (ui.armed) playDice().forEach(d => { view(d).pick = 0; }); ui.armed = null; renderTricks(); renderSleeves(); renderControls(); }
function armTrick(i) {
  if (ui.phase !== 'choose' || ui.lock) return;
  if (ui.armed && ui.armed.kind === 'trick' && ui.armed.slot === i) return disarm();
  disarm();
  const cost = C.trickCost(S, i);
  if (S.bouquets < cost) { flash(`This use costs ${cost} bouquets; you hold ${S.bouquets}.`); return; }
  const sel = takeSelection();
  ui.armed = { kind: 'trick', slot: i, picks: [] };
  renderTricks(); renderControls();
  const id = S.tricks[i].id;
  if (id === 'whistle') return;
  sel.slice(0, id === 'nudge' ? 1 : 2).forEach(x => { const d = dieById(x); if (d && ui.armed) pickForArmed(d); });
}
function armAlt(i) {
  if (ui.phase !== 'choose' || ui.lock) return;
  if (S.sleeves[i] === 'claque') {
    disarm();
    const err = C.useAlteration(S, i, []);
    if (err) { flash(err); return; }
    sfx.applause(0.8); floatText(SW / 2, 80, 'The Claque applauds on cue', 'a', 20);
    renderAll(); refreshPreview(); return;
  }
  if (ui.armed && ui.armed.kind === 'alt' && ui.armed.sleeve === i) return disarm();
  disarm();
  const sel = takeSelection();
  ui.armed = { kind: 'alt', sleeve: i, picks: [] };
  renderSleeves(); renderControls();
  sel.slice(0, C.ALTERATIONS[S.sleeves[i]].max).forEach(x => { const d = dieById(x); if (d) pickForArmed(d); });
}
function pickForArmed(d) {
  const A = ui.armed, v = view(d);
  if (A.picks.includes(d.id)) { A.picks = A.picks.filter(x => x !== d.id); v.pick = 0; renderControls(); return; }
  if (A.kind === 'trick') {
    const id = S.tricks[A.slot].id;
    if (id === 'whistle') return;
    if (id === 'nudge') { playDice().forEach(x => { view(x).pick = 0; }); A.picks = [d.id]; v.pick = 1; renderControls(); return; }
    A.picks.push(d.id); v.pick = A.picks.length; sfx.select();
    if (A.picks.length === 2) finishTrick(0);
    else renderControls();
    return;
  }
  const al = C.ALTERATIONS[S.sleeves[A.sleeve]];
  if (A.picks.length >= al.max) { flash(`${al.name} takes at most ${al.max}.`); return; }
  A.picks.push(d.id); v.pick = A.picks.length; sfx.select(); renderControls();
}
async function finishTrick(dir) {
  const A = ui.armed, id = S.tricks[A.slot].id;
  const args = id === 'nudge' ? { die: A.picks[0], dir } : id === 'echo' ? { src: A.picks[0], dst: A.picks[1] } : id === 'exchange' ? { a: A.picks[0], b: A.picks[1] } : { dir };
  const err = C.useTrick(S, A.slot, args);
  if (err) { flash(err); if (id !== 'nudge') { A.picks = []; playDice().forEach(d => { view(d).pick = 0; }); renderControls(); } return; }
  const touched = A.picks.slice();
  disarm();
  sfx.xmult(0);
  touched.forEach(i => { const d = playDice().find(x => x.id === i); if (d) { const v = view(d); v.slots[v.upSlot] = d.up; v.pop = 1; const p = dieScreen(v); burst(p.cx, p.cy, [V, B], 10, 160); } });
  renderAll(); refreshPreview();
  if (ui.stepHook) ui.stepHook('trick');
}
async function finishAlt() {
  const A = ui.armed, id = S.sleeves[A.sleeve], ids = A.picks.slice();
  const err = C.useAlteration(S, A.sleeve, ids);
  if (err) { flash(err); return; }
  disarm(); sfx.bell();
  ids.forEach(i => { const d = playDice().find(x => x.id === i); if (d) { const v = view(d); v.pop = 1; const p = dieScreen(v); burst(p.cx, p.cy, TRAITDOT[C.ALTERATIONS[id].trait] || Y, 16, 200); } });
  renderAll(); refreshPreview();
}
function flash(text) {
  ui.hintText = `<span class="warn">${esc(text)}</span>`;
  if (!ui.armed) { renderHint(); setTimeout(() => { ui.hintText = ''; renderHint(); }, 1800); }
  else { const h = $('#hint'); h.insertAdjacentHTML('afterbegin', `<span class="warn">${esc(text)}</span>`); setTimeout(() => { ui.hintText = ''; renderHint(); }, 1600); }
  sfx.nope();
}

// ---------------------------------------------------------------- turn flow
function refreshPreview() {
  ui.preview = S && S.enc && ui.phase === 'choose' ? C.evaluate(S, true) : null;
  renderControls();
}
function setTotal(t) {
  const el = $('#turnTotal'); el.textContent = t;
  const n = String(t).length; el.style.fontSize = n > 9 ? '17px' : n > 7 ? '21px' : n > 5 ? '27px' : n > 3 ? '33px' : '40px';
}
function clearCascade() {
  $('#figRows').innerHTML = ''; $('#figRows').classList.remove('small'); setText('comboName', ' '); setText('ensV', '–'); setText('eclV', '–'); setTotal('?'); $('#reqLine').innerHTML = ' ';
  $('#cascade').classList.remove('flare', 'preview');
  ui.totalShown = false; $('#commitBtn').classList.remove('counting'); setText('commitSub', 'Commit');
}
const starHTML = t => { if (!S || t === 'high') return ''; const n = C.starsOf(S, t); return ` <span data-tip="${esc(`<b class="h">Mastery</b>${C.FIG_NAMES[t]}: ${n} of 3 stars`)}">${starsI(n, 10, 3 - n)}</span>`; };
function reqVerdict(p) {
  const E = S.enc, req = E.requests[E.turn - 1];
  if (!req) return '<span class="dim">No request this turn</span>';
  const T = TYPE_NAMES[req.type], gl = I(req.type, 13);
  if (p.ok) return `${gl} <span class="ok">${p.via === 'claque' ? 'The Claque answers the ' + T : p.via === 'mastery' ? 'Mastery answers the ' + T : p.via === 'star' ? 'This scoring earns the star that answers the ' + T : 'This line-up fulfils the ' + T}.</span>`;
  if (p.absorbed) return `${gl} <span class="sv">Misses the ${T}; ${req.type === 'heckle' ? 'a Parasol' : 'a Safety net'} will take it.</span>`;
  return `${gl} <span class="ko">Misses the ${T}: ${esc(C.penaltyText(req))}.</span>`;
}
// The pending line-up shows in the programme before scoring: acts at base value, the rest counted on Commit.
function renderPreview() {
  const p = ui.preview;
  if (!p) return;
  $('#figRows').innerHTML = ''; $('#figRows').classList.remove('small');
  const cas = $('#cascade'); cas.classList.add('preview');
  setText('comboName', p.name);
  p.events.filter(e => e.t === 'fig').forEach(e => addRow(e));
  setText('ensV', '–'); setText('eclV', '–');
  setTotal('?');
  $('#reqLine').innerHTML = reqVerdict(p);
  cas.classList.remove('flare');
}
async function newTurn() {
  ui.phase = 'rolling'; ui.preview = null; clearCascade();
  const r = C.startTurn(S);
  renderAll();
  playDice().forEach((d, i) => { const v = view(d); v.sel = false; v.pick = 0; throwDie(d, i * 0.07, false); });
  await animDone();
  await afterRoll(r);
  ui.phase = 'choose'; renderAll(); refreshPreview();
}
async function afterRoll(r) {
  if (r.flipped.length) {
    const i = S.charms.findIndex(J => J.id === 'weighted'); if (i >= 0) charmPop(i, 'Turn!', 'i');
    await wait(250);
    r.flipped.forEach(id => { const d = playDice().find(x => x.id === id); if (d) flipDie(d); });
    await animDone();
  }
}
async function doReroll() {
  if (ui.phase !== 'choose' || ui.armed) return;
  const ids = playDice().filter(d => view(d).sel).map(d => d.id);
  const r = C.reroll(S, ids);
  if (!r) return;
  ui.phase = 'rolling'; renderAll();
  ids.forEach((id, i) => { const d = playDice().find(x => x.id === id); const v = view(d); v.sel = false; throwDie(d, i * 0.05, true); });
  await animDone();
  await afterRoll(r);
  ui.phase = 'choose'; renderAll(); refreshPreview();
  if (ui.stepHook) ui.stepHook('reroll');
}
function charmPop(slot, text, cls) {
  const el = document.querySelector(`#charmArea .card[data-slot="${slot}"]`); if (!el) return;
  el.classList.remove('trig'); void el.offsetWidth; el.classList.add('trig');
  const p = document.createElement('div'); p.className = 'pop ' + cls; p.textContent = text; el.appendChild(p);
  setTimeout(() => p.remove(), 800 / settings.speed);
}
function dieById(id) { return playDice().find(d => d.id === id); }
function atDie(id, text, kind, size) { const d = dieById(id); if (!d) return; const p = dieScreen(view(d)); floatText(p.cx, p.cy - 44, text, kind, size); }
function addRow(e) {
  const el = document.createElement('div'); el.className = 'frow'; el.dataset.fi = e.fi;
  el.innerHTML = `${I(figGlyph(e.type), 14)}<span class="fn">${esc(e.name)}</span><span class="nv pa num">${fmt(e.A)}</span><span class="x">×</span><span class="nv pe num">${fx(e.E)}</span>${starHTML(e.type)}${e.lvl > 1 ? ` <small class="dim">lv ${e.lvl}</small>` : ''}${e.streak ? ` <small style="color:${R}">streak ${e.streak}</small>` : ''}`;
  const rows = $('#figRows'); rows.appendChild(el);
  if (rows.children.length > 3) rows.classList.add('small');
  return el;
}
function setRow(fi, A, E, which) {
  const el = document.querySelector(`#figRows .frow[data-fi="${fi}"]`); if (!el) return;
  el.querySelector('.pa').textContent = fmt(A); el.querySelector('.pe').textContent = fx(E);
  bump(el.querySelector(which === 'a' ? '.pa' : '.pe'));
}
async function playCascade(res) {
  clearCascade();
  $('#commitBtn').classList.add('counting'); setText('commitSub', 'this turn'); setTotal('');
  setText('comboName', res.name);
  let pitch = 0;
  const where = (e, text, cls) => {
    if (e.die != null) atDie(e.die, text, cls);
    else if (e.charm != null) charmPop(e.charm, text, cls);
    else floatText(SW / 2, 64, (e.label ? e.label + ' ' : '') + text, cls, 20);
    if (e.charm != null && e.die != null) charmPop(e.charm, text, cls);
  };
  for (const e of res.events) {
    if (e.t === 'fig') {
      addRow(e);
      e.dice.forEach(id => { const d = dieById(id); if (d) view(d).pop = 0.7; });
      sfx.select(); await wait(300);
    } else if (e.t === 'A') {
      const d = e.die != null && dieById(e.die); if (d) view(d).pop = 1;
      setRow(e.fi, e.A, e.E, 'a'); where(e, '+' + fmt(e.amt), 'a'); sfx.chip(pitch++); await wait(210);
    } else if (e.t === 'E') {
      setRow(e.fi, e.A, e.E, 'e'); where(e, '+' + fx(e.amt) + ' Encore', 'e'); sfx.mult(pitch++); await wait(240);
    } else if (e.t === 'Ex') {
      setRow(e.fi, e.A, e.E, 'e'); where(e, '×' + fx(e.mul) + ' Encore', 'e'); sfx.xmult(pitch++); shakeApp(); await wait(380);
    } else if (e.t === 'bq') {
      const d = e.die != null && dieById(e.die); if (d) { const p = dieScreen(view(d)); burst(p.cx, p.cy, [R, Y, B], 12, 180, true); }
      where(e, '+' + e.amt + ' bouquet', 'b'); sfx.coin(); await wait(220);
    } else if (e.t === 'ward') {
      where(e, '+' + e.amt + ' ' + e.kind, 'i'); sfx.select(); await wait(220);
    } else if (e.t === 'again') {
      charmPop(e.charm, 'Again!', 'i'); const d = dieById(e.die); if (d) view(d).pop = 1; await wait(220);
    } else if (e.t === 'mute') {
      atDie(e.die, 'Muted', 'k', 18); sfx.nope(); await wait(260);
    } else if (e.t === 'lead') {
      const el = document.querySelector(`#figRows .frow[data-fi="${e.fi}"]`); if (el) el.classList.add('lead');
      await wait(100);
    } else if (e.t === 'ens') {
      setText('ensV', '×' + e.value); bump('ensV'); if (e.value > 1) { sfx.mult(pitch++); await wait(280); } else await wait(80);
      setText('eclV', '×1');
    } else if (e.t === 'ecl') {
      setText('eclV', '×' + fx(e.ecl)); bump('eclV'); where(e, (e.amt > 0 ? '+' : '') + fx(e.amt) + ' Éclat', 'x'); sfx.mult(pitch++); await wait(260);
    } else if (e.t === 'eclx') {
      setText('eclV', '×' + fx(e.ecl)); bump('eclV'); where(e, '×' + fx(e.mul) + ' Éclat', 'x'); sfx.xmult(pitch++); shakeApp(); await wait(400);
    } else if (e.t === 'req') {
      // The stamp lands on the current dot of the performance line.
      ui.reqShown = true; renderPerf();
      $('#reqLine').innerHTML = reqVerdict(e);
      e.ok ? (sfx.bell(), burst(SW / 2, 16, [R, Y, B, RO], 26, 260, true)) : sfx.nope();
      await wait(420);
    } else if (e.t === 'zero') {
      floatText(SW / 2, 110, e.why + '!', 'ko', 34); shakeApp(); await wait(800);
    } else if (e.t === 'total') {
      const steps = 14;
      for (let i = 1; i <= steps; i++) { setTotal(fmt(e.value * i / steps)); await wait(18); }
      setTotal(fmt(e.value)); ui.totalShown = true;
      sfx.score(); sfx.applause(Math.min(1.5, e.value / Math.max(1, S.enc.goal)));
      if (e.value >= S.enc.goal - S.enc.score + e.value && e.value > 0) shakeApp();
      await wait(420);
    }
  }
}
async function tally(from, to) {
  const steps = 20;
  for (let i = 1; i <= steps; i++) { ui.shownScore = Math.round(lerp(from, to, i / steps)); renderSide(); if (i % 4 === 0) sfx.chip(i / 3); await wait(22); }
  ui.shownScore = null; renderSide();
}
async function doCommit() {
  if (ui.phase !== 'choose' || ui.armed) return;
  ui.phase = 'scoring'; ui.reqShown = false; hideTip();
  playDice().forEach(d => { const v = view(d); v.sel = false; if (d.hidden) v.pop = 1; });
  renderControls();
  const before = S.enc.score;
  const res = C.commit(S);
  await wait(res.events.length ? 120 : 0);
  await playCascade(res);
  ui.reqShown = true;
  await tally(before, S.enc.score);
  (res.shattered || []).forEach(id => { const d = dieById(id); if (d) { const p = dieScreen(view(d)); burst(p.cx, p.cy, ['#A9C9E8', '#fff'], 26, 300); floatText(p.cx, p.cy - 50, 'Shattered!', 'x', 20); sfx.shatter(); } });
  if (res.notes.length) { ui.hintText = res.notes.map(esc).join(' '); }
  renderAll();
  await processPending();
  const out = C.endTurn(S);
  ui.hintText = '';
  renderAll();
  if (ui.stepHook) ui.stepHook('commit', out);
  return afterTurn(out);
}
async function afterTurn(out) {
  if (out === 'next') {
    playDice().forEach((d, i) => { if (!view(d).off) exitDie(d, i * 0.04); });
    sfx.whoosh(); await animDone(); views.forEach((v, id) => { if (!C.inPlay(S).some(d => d.id === id)) views.delete(id); });
    if (ui.pauseBeforeTurn) { ui.phase = 'await'; ui.hintText = 'Walkthrough: press the next step.'; renderAll(); return; }
    return newTurn();
  }
  if (out === 'bowOffer') return bowOffer();
  if (out === 'won') return cashOut();
  if (out === 'defeat') return gameOver();
}
async function processPending() {
  while (S.pending.length) {
    const p = S.pending[0];
    if (p.type === 'heckle') await heckleChoice();
    else if (p.type === 'momentum') await momentumChoice(p);
    else if (p.type === 'level') await levelChoice(p.options, false);
    else if (p.type === 'replaceCharm') await replaceCharmChoice(p.id);
    else if (p.type === 'ovation') await ovationChoice();
    else if (p.type === 'upgradeDie') await upgradeChoice(p);
    else if (p.type === 'altChoice') await altChoice(p);
    else if (p.type === 'placeDie') await placeDieChoice(p);
    else S.pending.shift();
    renderAll();
  }
}

// ---------------------------------------------------------------- overlays
// Two forms, no boxes: a band across the stage for choices during play, the full page for bills, shop and results.
const overlay = $('#overlay');
function showOverlay(html, mode = 'band') { overlay.className = mode; overlay.innerHTML = `<div class="sheet">${html}</div>`; overlay.classList.add('on'); overlay.scrollTop = 0; hideTip(); closeMenu(); return overlay; }
function hideOverlay() { overlay.classList.remove('on'); overlay.innerHTML = ''; }
function dieLabel(d) { return `d${C.dieSize(d)} showing ${C.val(C.showing(d))}`; }
const dieGlyph = (d, s = 40) => IF(dieFrag(C.dieSize(d) || 4, d.hidden ? '?' : C.val(C.showing(d))), s);
const choiceBtn = (attrs, glyph, name, desc = '', dis = false) => `<button class="choice" ${attrs} ${dis ? 'disabled' : ''}><span class="cg">${glyph}</span><b>${name}</b>${desc ? `<span class="dim">${desc}</span>` : ''}</button>`;
function heckleChoice() {
  return new Promise(res => {
    const E = S.enc;
    const rainy = C.copies(S, 'rainy') > 0 && !E.rainyUsed && S.bouquets >= 5;
    const o = showOverlay(`<h2>Heckled</h2><p class="lede">The crowd jeers. Choose the die that decays: its two highest active faces go dormant. A d4 is destroyed.</p>
      <div class="chips">${S.dice.map(d => choiceBtn(`data-id="${d.id}"`, dieGlyph(d), dieLabel(d), (C.dieSize(d) <= 4 ? `<span style="color:${R};font-weight:700">destroyed</span>` : 'becomes d' + (C.dieSize(d) - 2)) + '<br>' + esc(C.describeDie(d)))).join('')}</div>
      ${rainy ? `<div class="center"><button class="pill black" data-rainy>Rainy Day<small>pay 5 bouquets instead</small></button></div>` : ''}`);
    const finish = async choice => {
      hideOverlay();
      const r = C.resolveHeckle(S, choice);
      if (r.die != null) {
        const d = S.dice.find(x => x.id === r.die) || S.removed.find(x => x.id === r.die);
        if (r.removed) { ghosts.push({ d, v: view(d) }); exitDie(d, 0, true); floatText(view(d).x, SLOT_Y - 90, 'Destroyed', 'ko', 24); sfx.lose(); }
        else { const v = view(d); assignSlots(d, v, v.upSlot); v.pop = 1; atDie(d.id, 'Decayed', 'ko', 20); sfx.nope(); }
      } else { sfx.coin(); }
      renderAll();
      await wait(500);
      res();
    };
    o.querySelectorAll('[data-id]').forEach(b => b.onclick = () => finish(+b.dataset.id));
    const rb = o.querySelector('[data-rainy]'); if (rb) rb.onclick = () => finish('rainy');
    if (ui.stepHook) ui.stepHook('heckle', finish);
  });
}
function momentumChoice(p) {
  return new Promise(res => {
    const mo = C.momentumOptions(S), ups = S.dice.filter(d => mo.ups.includes(d.id));
    if (!ups.length && !mo.canRevive) { C.resolveMomentum(S, { bouquets: true }); floatText(SW / 2, 90, 'Momentum: +4 bouquets', 'b', 22); sfx.coin(); res(); return; }
    p = Object.assign({}, p, { canRevive: mo.canRevive });
    const o = showOverlay(`<h2>Momentum</h2><p class="lede">Every die scored. Upgrade one die a size, or revive a removed die as a d4.</p>
      <div class="chips">${ups.map(d => choiceBtn(`data-up="${d.id}"`, dieGlyph(d), dieLabel(d), `becomes d${C.dieSize(d) + 2}<br>${esc(C.describeDie(d))}`)).join('')}
      ${p.canRevive ? choiceBtn('data-revive', IF(dieFrag(4, 4), 40), 'Revive', 'a removed die returns as a d4') : ''}</div>`);
    const finish = async choice => { hideOverlay(); const r = C.resolveMomentum(S, choice); sfx.bell(); renderAll(); await wait(300); res(r); };
    o.querySelectorAll('[data-up]').forEach(b => b.onclick = () => finish({ upgrade: +b.dataset.up }));
    const rv = o.querySelector('[data-revive]'); if (rv) rv.onclick = () => finish({ revive: true });
    if (ui.stepHook) ui.stepHook('momentum', finish);
  });
}
function levelChoice(options, bought) {
  return new Promise(res => {
    const o = showOverlay(`<h2>An act level</h2><p class="lede">Three acts are revealed. Choose one to raise by a level; every line-up containing it benefits.</p>
      <div class="chips">${options.map(t => { const L = S.levels[t], f = S.tuning.figs[t]; return choiceBtn(`data-t="${t}"`, I(figGlyph(t), 36), C.FIG_NAMES[t], `level ${L.lvl} to ${L.lvl + 1}<br>${f[0] + f[2] * L.lvl} Applause × ${f[1] + f[3] * L.lvl} Encore`); }).join('')}</div>`);
    o.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { hideOverlay(); sfx.bell(); res(b.dataset.t); if (!bought) C.chooseLevel(S, b.dataset.t, false); renderAll(); });
  });
}
function ovationChoice() {
  return new Promise(res => {
    const o = C.ovationOptions(S);
    const ov = showOverlay(`<h2>Ovation!</h2><p class="lede">Every request was answered: a clean performance. The house is on its feet. Choose your reward.</p>
      <div class="chips">${choiceBtn('data-c="bouquets"', I('bouquet', 40), '6 bouquets', 'thrown from the stalls')}
      ${choiceBtn('data-c="die"', IF(dieFrag(6, 6), 40), 'A new d6', o.full ? 'replaces a die of your choice' : 'joins the pool')}
      ${choiceBtn('data-c="upgrades"', I('upgrade', 40), 'Two die upgrades', 'choose the dice next', !o.upgrades)}</div>`);
    const finish = c => { hideOverlay(); C.resolveOvation(S, c); sfx.bell(); sfx.applause(1.2); renderAll(); res(); };
    ov.querySelectorAll('[data-c]').forEach(b => b.onclick = () => finish(b.dataset.c));
    if (ui.stepHook) ui.stepHook('ovation', finish);
  });
}
function upgradeChoice(p) {
  return new Promise(res => {
    const ov = showOverlay(`<h2>${esc(p.why)}: upgrade a die</h2><p class="lede">${p.n > 1 ? p.n + ' upgrades left. ' : ''}The die grows a size; dormant faces return first.</p>
      <div class="chips">${S.dice.map(d => choiceBtn(`data-id="${d.id}"`, dieGlyph(d), `d${C.dieSize(d)} to d${Math.min(12, C.dieSize(d) + 2)}`, esc(C.describeDie(d)), C.dieSize(d) >= 12)).join('')}</div>`);
    const finish = id => { hideOverlay(); C.resolveUpgrade(S, id); sfx.bell(); renderAll(); res(); };
    ov.querySelectorAll('[data-id]').forEach(b => b.onclick = () => finish(+b.dataset.id));
    if (ui.stepHook) ui.stepHook('upgrade', finish);
  });
}
function altChoice(p) {
  return new Promise(res => {
    const full = !S.sleeves.includes(null);
    const one = p.options.length === 1;
    const ov = showOverlay(`<h2>${one ? 'A ' + esc(C.ALTERATIONS[p.options[0]].name) : 'A free Alteration'}</h2><p class="lede">${one ? rich(C.ALTERATIONS[p.options[0]].desc) : 'Choose one of the two.'}${full ? ' Both Sleeves are full: the one you pick replaces the left Sleeve, or let it go.' : ''}</p>
      <div class="chips">${p.options.map(id => choiceBtn(`data-id="${id}"`, I(id, 38), esc(C.ALTERATIONS[id].name), rich(C.ALTERATIONS[id].desc))).join('')}${choiceBtn('data-none', IF(`<circle cx="12" cy="12" r="8" fill="none" stroke="#000" stroke-width="1.5" stroke-dasharray="3 3"/>`, 36), 'Let it go')}</div>`);
    const finish = id => { hideOverlay(); C.resolveAltChoice(S, id, full && id ? 0 : null); sfx.bell(); renderAll(); res(); };
    ov.querySelectorAll('[data-id]').forEach(b => b.onclick = () => finish(b.dataset.id));
    ov.querySelector('[data-none]').onclick = () => finish(null);
  });
}
const letGo = (attr, sub) => choiceBtn(attr, IF(`<circle cx="12" cy="12" r="8" fill="none" stroke="#000" stroke-width="1.5" stroke-dasharray="3 3"/>`, 36), 'Let it go', sub);
// A die reward with a full pool: discard a die for it, or decline (DECISIONS round 23, answer 7).
function placeDieChoice(p) {
  return new Promise(res => {
    const ov = showOverlay(`<h2>${esc(p.why)}: no room in the pool</h2><p class="lede">The pool holds ${C.MAX_DICE} dice. The new ${esc(C.describeDie(p.die))} may take the place of a die you discard, or you may let it go.</p>
      <div class="chips">${S.dice.map(d => choiceBtn(`data-id="${d.id}"`, dieGlyph(d, 36), `Discard a d${C.dieSize(d)}`, esc(C.describeDie(d)))).join('')}${letGo('data-none', 'keep your dice')}</div>`);
    const finish = id => { hideOverlay(); C.resolvePlaceDie(S, id); sfx.bell(); renderAll(); res(); };
    ov.querySelectorAll('[data-id]').forEach(b => b.onclick = () => finish(+b.dataset.id));
    ov.querySelector('[data-none]').onclick = () => finish(null);
    if (ui.stepHook) ui.stepHook('placeDie', finish);
  });
}
const roundel = (id, s = 40) => IF(`<circle cx="12" cy="12" r="11.6" fill="${P}"/>${charmFrag(id, C.CHARM[id].r)}`, s);
function replaceCharmChoice(id) {
  return new Promise(res => {
    const def = C.CHARM[id];
    const o = showOverlay(`<h2>No room for ${esc(def.name)}</h2><p class="lede">${rich(def.desc)} Your six Charm slots are full. Replace a stack, which discards all its copies, or let it go.</p>
      <div class="chips">${S.charms.map((J, i) => choiceBtn(`data-i="${i}"`, roundel(J.id), esc(C.CHARM[J.id].name), J.copies > 1 ? '×' + J.copies : '')).join('')}${letGo('data-none', 'keep your Charms')}</div>`);
    o.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { hideOverlay(); S.pending = S.pending.filter(p => p.type !== 'replaceCharm'); if (id) C.gainCharm(S, id, +b.dataset.i); res(+b.dataset.i); renderAll(); });
    o.querySelector('[data-none]').onclick = () => { hideOverlay(); S.pending = S.pending.filter(p => p.type !== 'replaceCharm'); res(null); };
  });
}
function chooseReplaceSlot(title, names, glyphs = []) {
  return new Promise(res => {
    const o = showOverlay(`<h2>${esc(title)}</h2><div class="chips">${names.map((n, i) => choiceBtn(`data-i="${i}"`, glyphs[i] || '', esc(n), 'replace')).join('')}${choiceBtn('data-none', '', 'Cancel')}</div>`);
    o.querySelectorAll('[data-i]').forEach(b => b.onclick = () => res(+b.dataset.i));
    o.querySelector('[data-none]').onclick = () => res(null);
  });
}
function chooseDie(title) {
  return new Promise(res => {
    const o = showOverlay(`<h2>${esc(title)}</h2><div class="chips">${S.dice.map(d => choiceBtn(`data-id="${d.id}"`, IF(dieFrag(C.dieSize(d) || 4, C.dieSize(d)), 36), `d${C.dieSize(d)}`, esc(C.describeDie(d)), C.dieSize(d) >= 12)).join('')}${choiceBtn('data-none', '', 'Cancel')}</div>`);
    o.querySelectorAll('[data-id]').forEach(b => b.onclick = () => res(+b.dataset.id));
    o.querySelector('[data-none]').onclick = () => res(null);
  });
}
// Once the goal is reached before the last turn: Bow, or Curtain call for every remaining turn (DECISIONS rounds 23 and 24).
// Two halves across the stage, as in the mock-up; the performance line above shows what stays at stake.
function bowOffer() {
  const E = S.enc;
  ui.phase = 'await'; ui.bowing = true; renderAll();
  const left = E.maxTurns - E.turn, possible = C.ovationEarned({ requests: E.requests.filter(q => q.result), maxTurns: E.maxTurns });
  const rest = E.requests.slice(E.turn, E.maxTurns), next = rest.map(q => TYPE_NAMES[q.type]);
  const nextTxt = next.length ? next.length === 1 ? 'the ' + next[0] : 'the ' + next.slice(0, -1).join(', the ') + ' and the ' + next[next.length - 1] : 'every remaining turn';
  const o = showOverlay(`<div style="position:absolute;left:0;top:20px;width:376px;height:256px;background:${Y};padding:20px 24px">
      <h2 style="text-align:left;font-size:48px">Bow</h2><p class="md" style="margin-top:8px">Stop now and take the bounty ${bq(E.bounty)}. Turn${left > 1 ? 's' : ''} ${E.turn + 1}${left > 1 ? ' to ' + E.maxTurns : ''} go${left > 1 ? '' : 'es'} unplayed and pay nothing; no Ovation.</p>
      <button class="pill black" data-bow style="margin-top:14px">Bow<small>collect the bounty</small></button></div>
    <div style="position:absolute;left:404px;top:20px;width:376px;height:256px;background:#000;color:${P};padding:20px 24px">
      <h2 style="text-align:left;font-size:48px;color:${P}">Curtain call</h2><p class="md" style="margin-top:8px">Play ${esc(nextTxt)} to the end, with their risks. ${possible ? 'All fulfilled or warded earns an Ovation: 6 bouquets, a new d6, or two die upgrades.' : 'A request has already failed: no Ovation is possible this time.'}</p>
      <button class="pill red" data-go style="margin-top:10px">Curtain call<small>play turns ${E.turn + 1} to ${E.maxTurns}</small></button></div>
    <svg width="780" height="296" style="position:absolute;left:0;top:0;pointer-events:none">${line(390, 0, 390, 296, 1.4)}</svg>`, 'bow');
  o.querySelector('[data-go]').onclick = () => { ui.bowing = false; hideOverlay(); C.takeCurtainCall(S); renderAll(); afterTurn('next'); };
  o.querySelector('[data-bow]').onclick = () => { ui.bowing = false; hideOverlay(); cashOut(); };
  if (ui.stepHook) ui.stepHook('bowOffer', o);
}
async function cashOut() {
  ui.phase = 'await'; ui.bowing = false;
  sfx.win(); sfx.applause(1.5);
  burst(SW / 2, 40, [R, Y, B, RO], 40, 320, true); burst(SW / 2, 40, ['#000', Y], 30, 300);
  playDice().forEach((d, i) => exitDie(d, i * 0.05));
  const E = S.enc, name = E.name, score = E.score, goal = E.goal, kind = E.kind;
  hist()[S.round] = { k: 'cleared', name, ov: C.ovationEarned(E) };
  const lines = C.finishEncounter(S);
  views.clear(); ghosts = [];
  renderAll();
  const [col, ink] = KIND_COL[kind] || KIND_COL.matinee;
  const o = showOverlay(`<svg width="1280" height="664" style="position:absolute;left:0;top:0;pointer-events:none">${circle(1010, 250, 170, col, 'opacity=".9"')}${circle(1150, 470, 46, '#000')}${line(700, 620, 1260, 90, 1.2)}${circle(860, 120, 10, R)}</svg>
    <div style="position:relative;padding:40px 0 0 60px;width:720px">
      <h2 style="font-size:64px">Bravo! The ${esc(name)} is cleared</h2><p class="lede" style="font-size:17px;color:#000">${fmt(score)} against a goal of ${fmt(goal)}.</p>
      <div class="lines" style="margin:18px 0">${lines.map(([l, n]) => `<div><span>${esc(l)}</span><span>${n != null ? bq('+' + n, 16) : ''}</span></div>`).join('')}</div>
      <button class="disc black" data-next style="width:130px;height:130px;font-size:16px;margin-top:6px">${S.phase === 'victory' ? 'Take the final bow' : 'To the shop'}<small>${S.phase === 'victory' ? 'the run is won' : `${S.bouquets} bouquets`}</small></button></div>`, 'full');
  o.querySelector('[data-next]').onclick = async () => {
    hideOverlay();
    await processPending();
    if (S.phase === 'victory') return victory();
    showShop();
  };
  if (ui.stepHook) ui.stepHook('cashout', o);
}
