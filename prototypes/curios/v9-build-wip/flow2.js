
// ---------------------------------------------------------------- shop: one staff line per kind of ware (mock-up C)
const SHOP_ROWS = [['Charms', 'charm'], ['Trick', 'trick'], ['Alterations', 'alt'], ['Act level', 'level'], ['Dice', 'dice'], ['Immediate', 'now']];
const rowOf = o => o.cat === 'charm' ? 'charm' : o.cat === 'alt' ? 'alt' : o.cat === 'level' ? 'level' : o.cat === 'trick' ? 'trick' : o.cat === 'die' || o.cat === 'upgrade' ? 'dice' : 'now';
function wareGlyph(o) {
  if (o.cat === 'charm') return roundel(o.id, 54);
  if (o.cat === 'alt') return I(o.id, 40);
  if (o.cat === 'level') return I('level', 40);
  if (o.cat === 'trick') return IF(`<path d="M3 2L23 12L3 22Z" fill="${B}"/>`, 40) + `<span style="position:absolute;left:4px;top:13px">${I(o.id, 14)}</span>`;
  if (o.cat === 'die') return IF(dieFrag(6, 6) + (o.trait ? `<circle cx="19" cy="5" r="3.2" fill="${Y}" stroke="#000" stroke-width="1"/>` : ''), 38);
  return I(o.cat === 'upgrade' ? 'upgrade' : o.cat, 40);
}
function showShop() {
  ui.phase = 'shop'; renderAll(); setStageTint('soiree');
  const sh = S.shop, nest = C.copies(S, 'nest') > 0;
  const Y0 = 150, DY = 78, rowY = k => Y0 + k * DY;
  const byRow = {}; sh.offers.forEach((o, i) => { (byRow[rowOf(o)] = byRow[rowOf(o)] || []).push([o, i]); });
  let svg = '', html = '';
  SHOP_ROWS.forEach(([lab, k], r) => {
    const y = rowY(r);
    svg += line(196, y, r === 0 ? 1250 : 1110, y, r === 0 ? 2.4 : 1.1);
    html += `<div class="rowLab" style="top:${y - 11}px">${lab}</div>`;
    const list = byRow[k] || [];
    if (!list.length) html += `<div class="abs sm dim" style="left:236px;top:${y - 22}px;background:${P};padding:0 6px">Nothing this visit</div>`;
    const step = k === 'alt' ? 238 : 300;
    list.forEach(([o, i], j) => {
      const x = 248 + j * step, t = C.offerText(o), price = C.offerPrice(S, o), reserved = sh.reserved === i;
      const tipT = `<b class="h">${esc(t.name)}</b><div class="sub">${esc(t.kind)}${o.cat === 'charm' ? ', ' + RAR[C.CHARM[o.id].r] : ''}</div>${rich(t.desc)}`;
      html += `<div class="abs wglyph${o.sold ? ' sold' : ''}" style="left:${x - 28}px;top:${y - 28}px;width:56px;height:56px;display:grid;place-items:center" ${tipA(tipT)}>${reserved ? `<span style="position:absolute;inset:-2px;border-radius:50%;background:${Y}"></span>` : ''}<span style="position:relative;display:grid;place-items:center">${wareGlyph(o)}</span></div>`;
      const priceH = price === 0 && o.price ? `<s class="dim">${o.price}</s> free` : bq(price, 13);
      html += `<div class="ware${o.sold ? ' sold' : ''}" style="left:${x + 30}px;top:${y - 30}px;width:${k === 'alt' ? 196 : 250}px" ${tipA(tipT)}>
        <div class="wn">${esc(t.name)} <span class="md" style="font-weight:400;margin-left:4px">${priceH}</span></div><div class="wd">${rich(t.desc)}</div>
        <div class="wb"><button class="buy" data-buy="${i}" ${o.sold || S.bouquets < price ? 'disabled' : ''}>${o.sold ? 'Sold' : 'Buy'}</button>${nest && !o.sold ? `<button class="rsv" data-rsv="${i}">${reserved ? 'unreserve' : 'reserve'}</button>` : ''}${reserved ? '<span class="sm dim">reserved</span>' : ''}</div></div>`;
    });
  });
  // yours: Charms on the Charms line, Tricks, the pool
  const yC = rowY(0);
  html += `<div class="abs sm dim ar" style="left:860px;top:${yC - 50}px;width:390px">Yours, ${S.charms.length} of 6 Charms · Sleeves ${S.sleeves.filter(Boolean).length} of 2</div>`;
  S.charms.forEach((J, i) => {
    const x = 870 + i * 64;
    html += `<div class="abs" style="left:${x - 18}px;top:${yC - 18}px" ${tipA(charmTip(J))}>${roundel(J.id, 36)}${J.copies > 1 ? `<span class="abs" style="right:-8px;top:-6px;font-size:10px;font-weight:700;background:#000;color:${P};border-radius:8px;padding:0 4px">×${J.copies}</span>` : ''}</div>`;
    html += `<button class="abs sell" data-sell="${i}" style="left:${x - 30}px;top:${yC + 21}px;width:60px;text-align:center">Sell ${Math.max(1, Math.floor(C.CHARM[J.id].price / 2)) * J.copies}</button>`;
  });
  html += `<div class="abs sm dim ar" style="left:760px;top:${rowY(1) - 22}px;width:340px;background:${P};padding:0 6px">Yours: ${S.tricks.map(t => t ? `${C.TRICKS[t.id].name}, Strain ${t.strain}` : 'an empty slot').join('; ')}</div>`;
  html += `<div class="abs ar" style="left:760px;top:${rowY(4) - 16}px;width:340px;background:${P};padding:0 6px" ${tipA(`<b class="h">Your pool, ${S.dice.length} of ${C.MAX_DICE}</b>${S.dice.map(d => esc(C.describeDie(d))).join('<br>')}`)}>${S.dice.map(d => IF(dieFrag(C.dieSize(d) || 4, C.dieSize(d)), 24)).join(' ')}</div>`;
  const cost = C.refreshCost(S);
  const perks = [sh.freeCharm > 0 ? `${sh.freeCharm === 1 ? 'one Charm is' : sh.freeCharm + ' Charms are'} free` : '', sh.freeRefresh ? 'refreshes are free' : ''].filter(Boolean).join(' and ');
  const next = S.round + 1;
  const o = showOverlay(`<svg width="1280" height="664" style="position:absolute;left:0;top:0;pointer-events:none">${svg}</svg>
    <div class="abs" style="left:40px;top:6px"><h2 style="font-size:46px">Shop</h2><div class="md dim">Between round ${S.round} and round ${next}${perks ? `. A Favour applies: ${perks}` : ''}.</div></div>
    <div class="abs ar" style="left:760px;top:8px;width:330px"><div class="cond num" style="font-size:48px;line-height:1">${I('bouquet', 40)} ${S.bouquets}</div><div class="md dim">bouquets to spend</div></div>
    <button class="abs disc red" data-refresh style="left:1136px;top:6px;width:84px;height:84px;font-size:13px" ${S.bouquets < cost ? 'disabled' : ''} ${tipA(`<b class="h">Refresh</b>New offers for ${cost} bouquets.${nest ? ' A reserved offer stays.' : ''}`)}>Refresh<small>${cost ? cost + ' bouquets' : 'free'}</small></button>
    ${html}
    <button class="abs disc black" data-leave style="left:1140px;top:548px;width:108px;height:108px;font-size:15px">Leave<small>${next === 6 || next === 12 ? 'the Jury sits' : next === 18 ? 'the Academy' : 'for round ' + next}</small></button>`, 'full');
  o.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => shopBuy(+b.dataset.buy));
  o.querySelectorAll('[data-rsv]').forEach(b => b.onclick = () => { C.reserveOffer(S, +b.dataset.rsv); showShop(); });
  o.querySelectorAll('[data-sell]').forEach(b => b.onclick = () => { C.sellCharm(S, +b.dataset.sell); sfx.coin(); renderAll(); showShop(); });
  o.querySelector('[data-refresh]').onclick = () => { const e = C.refreshShop(S); if (!e) sfx.whoosh(); showShop(); };
  o.querySelector('[data-leave]').onclick = () => { hideOverlay(); C.leaveShop(S); goRound(); };
}
async function shopBuy(i) {
  let r = C.buy(S, i);
  if (r.need === 'replaceCharm') { const s = await chooseReplaceSlot('Replace which Charm stack?', S.charms.map(J => C.CHARM[J.id].name), S.charms.map(J => roundel(J.id))); if (s == null) return showShop(); r = C.buy(S, i, { replace: s }); }
  else if (r.need === 'replaceTrick') { const s = await chooseReplaceSlot('Replace which Trick?', S.tricks.map(t => C.TRICKS[t.id].name), S.tricks.map(t => I(t.id, 34))); if (s == null) return showShop(); r = C.buy(S, i, { replace: s }); }
  else if (r.need === 'level') { const t = await levelChoice(r.options, true); r = C.buy(S, i, { fig: t }); }
  else if (r.need === 'die') { const id = await chooseDie('Upgrade which die?'); if (id == null) return showShop(); r = C.buy(S, i, { die: id }); }
  if (r.err) flash(r.err); else if (r.ok) sfx.coin();
  renderAll(); showShop();
}

// ---------------------------------------------------------------- rounds: the encounter choice
function setStageTint(k) { if (stageTint !== k) { stageTint = k; buildStage(); } }
function goRound() {
  ui.phase = 'select'; ui.preview = null; ui.bowing = false; clearCascade(); renderAll();
  const off = S.offers, cyc = Math.ceil(S.round / 6) * 6;
  const jr = S.jury[cyc] && C.RULE[S.jury[cyc]];
  const juryNote = jr && S.round % 6 ? `Cycle ${cyc / 6} ends at round ${cyc} with ${cyc === 18 ? 'the Academy' : 'the Jury'}: ${jr.name}, ${low(jr.desc)}` : '';
  const n = off.encounters.length;
  const ys = n === 1 ? [210] : n === 2 ? [190, 350] : [160, 300, 440];
  let svg = '', html = '';
  off.encounters.forEach((e, i) => {
    const y = ys[i], [col, ink] = KIND_COL[e.kind] || KIND_COL.matinee;
    svg += circle(88, y, 48, col) + line(160, y, 1030, y, 2.4);
    html += `<div class="abs ac" style="left:40px;top:${y - 48}px;width:96px;height:96px;display:grid;place-items:center;font-weight:700;font-size:${e.name.length > 9 ? 13 : 15}px;color:${ink}">${esc(e.name)}</div>`;
    html += `<div class="abs md nowrap" style="left:160px;top:${y - 60}px">Goal <b class="num" style="font-size:22px">${fmt(e.goal)}</b><span style="margin-left:16px">Bounty ${bq(e.bounty)}</span>${e.rule ? `<span style="margin-left:16px"><b>${esc(C.RULE[e.rule].name)}</b>: ${esc(low(C.RULE[e.rule].desc))}</span>` : ''}</div>`;
    e.requests.forEach((q, k) => {
      const x = 222 + k * 150, cov = C.masteryCovers(S, q);
      svg += circle(x, y, 19, P) + reqDot(q, x, y, 12, { covered: cov, tip: reqTip(q, k) });
      html += `<div class="plab" style="left:${x - 70}px;top:${y + 20}px;width:140px" ${tipA(reqTip(q, k))}><b>${esc(shortNeed(q))}</b><span class="nowrap">${q.mastery.map(m => `${I(figGlyph(m.type), 10)}${starsI(m.stars, 9)}`).join(' + ')}</span>${cov ? '<br><span class="dim">Mastery covers it</span>' : ''}</div>`;
    });
    html += `<button class="abs pill black" data-go="${i}" style="left:1064px;top:${y - 24}px;width:170px">Perform<small>the ${esc(e.name)}</small></button>`;
  });
  if (off.favour) {
    const y = 580, F = C.FAVOURS[off.favour];
    svg += line(160, y, 1030, y, 1.6, '#000', 'stroke-dasharray="8 7"') + circle(88, y, 30, P, 'stroke="#000" stroke-width="2" stroke-dasharray="4 4"');
    html += `<div class="abs ac md" style="left:58px;top:${y - 10}px;width:60px"><b>Skip</b></div>`;
    html += `<div class="abs md" style="left:176px;top:${y - 34}px;width:840px"><b>Favour: ${esc(F.name)}</b>. ${esc(F.desc)}${S.favourDouble ? ' <b>Doubled.</b>' : ''} <span class="dim">Skipping forgoes the bounty and the shop.${S.skipped ? ` Rounds skipped so far: ${S.skipped}.` : ''}</span></div>`;
    html += `<button class="abs pill ghost" data-skip style="left:1064px;top:${y - 24}px;width:170px">Skip<small>for the Favour</small></button>`;
  }
  const title = S.round === 18 ? 'Round 18: the Academy convenes' : S.round % 6 === 0 ? `Round ${S.round}: the Jury sits` : `Round ${S.round}: ${n === 3 ? 'three' : 'two'} performances`;
  const o = showOverlay(`<svg width="1280" height="664" style="position:absolute;left:0;top:0;overflow:visible">${svg}</svg>
    <div class="abs" style="left:40px;top:6px;width:960px"><h2 style="font-size:46px">${title}</h2><div class="md dim">${esc(juryNote) || 'An Ovation needs all six requests fulfilled or warded.'}</div></div>
    <div class="abs sm dim" style="left:1064px;top:30px;width:190px">Under each request: the Mastery it prints. A dashed ring: your Mastery already covers it.</div>${html}`, 'full');
  o.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { hideOverlay(); beginEncounter(+b.dataset.go); });
  const sk = o.querySelector('[data-skip]'); if (sk) sk.onclick = async () => { hist()[S.round] = { k: 'skip', favour: C.FAVOURS[off.favour].name }; C.skipRound(S); sfx.whoosh(); hideOverlay(); await processPending(); goRound(); };
  if (ui.stepHook) ui.stepHook('round', o);
}
async function beginEncounter(i) {
  C.startEncounter(S, i);
  setStageTint(S.enc.kind);
  views.clear(); ghosts = []; ui.rrMax = S.enc.rerolls; ui.bowing = false;
  renderAll();
  sfx.applause(0.6);
  await newTurn();
}

// ---------------------------------------------------------------- screens
const screen = $('#screen');
function showScreen(svg, html) { screen.innerHTML = `<svg class="inner" width="1280" height="720" viewBox="0 0 1280 720">${svg}</svg><div class="inner">${html}</div>`; screen.classList.add('on'); closeMenu(); }
function hideScreen() { screen.classList.remove('on'); screen.innerHTML = ''; }
function composition(main = Y) {
  const pts = runPts(560, 1220, 660);
  let s = circle(930, 300, 210, main) + circle(1110, 520, 88, R) + circle(760, 170, 44, B) + circle(930, 300, 12, '#000');
  s += `<path d="M640 610L1250 60" stroke="#000" stroke-width="1.4"/><path d="M620 90L1240 640" stroke="#000" stroke-width="0.8"/><path d="M1010 420 1100 250 1190 420Z" fill="#000" opacity=".9"/>`;
  s += line(pts[0][0], 660, pts[17][0], 660, 1.3) + pts.map(([x], i) => (i + 1) % 6 === 0 ? circle(x, 660, i === 17 ? 10 : 7, P, 'stroke="#000" stroke-width="2.2"') : circle(x, 660, 3.4, '#000')).join('');
  return s;
}
function titleScreen() {
  ui.phase = 'title';
  $('#curtain').classList.remove('open');
  showScreen(composition(), `<div class="abs" style="left:90px;top:150px;width:560px"><h1>Curios</h1><div class="tag">A dice revue in eighteen rounds</div>
    <div class="row"><button class="pill black" id="goRun" style="min-width:220px">Raise the curtain<small>a new run</small></button><button class="pill ghost" id="goNb">Open the notebook<small>question, state, walkthroughs</small></button></div>
    <p class="fine">Prototype V9, a throwaway: nothing is saved. The rules come from the Loaded-inspired redesign ledger, rounds 1 to 27, and every number is a starting point you can tune in the notebook. The interface follows mock-up C, “Point and line”: a run line of eighteen rounds, a performance line of six requests, dice landing at random on the stage. The gear at the top right switches the dice between solids and flat shapes.</p></div>`);
  $('#goRun').onclick = () => startRun();
  $('#goNb').onclick = () => window.CuriosNotebook.open();
}
function startRun(seed) {
  ensureAudio();
  hideScreen(); hideOverlay();
  S = C.newRun(seed ?? Math.floor(Math.random() * 1e9), window.CuriosNotebook ? window.CuriosNotebook.tuning() : undefined);
  views.clear(); ghosts = []; ui.armed = null; ui.pauseBeforeTurn = false; ui.stepHook = null; ui.bowing = false;
  setTimeout(() => $('#curtain').classList.add('open'), 60);
  renderAll();
  goRound();
}
function gameOver() {
  ui.phase = 'over'; sfx.lose(); $('#curtain').classList.remove('open');
  showScreen(composition('#000'), `<div class="abs" style="left:90px;top:150px;width:600px"><h1 style="font-size:104px">The curtain falls</h1><div class="tag">${esc(S.defeat || '')}</div>
    <p class="fine">Round ${S.round} of 18. Best turn ${fmt(S.stats.best)}. Requests fulfilled ${S.stats.fulfilled}, failed ${S.stats.failed}. Ovations ${S.stats.ovations}.</p>
    <div class="row" style="margin-top:22px"><button class="pill black" id="again">Play again</button><button class="pill ghost" id="goNb2">Open the notebook</button></div></div>`);
  $('#again').onclick = () => startRun(); $('#goNb2').onclick = () => window.CuriosNotebook.open();
  renderAll();
}
function victory() {
  ui.phase = 'over'; sfx.win();
  showScreen(composition(Y), `<div class="abs" style="left:90px;top:150px;width:600px"><h1 style="font-size:130px">Bravo!</h1><div class="tag">The Academy rises to its feet. The run is won.</div>
    <p class="fine">Best turn ${fmt(S.stats.best)}. Requests fulfilled ${S.stats.fulfilled}, failed ${S.stats.failed}. Ovations ${S.stats.ovations}.</p>
    <div class="row" style="margin-top:22px"><button class="pill black" id="again">Play again</button></div></div>`);
  $('#again').onclick = () => startRun();
}
function figuresModal() {
  const E = S && S.enc;
  const T = S ? S.tuning : C.defaultTuning();
  const rows = C.FIG_ORDER.map(t => { const L = S ? S.levels[t] : { lvl: 1, count: 0 }, f = T.figs[t]; const n = S ? C.starsOf(S, t) : 0, next = T.stars[n]; return `<tr><td>${I(figGlyph(t), 16)} ${C.FIG_NAMES[t]}</td><td>${L.lvl}</td><td class="num">${f[0] + f[2] * (L.lvl - 1)}</td><td class="num" style="color:${R}">${f[1] + f[3] * (L.lvl - 1)}</td><td>${t === 'high' ? '–' : `${starsI(n, 12, 3 - n)} ${L.count}${next ? ' of ' + next : ''}`}</td><td>${E && E.run[t] ? E.run[t] : '–'}</td></tr>`; }).join('');
  const prev = ui.phase;
  const o = showOverlay(`<svg width="1280" height="664" style="position:absolute;left:0;top:0;pointer-events:none">${circle(1120, 180, 120, B, 'opacity=".9"')}${circle(1180, 470, 40, Y)}${line(980, 640, 1270, 60, 1.2)}</svg>
    <div style="position:relative;padding:14px 0 0 60px;width:900px"><h2 style="font-size:46px">Acts</h2><p class="lede">Each act scores Applause × Encore. Levels come only from the shop and Favours. Mastery stars come from scoring an act ${T.stars.join(', ')} times. Each request prints the Mastery that answers it without the roll: its depth, General, Qualified or Exact, sets the stars needed. A streak adds 2 Encore per preceding consecutive turn.</p>
    <table class="t" style="font-size:14.5px;margin-top:10px"><tr><th>Act</th><th>Level</th><th>Applause</th><th>Encore</th><th>Mastery</th><th>Streak</th></tr>${rows}</table>
    <button class="pill black" data-x style="margin-top:16px">Close</button></div>`, 'full');
  o.querySelector('[data-x]').onclick = () => { hideOverlay(); if (prev === 'select') goRound(); else if (prev === 'shop') showShop(); };
}

// ---------------------------------------------------------------- settings menu: dice, sound, the Acts table, the notebook
const menu = $('#menu');
function closeMenu() { menu.classList.remove('on'); }
function setDice(k) {
  settings.dice = k === 'flat' ? 'flat' : 'solid';
  try { const p = new URLSearchParams(location.search); p.set('dice', settings.dice); history.replaceState(null, '', location.pathname + '?' + p.toString() + location.hash); } catch (e) { /* file URLs may refuse; the setting still applies */ }
  renderMenu();
}
function renderMenu() {
  const o = (k, lab, gl) => `<button class="opt ${settings.dice === k ? 'on' : ''}" data-dice="${k}"><span class="rad"></span>${gl}<span>${lab}</span></button>`;
  menu.innerHTML = `<h3>Settings</h3><div class="md" style="font-weight:600">Dice</div>`
    + o('solid', 'Solids: bone, ivory, jade, lapis, gilt', IF(`<path d="M12 2 21 7V17L12 22 3 17V7Z" fill="${Y}"/><path d="M12 12 21 7M12 12V22M12 12 3 7" stroke="#000" stroke-width=".8" fill="none"/>`, 22))
    + o('flat', 'Flat shapes, one colour per size', IF(dieFrag(12, null), 22))
    + `<div class="note">Every die shows numerals. The choice is kept in the address (?dice=).</div>`
    + `<div class="md" style="font-weight:600">Sound</div><button class="opt ${settings.sound ? 'on' : ''}" id="sndBtn"><span class="rad"></span>${I(settings.sound ? 'soundOn' : 'soundOff', 20)}<span>${settings.sound ? 'Sound on' : 'Sound off'}</span></button>`
    + `<div class="row2"><button class="mini" id="figBtn">${I('acts', 14)} The Acts table</button><button class="mini" id="nbBtn">${I('book', 14)} Notebook</button></div>`;
  menu.querySelectorAll('[data-dice]').forEach(b => b.onclick = e => { e.stopPropagation(); setDice(b.dataset.dice); });
  $('#sndBtn').onclick = e => { e.stopPropagation(); settings.sound = !settings.sound; ensureAudio(); renderMenu(); };
  $('#figBtn').onclick = () => { closeMenu(); if (ui.phase === 'scoring' || ui.phase === 'title' || ui.phase === 'over') return; figuresModal(); };
  $('#nbBtn').onclick = () => { closeMenu(); window.CuriosNotebook.open(); };
}

// ---------------------------------------------------------------- wiring
$('#rerollBtn').innerHTML = I('rerollP', 24);
$('#gearBtn').innerHTML = I('gear', 26);
$('#actsBtn').innerHTML = I('acts', 22);
hoverTip($('#rerollBtn'), () => `<b class="h">Reroll</b>Rerolls the selected dice. ${S && S.enc ? `${S.enc.rerolls} left this encounter.` : ''} Key: R.`);
hoverTip($('#actsBtn'), () => '<b class="h">The Acts table</b>Levels, Applause, Encore and Mastery of every act.');
hoverTip($('#gearBtn'), () => '<b class="h">Settings</b>Dice, sound, the Acts table and the notebook.');
$('#rerollBtn').onclick = doReroll;
$('#commitBtn').onclick = doCommit;
$('#gearBtn').onclick = e => { e.stopPropagation(); renderMenu(); menu.classList.toggle('on'); hideTip(); };
$('#actsBtn').onclick = () => { if (ui.phase === 'scoring' || ui.phase === 'title' || ui.phase === 'over') return; figuresModal(); };
document.addEventListener('click', e => { if (!e.target.closest('#menu') && !e.target.closest('#gearBtn')) closeMenu(); });
addEventListener('keydown', e => {
  if ($('#nb').classList.contains('on')) { if (e.key === 'Escape') window.CuriosNotebook.close(); return; }
  if (e.key === 'Escape') { closeMenu(); if (ui.armed) disarm(); }
  if ((e.key === 'Enter' || e.key === ' ') && ui.phase === 'choose' && !ui.armed && document.activeElement === document.body) { e.preventDefault(); doCommit(); }
  if (e.key === 'r' && ui.phase === 'choose') doReroll();
});
function resize() {
  SCALE = Math.min(innerWidth / 1280, innerHeight / 720);
  wrap.style.transform = `translate(-50%,-50%) scale(${SCALE})`;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.max(1, Math.round(SW * SCALE * DPR)); cv.height = Math.max(1, Math.round(SH * SCALE * DPR));
  K = cv.width / SW;
  buildStage();
}
addEventListener('resize', resize);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  updateDice(dt * settings.speed);
  drawTable(dt);
  requestAnimationFrame(frame);
}
resize();
renderAll();
titleScreen();
requestAnimationFrame(frame);

// Page actions the notebook and walkthroughs drive.
window.CuriosPage.actions = {
  startRun, goRound, beginEncounter, newTurn, doReroll, doCommit, renderAll, refreshPreview, showShop, hideOverlay, hideScreen, titleScreen, processPending,
  selectDice(ids) { playDice().forEach(d => { const v = view(d); v.sel = ids.includes(d.id); v.selAt = ids.indexOf(d.id); }); renderControls(); },
  useTrickNow(slot, args) { const err = C.useTrick(S, slot, args); if (err) { flash(err); return err; } playDice().forEach(d => { const v = view(d); v.slots[v.upSlot] = d.up; }); (args.die ? [args.die] : [args.dst, args.a, args.b]).forEach(id => { const d = id != null && dieById(id); if (d) view(d).pop = 1; }); sfx.xmult(0); renderAll(); refreshPreview(); return null; },
  resetStage() { views.clear(); ghosts = []; clearCascade(); ui.bowing = false; },
  openCurtain() { $('#curtain').classList.add('open'); },
  setTint: setStageTint, disarm, flash, setDice,
  winNow() { if (!S.enc) return; S.pending = []; S.enc.score = Math.max(S.enc.score, S.enc.goal); hideOverlay(); cashOut(); },
  jumpRound(n) { hideOverlay(); hideScreen(); S.enc = null; S.shop = null; S.pending = []; S.round = n; C.openRound(S); if (!S.jury[Math.ceil(n / 6) * 6]) S.jury[Math.ceil(n / 6) * 6] = n > 12 ? 'academy' : 'flint'; C.log(S, `Free play: jumped to round ${n}.`); $('#curtain').classList.add('open'); views.clear(); goRound(); },
};
})();
