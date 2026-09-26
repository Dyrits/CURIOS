
// ============================================================================
// Notebook: the question, readable state, free play, walkthroughs, tuning.
// ============================================================================
(() => {
'use strict';
const C = Curios, P = window.CuriosPage, A = () => P.actions;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const nb = $('#nb'), inn = $('#nbIn'), wt = $('#wt');
const TUNING = C.defaultTuning();
let tab = 0, prev = {};

const QUESTION = `Two questions. First, do the rules settled on the V8 findings (DECISIONS rounds 22 to 27) hold together over an 18-round run? Requests left unplayed pay nothing. Once the goal is reached before turn 6, you Bow and take the bounty, or call the curtain and play every remaining turn; an Ovation needs all six requests fulfilled or warded. The pool holds at most 8 dice, and a die reward with a full pool may replace a die. Each request prints the Mastery that answers it, its depth setting the stars. Second, does the Kandinsky interface of mock-up C, “Point and line”, read better than V8’s boxes and emojis?`;

// ---------------------------------------------------------------- state panel
function dl(rows) {
  return `<dl class="stGrid">${rows.map(([k, v]) => {
    const changed = prev[k] !== undefined && prev[k] !== v;
    prev[k] = v;
    return `<dt>${esc(k)}</dt><dd>${changed ? `<span class="chg">${v}</span>` : v}</dd>`;
  }).join('')}</dl>`;
}
function stateHTML() {
  const S = P.S;
  if (!S) return '<p>No run yet. Start one from the title screen or with free play below.</p>';
  const E = S.enc;
  const rows = [
    ['Phase', esc(S.phase + (P.ui.phase ? ` (stage: ${P.ui.phase})` : ''))],
    ['Round', `${S.round} of 18, cycle ${Math.ceil(S.round / 6)}`],
    ['Jury rules', Object.entries(S.jury).map(([r, id]) => `round ${r}: ${C.RULE[id].name}`).join('; ') || '–'],
    ['Bouquets', String(S.bouquets)],
    ['Ovations', `${S.stats.ovations} earned`],
    ['Wards', `${S.parasols} Parasol${S.parasols === 1 ? '' : 's'}, ${S.nets} Safety net${S.nets === 1 ? '' : 's'}`],
    ['Rounds skipped', String(S.skipped) + (S.favourDouble ? '; the next Favour is doubled' : '')],
    ['Favours seen this cycle', esc(S.favoursSeen.map(f => C.FAVOURS[f].name).join(', ') || '–')],
    ['Next shop', [S.perks.freeCharm ? `${S.perks.freeCharm} free Charm` : '', S.perks.freeRefresh ? 'free refreshes' : ''].filter(Boolean).join(', ') || '–'],
    ['Spent in shops', `${S.stats.spent} bouquets`],
  ];
  if (E) rows.push(
    ['Encounter', `${esc(E.name)}${E.rule ? ', ' + C.RULE[E.rule].name : ''}`],
    ['Score', `${E.score} of goal ${E.goal}${E.curtain ? ' (Curtain call)' : ''}`],
    ['Turn', `${E.turn} of ${E.maxTurns}`],
    ['Rerolls left', String(E.rerolls)],
    ['Clean performance', E.clean ? 'yes, so far' : 'no'],
    ['Claque this turn', E.ts.claque ? 'yes' : 'no'],
    ['Requests', E.requests.map((q, i) => `${i + 1}. ${q.type} (${C.DEPTHS[q.depth - 1]}): ${esc(C.needText(q.need))} → ${q.result ? q.result + (q.via ? ' by ' + q.via : '') : C.masteryCovers(S, q) ? 'covered by Mastery' : 'pending'}`).join('<br>')],
    ['Line-ups scored', esc(E.combos.join(', ') || '–')],
    ['Streaks', esc(Object.entries(E.run).filter(([, n]) => n).map(([t, n]) => `${C.FIG_NAMES[t]} ${n}`).join(', ') || '–')],
    ['Éclat penalty', String(E.eclPenalty || 0)],
  );
  rows.push(
    ['Dice pool', S.dice.map(d => esc(C.describeDie(d)) + (d.traits.length ? ` <i>${d.traits.join(', ')}</i>` : '') + (d.faces.some(f => f.traits.length) ? ` <i>faces: ${d.faces.filter(f => f.traits.length).map(f => C.val(f) + ' ' + f.traits.join('+')).join('; ')}</i>` : '')).join('<br>') || 'empty'],
    ['Removed dice', String(S.removed.length)],
    ['Charms, in order', S.charms.map((J, i) => `${i + 1}. ${esc(C.CHARM[J.id].name)}${J.copies > 1 ? ' ×' + J.copies : ''}${C.CHARM[J.id].state ? ' (' + esc(C.CHARM[J.id].state(J, S)) + ')' : ''}`).join('<br>') || '–'],
    ['Tricks', S.tricks.map((t, i) => t ? `${C.TRICKS[t.id].name}, Strain ${t.strain}, next use ${C.trickCost(S, i)} bouquets` : 'empty').join('<br>')],
    ['Sleeves', S.sleeves.map((s, i) => `${i ? 'Right' : 'Left'}: ${s ? C.ALTERATIONS[s].name : 'empty'}`).join('<br>')],
    ['Act levels and Mastery', C.FIG_ORDER.map(t => `${C.FIG_NAMES[t]}: level ${S.levels[t].lvl}, ${S.levels[t].count} scorings, ${C.starsOf(S, t) ? C.starsOf(S, t) + ' star' + (C.starsOf(S, t) > 1 ? 's' : '') : 'no star'}`).join('<br>')],
    ['Bought levels', String(S.levelsBought)],
    ['Alterations used', String(S.altUsed)],
  );
  return dl(rows) + `<h3 style="font-size:17px">What changed, newest first</h3><div class="log">${S.log.slice(0, 30).map(l => `<div>${esc(l)}</div>`).join('')}</div>`;
}

// ---------------------------------------------------------------- free play
function freeHTML() {
  const S = P.S;
  const opt = (list, f) => list.map(x => `<option value="${x}">${esc(f(x))}</option>`).join('');
  const dice = S ? S.dice.map(d => `<option value="${d.id}">${esc(C.describeDie(d))}</option>`).join('') : '';
  return `<div class="nbBtns"><button data-a="run">New run</button>seed <input id="fpSeed" placeholder="random"><button data-a="bq">+10 bouquets</button><button data-a="win">Clear this encounter now</button>
    round <input id="fpRound" type="number" min="1" max="18" value="${S ? S.round : 1}"><button data-a="jump">Jump to round</button></div>
    <div class="nbBtns"><select id="fpCharm">${opt(C.CHARMS.map(c => c.id), id => C.CHARM[id].name)}</select><button data-a="charm">Give Charm</button>
    <select id="fpAlt">${opt(Object.keys(C.ALTERATIONS), id => C.ALTERATIONS[id].name)}</select><button data-a="alt">Give Alteration</button>
    <select id="fpTrick">${opt(Object.keys(C.TRICKS), id => C.TRICKS[id].name)}</select><button data-a="trick">Give Trick</button></div>
    <div class="nbBtns"><button data-a="para">+1 Parasol</button><button data-a="net">+1 Safety net</button>
    <select id="fpFig">${opt(C.FIG_ORDER.filter(t => t !== 'high'), t => C.FIG_NAMES[t])}</select><button data-a="mast">+6 Mastery scorings</button>
    <select id="fpFav">${opt(Object.keys(C.FAVOURS), f => C.FAVOURS[f].name)}</select><button data-a="fav">Grant Favour</button></div>
    <div class="nbBtns"><button data-a="d6">Add a d6</button><select id="fpDie">${dice}</select><button data-a="up">Upgrade</button><button data-a="down">Decay</button>
    <select id="fpDT">${opt(Object.keys(C.DIE_TRAITS), id => C.DIE_TRAITS[id].name)}</select><button data-a="dt">Give die trait</button>
    value <input id="fpVal" type="number" min="1" max="12" value="6"><button data-a="set">Set showing value</button></div>`;
}
function wireFree() {
  inn.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const S = P.S, a = b.dataset.a, dieId = +($('#fpDie') || {}).value;
    const need = () => { if (!S) { alert('Start a run first.'); return false; } return true; };
    if (a === 'run') { const s = $('#fpSeed').value.trim(); close(); A().startRun(s ? +s : undefined); return; }
    if (!need()) return;
    if (a === 'bq') { S.bouquets += 10; C.log(S, 'Free play: +10 bouquets.'); }
    if (a === 'para') { S.parasols++; C.log(S, 'Free play: +1 Parasol.'); }
    if (a === 'net') { S.nets++; C.log(S, 'Free play: +1 Safety net.'); }
    if (a === 'mast') { const t = $('#fpFig').value; S.levels[t].count += 6; C.log(S, `Free play: ${C.FIG_NAMES[t]} at ${S.levels[t].count} scorings.`); }
    if (a === 'fav') { C.applyFavour(S, $('#fpFav').value); C.log(S, `Free play: Favour ${C.FAVOURS[$('#fpFav').value].name}.`); if (S.pending.length && P.ui.phase !== 'scoring') { close(); A().processPending().then(() => { if (P.ui.phase === 'select') A().goRound(); else if (P.ui.phase === 'shop') A().showShop(); }); } }
    if (a === 'win') { if (!S.enc) return alert('No encounter is running.'); close(); A().winNow(); return; }
    if (a === 'jump') { close(); A().jumpRound(Math.max(1, Math.min(18, +$('#fpRound').value || 1))); return; }
    if (a === 'charm') { C.gainCharm(S, $('#fpCharm').value); S.pending = S.pending.filter(p => p.type !== 'replaceCharm'); }
    if (a === 'alt') { const i = S.sleeves.indexOf(null); if (i < 0) return alert('Both Sleeves are full.'); S.sleeves[i] = $('#fpAlt').value; C.log(S, `Free play: ${C.ALTERATIONS[S.sleeves[i]].name} in a Sleeve.`); }
    if (a === 'trick') { const i = S.tricks.indexOf(null); S.tricks[i >= 0 ? i : 1] = { id: $('#fpTrick').value, strain: 0 }; C.log(S, `Free play: ${C.TRICKS[$('#fpTrick').value].name} learned.`); }
    if (a === 'd6') { if (S.dice.length >= C.MAX_DICE) return alert(`The pool holds ${C.MAX_DICE} dice.`); S.dice.push(C.newDie(S)); C.log(S, 'Free play: a d6 joins the pool (it rolls from the next turn).'); }
    const d = S.dice.find(x => x.id === dieId);
    if (a === 'up' && d) { C.upgrade(S, d); C.log(S, `Free play: upgraded to ${C.describeDie(d)}.`); }
    if (a === 'down' && d) { const r = C.downgrade(S, d); C.log(S, r === 'removed' ? 'Free play: a d4 is destroyed.' : `Free play: decayed to ${C.describeDie(d)}.`); }
    if (a === 'dt' && d) { const t = $('#fpDT').value; if (!d.traits.includes(t)) { d.traits.push(t); if (d.traits.length > 2) d.traits.shift(); } C.log(S, `Free play: die trait ${C.DIE_TRAITS[t].name}.`); }
    if (a === 'set' && d) {
      const v = Math.max(1, Math.min(12, +$('#fpVal').value || 1));
      const f = C.activeFaces(d).find(x => C.val(x) === v);
      if (f) d.up = d.faces.indexOf(f); else { C.showing(d).v = v; C.showing(d).tmpV = null; }
      C.log(S, `Free play: a die now shows ${v}${f ? '' : ' (printed on its showing face)'}.`);
    }
    A().renderAll(); A().refreshPreview(); render();
  });
}

// ---------------------------------------------------------------- walkthroughs
const parts = (...ps) => ({ kind: 'parts', parts: ps });
const PAIR = { kind: 'kind', n: 2 }, THREE = { kind: 'kind', n: 3 }, STR = { kind: 'str' };
const wish = need => ({ type: 'wish', need, bonus: { rr: 2 } });
function fixture(o) {
  const S = C.newRun(o.seed || 4242, TUNING);
  S.dice = [];
  (o.dice || [6, 6, 6, 6]).forEach(sz => S.dice.push(C.newDie(S, sz)));
  (o.charms || []).forEach(id => C.gainCharm(S, id));
  if (o.bouquets != null) S.bouquets = o.bouquets;
  if (o.round) S.round = o.round;
  S.parasols = o.parasols || 0; S.nets = o.nets || 0;
  Object.entries(o.counts || {}).forEach(([t, n]) => { S.levels[t].count = n; });
  (o.sleeves || []).forEach((id, i) => { S.sleeves[i] = id; });
  const reqs = (o.requests || []).slice();
  while (reqs.length < 6) reqs.push(wish(parts(PAIR)));
  S.offers = { encounters: [{ kind: o.kind || 'matinee', name: C.KIND_NAMES[o.kind || 'matinee'], goal: o.goal ?? 100000, bounty: 3, rule: o.rule || null,
    requests: reqs.map(r => ({ type: r.type, need: r.need, depth: r.depth || 1, mastery: C.printedMastery(r.need), bonus: r.bonus || { rr: 1 }, result: null, via: null, scandal: r.scandal })) }], favour: null };
  S.log = []; C.log(S, 'Walkthrough scene set.');
  P.S = S;
  A().hideScreen(); A().hideOverlay(); A().resetStage();
  document.getElementById('curtain').classList.add('open');
  P.ui.pauseBeforeTurn = true;
  P.ui.stepHook = (kind, arg) => { hooks[kind] = arg; };
  S.forced = o.forced.slice();
  A().beginEncounter(0);
  return S;
}
const hooks = {};
const dieAt = i => P.S.dice[i].id;
const rollNext = vals => { P.S.forced = vals.slice(); P.ui.hintText = ''; return A().newTurn(); };
const SCEN = [
  { title: 'Full house', desc: 'Five d6s land 5 5 5 2 2. Before you commit, the programme at the bottom previews the line-up and its acts at base value, and the dice left out are dimmed; the total in the Commit disc is counted on commit. Three 5s score (30 + 15 Applause) × 3 Encore = 135. The Pair of 2s scores (10 + 4) × 2 = 28. Ensemble ×2 and Éclat ×1 give 326, the worked example from the ledger. Every die scores, so Momentum follows.',
    steps: [
      ['Set the scene: five d6s land 5 5 5 2 2', () => fixture({ dice: [6, 6, 6, 6, 6], forced: [5, 5, 5, 2, 2] })],
      ['Commit the turn', () => A().doCommit()],
      ['Momentum: upgrade a die showing 2 to a d8', () => hooks.momentum && hooks.momentum({ upgrade: dieAt(3) })],
    ] },
  { title: 'Dice by size', desc: 'Each size has its own solid: a bone d4 tetrahedron, the ivory d6 cube, a jade d8 octahedron, a lapis d10 trapezohedron and a gilt d12 dodecahedron. In the settings menu (the gear), the flat setting draws them as a yellow triangle, a red square, a blue diamond, a green kite and a black pentagon. Every face shows a numeral; 6 and 9 are underlined.',
    steps: [
      ['Set the scene: one die of each size', () => fixture({ dice: [4, 6, 8, 10, 12], forced: [3, 5, 7, 9, 11] })],
      ['Reroll them all to watch them tumble', () => { P.S.forced = []; A().selectDice(P.S.dice.map(d => d.id)); A().doReroll(); }],
      ['Switch the dice setting (the gear): solids or flat shapes', () => A().setDice(P.settings.dice === 'flat' ? 'solid' : 'flat')],
      ['Switch it back', () => A().setDice(P.settings.dice === 'flat' ? 'solid' : 'flat')],
    ] },
  { title: 'Heckle, decay, upgrade', desc: 'Turn 1 carries a Heckle asking for a Straight, and you hold no Parasol. The dice land 1 1 3 6, so the Pair of 1s misses it. You choose which die decays: its two highest faces go dormant, not discarded (ADR-0001), so the cube becomes a tetrahedron reading 1 2 3 4. An upgrade then reactivates those exact faces.',
    steps: [
      ['Set the scene: a Heckle wants a Straight; dice land 1 1 3 6', () => fixture({ forced: [1, 1, 3, 6], requests: [{ type: 'heckle', need: parts(STR) }] })],
      ['Commit: the Heckle fails', () => A().doCommit()],
      ['Decay the die showing 3', () => hooks.heckle && hooks.heckle(dieAt(2))],
      ['Upgrade that die, as the shop would', () => { const d = P.S.dice[2]; C.upgrade(P.S, d); C.log(P.S, `Walkthrough: upgraded back to ${C.describeDie(d)}.`); A().renderAll(); open(); tab = 1; render(); }],
    ] },
  { title: 'Parasol and Safety net', desc: 'Turn 1 is a Heckle for a Straight. Patient Hands grants a Parasol when you commit without rerolling, once per encounter, and that Parasol shelters the dice at once. Turn 2 is a Snub for a Three of a kind; you hold one Safety net from the start, and it keeps the score. Both failures are warded, so the performance stays clean.',
    steps: [
      ['Set the scene: Patient Hands, 1 Safety net; dice land 2 2 5 6', () => fixture({ charms: ['patient'], nets: 1, forced: [2, 2, 5, 6], requests: [{ type: 'heckle', need: parts(STR) }, { type: 'snub', need: parts(THREE) }] })],
      ['Commit without rerolling: a Parasol takes the Heckle', () => A().doCommit()],
      ['Roll turn 2: 2 2 5 6 again', () => rollNext([2, 2, 5, 6])],
      ['Commit: the Safety net catches the Snub', () => A().doCommit()],
    ] },
  { title: 'Mastery answers requests', desc: 'Pair has been scored 6 times: one star, so it answers General requests naming it. Turn 1 is a Snub for “a Pair”; it shows as covered before you roll, and even 1 3 5 6 keeps its score. Turn 2 asks for two Pairs, a Qualified request that needs two stars. Pair stands at 11 scorings; scoring a Pair now earns the twelfth and the second star, which answers the request on the spot.',
    steps: [
      ['Set the scene: Pair at 6 scorings; dice land 1 3 5 6', () => fixture({ counts: { pair: 6 }, forced: [1, 3, 5, 6], requests: [{ type: 'snub', need: parts(PAIR) }, { type: 'heckle', need: parts(PAIR, PAIR), depth: 2 }] })],
      ['Commit: Mastery answers the Snub', () => A().doCommit()],
      ['Set Pair to 11 scorings, then roll 2 2 5 6', () => { P.S.levels.pair.count = 11; C.log(P.S, 'Walkthrough: Pair set to 11 scorings.'); rollNext([2, 2, 5, 6]); }],
      ['Commit: the second star answers “two Pairs”', () => A().doCommit()],
    ] },
  { title: 'The Claque', desc: 'A Heckle wants a Straight and the dice land 1 1 3 6. The Claque waits in the left Sleeve: click it before committing and the request counts as fulfilled whatever the roll, paying its bouquets and its bonus (+1 reroll here).',
    steps: [
      ['Set the scene: a Claque in a Sleeve; dice land 1 1 3 6', () => fixture({ sleeves: ['claque'], forced: [1, 1, 3, 6], requests: [{ type: 'heckle', need: parts(STR), bonus: { rr: 1 } }] })],
      ['Use the Claque (or click it in the right column)', () => { const err = C.useAlteration(P.S, 0, []); if (err) A().flash(err); A().renderAll(); A().refreshPreview(); }],
      ['Commit: the Claque answers the Heckle', () => A().doCommit()],
    ] },
  { title: 'Bow after an early finish', desc: 'The goal is 300. Four 5s score 560 on turn 1, and the goal is reached with five turns left. Bow: the encounter ends with its bounty. The five requests left unplayed pay nothing, and a performance stopped at the goal earns no Ovation.',
    steps: [
      ['Set the scene: goal 300; 5 5 5 5 1', () => fixture({ dice: [6, 6, 6, 6, 6], forced: [5, 5, 5, 5, 1], goal: 300 })],
      ['Commit: the goal is reached', () => A().doCommit()],
      ['Bow', () => { const b = hooks.bowOffer && hooks.bowOffer.querySelector('[data-bow]'); if (b) b.click(); }],
    ] },
  { title: 'Charm order', desc: 'Loaded Die adds +0.5 Éclat and Quintessence multiplies Éclat by 3 on four of a kind. With Loaded Die first: (1 + 0.5) × 3 = 4.5, and the turn scores 2,394. Swapped, it becomes 1 × 3 + 0.5 = 3.5 and would score 1,862. The programme previews only the acts, so the total shows on commit; restart and commit after one swap to see 1,862. A fifth die sits out, so Momentum stays quiet.',
    steps: [
      ['Set the scene: Loaded Die, then Quintessence; 4 4 4 4 1', () => fixture({ dice: [6, 6, 6, 6, 6], charms: ['loaded', 'quint'], forced: [4, 4, 4, 4, 1] })],
      ['Swap the two Charms', () => { C.moveCharm(P.S, 0, 1); C.log(P.S, 'Walkthrough: Quintessence now triggers before Loaded Die.'); A().renderAll(); A().refreshPreview(); }],
      ['Swap them back', () => { C.moveCharm(P.S, 0, 1); C.log(P.S, 'Walkthrough: Loaded Die triggers first again.'); A().renderAll(); A().refreshPreview(); }],
      ['Commit and watch Éclat build', () => A().doCommit()],
    ] },
  { title: 'Curtain call and Ovation', desc: 'The goal of 300 falls on turn 1, with five turns left. Call the curtain: every remaining turn is played, and each Wish asks for a Pair. When all six requests are answered, the Ovation offers its choice. The pool already holds 8 dice, so a new d6 must replace one of them.',
    steps: [
      ['Set the scene: a full pool of 8 d6s, goal 300; 5 5 5 5 1 3 6 6', () => fixture({ dice: [6, 6, 6, 6, 6, 6, 6, 6], forced: [5, 5, 5, 5, 1, 3, 6, 6], goal: 300 })],
      ['Commit: the goal is reached on turn 1', () => A().doCommit()],
      ['Curtain call: turns 2 to 6 will be played', () => { const b = hooks.bowOffer && hooks.bowOffer.querySelector('[data-go]'); if (b) b.click(); }],
      ['Roll turn 2: 3 3 1 2 4 6 1 2', () => rollNext([3, 3, 1, 2, 4, 6, 1, 2])],
      ['Commit turn 2: its Wish for a Pair is answered', () => A().doCommit()],
      ['Roll turn 3: 3 3 1 2 4 6 1 2', () => rollNext([3, 3, 1, 2, 4, 6, 1, 2])],
      ['Commit turn 3: its Wish for a Pair is answered', () => A().doCommit()],
      ['Roll turn 4: 3 3 1 2 4 6 1 2', () => rollNext([3, 3, 1, 2, 4, 6, 1, 2])],
      ['Commit turn 4: its Wish for a Pair is answered', () => A().doCommit()],
      ['Roll turn 5: 3 3 1 2 4 6 1 2', () => rollNext([3, 3, 1, 2, 4, 6, 1, 2])],
      ['Commit turn 5: its Wish for a Pair is answered', () => A().doCommit()],
      ['Roll turn 6: 3 3 1 2 4 6 1 2', () => rollNext([3, 3, 1, 2, 4, 6, 1, 2])],
      ['Commit turn 6: its Wish for a Pair is answered', () => A().doCommit()],
      ['Continue: the Ovation offers its choice', () => { const b = hooks.cashout && hooks.cashout.querySelector('[data-next]'); if (b) b.click(); }],
      ['Choose a new d6: the pool is full', () => hooks.ovation && hooks.ovation('die')],
      ['Discard the first die for it', () => hooks.placeDie && hooks.placeDie(dieAt(0))],
    ] },
  { title: 'Skipping for Favours', desc: 'Round 2 offers “an encore of favour”: the next Favour is doubled. Skip it, then skip round 3, whose Favour is a permanent d6: two d6s join the pool. Stage Door, which you hold, grows with each skipped round (×1.5 Éclat after two).',
    steps: [
      ['Set the scene: round 2, Stage Door held', () => { close(); A().startRun(77); const S = P.S; C.gainCharm(S, 'stagedoor'); A().jumpRound(2); S.offers.favour = 'double'; A().goRound(); }],
      ['Skip round 2', () => { const b = document.querySelector('#overlay [data-skip]'); if (b) b.click(); }],
      ['Make round 3’s Favour a d6, then skip it', () => { P.S.offers.favour = 'd6'; A().goRound(); setTimeout(() => { const b = document.querySelector('#overlay [data-skip]'); if (b) b.click(); }, 50); }],
    ] },
  { title: 'Momentum', desc: 'Momentum triggers when every die in the pool scores. Two pair from 3 3 6 6 uses all four dice. Choose an upgrade: a d6 has no dormant faces, so the d8 gains new faces 7 and 8.',
    steps: [
      ['Set the scene: 3 3 6 6', () => fixture({ forced: [3, 3, 6, 6] })],
      ['Commit: every die scores', () => A().doCommit()],
      ['Upgrade the first die', () => hooks.momentum && hooks.momentum({ upgrade: dieAt(0) })],
    ] },
  { title: 'Strain', desc: 'Nudge starts at Strain 0. Its first use is free, then uses cost 2 and 4 bouquets while Strain climbs to 3. The next encounter lowers Strain by one step, to 2.',
    steps: [
      ['Set the scene: 20 bouquets; dice land 1 2 4 6', () => fixture({ bouquets: 20, forced: [1, 2, 4, 6] })],
      ['Nudge the 1 up: free, Strain 0 → 1', () => A().useTrickNow(0, { die: dieAt(0), dir: 1 })],
      ['Nudge it again: 2 bouquets, Strain → 2', () => A().useTrickNow(0, { die: dieAt(0), dir: 1 })],
      ['Nudge a third time: 4 bouquets, Strain → 3', () => A().useTrickNow(0, { die: dieAt(0), dir: 1 })],
      ['Move to the next encounter: Strain drops to 2', () => { const S = P.S; S.enc.score = S.enc.goal; C.finishEncounter(S); S.pending = []; C.leaveShop(S); S.forced = [1, 2, 4, 6]; A().beginEncounter(0); }],
    ] },
  { title: 'Double Take', desc: 'With Double Take, four 6s also count as two Pairs. Ensemble becomes ×2, Twin Flame adds +8 Encore twice, and a Wish for “two Pairs” is fulfilled.',
    steps: [
      ['Set the scene: Double Take and Twin Flame; 6 6 6 6 2', () => fixture({ dice: [6, 6, 6, 6, 6], charms: ['doubletake', 'twin'], forced: [6, 6, 6, 6, 2], requests: [{ type: 'wish', need: parts(PAIR, PAIR), depth: 2, bonus: { rr: 2 } }] })],
      ['Commit the turn', () => A().doCommit()],
    ] },
  { title: 'The Weight', desc: 'A Jury under The Weight: 1s and 2s score nothing. The dice land 1 1 2 2 5 6. The search still forms acts from muted dice, but they add no Applause, so the highest arrangement may leave them out.',
    steps: [
      ['Set the scene: The Weight; 1 1 2 2 5 6', () => fixture({ kind: 'jury', rule: 'weight', dice: [6, 6, 6, 6, 6, 6], forced: [1, 1, 2, 2, 5, 6] })],
      ['Commit the turn', () => A().doCommit()],
    ] },
];
let running = null, stepIdx = 0;
function startScenario(i) {
  running = i; stepIdx = 0; close(); renderWT();
}
function renderWT() {
  if (running == null) { wt.style.display = 'none'; return; }
  const sc = SCEN[running];
  wt.style.display = 'block';
  wt.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:16px">${esc(sc.title)}</b><button id="wtX" style="font-size:12px;text-decoration:underline">end walkthrough</button></div>
    <details ${stepIdx === 0 ? 'open' : ''} style="margin:4px 0 6px"><summary style="cursor:pointer;font-size:12px;color:#72695A">What to watch</summary><p style="margin:4px 0 0;font-size:12.5px">${esc(sc.desc)}</p></details>
    <div class="steps">${sc.steps.map(([label], k) => `<button data-k="${k}" class="${k < stepIdx ? 'done' : k === stepIdx ? 'next' : ''}" ${k !== stepIdx ? 'disabled' : ''}>${k + 1}. ${esc(label)}</button>`).join('')}</div>
    ${stepIdx >= sc.steps.length ? '<p style="margin-top:8px;font-size:13px">Done. Restart from step 1 in the notebook, or keep playing freely from here.</p>' : ''}`;
  wt.querySelector('#wtX').onclick = () => { running = null; P.ui.pauseBeforeTurn = false; P.ui.stepHook = null; renderWT(); };
  wt.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const ph = P.ui.phase;
    if (ph === 'rolling' || (ph === 'scoring' && !document.querySelector('#overlay.on'))) return;
    const k = +b.dataset.k; stepIdx = k + 1; renderWT();
    sc.steps[k][1]();
  });
}

// ---------------------------------------------------------------- tuning
function tuningHTML() {
  const T = TUNING, num = (id, v, step = 0.05) => `<input data-t="${id}" type="number" step="${step}" value="${v}">`;
  const goals = [1, 2, 3, 5, 6, 7, 10, 12, 13, 15, 17, 18].map(r => { const b = C.baseGoal(r) * T.goalScale; return `<tr><td>${r}</td>${r % 6 === 0 ? `<td colspan="3">${r === 18 ? 'Academy' : 'Jury'} ${Math.round(b * (r === 18 ? T.kindMult.academy : T.kindMult.jury) / 10) * 10}</td>` : ['matinee', 'soiree', 'gala'].map(k => `<td>${Math.round(b * T.kindMult[k] / 10) * 10}</td>`).join('')}</tr>`; }).join('');
  return `<p>Every number here is provisional. Changes apply at once to the running game; new goals apply from the next bill.</p>
    <div class="nbBtns">Goal scale ${num('goalScale', T.goalScale)} Rerolls per encounter ${num('rerolls', T.rerolls, 1)} Turns ${num('turns', T.turns, 1)}</div>
    <div class="nbBtns">Additive Éclat scale ${num('eclatScale', T.eclatScale)} <span style="font-size:12px">(1 means Loaded +4 Mult ≈ +0.5 Éclat)</span></div>
    <div class="nbBtns">Refresh cost ${num('refreshBase', T.refreshBase, 1)} plus ${num('refreshStep', T.refreshStep, 1)} per refresh</div>
    <div class="nbBtns">Goal multipliers: Matinée ${num('km.matinee', T.kindMult.matinee)} Soirée ${num('km.soiree', T.kindMult.soiree)} Gala ${num('km.gala', T.kindMult.gala)} Jury ${num('km.jury', T.kindMult.jury)} Academy ${num('km.academy', T.kindMult.academy)}</div>
    <div class="nbBtns">Bounties: Matinée ${num('bo.matinee', T.bounty.matinee, 1)} Soirée ${num('bo.soiree', T.bounty.soiree, 1)} Gala ${num('bo.gala', T.bounty.gala, 1)} Jury ${num('bo.jury', T.bounty.jury, 1)}</div>
    <div class="nbBtns">Bouquets per request, fulfilled or unplayed ${num('reqBouquets', T.reqBouquets, 1)}</div>
    <div class="nbBtns">Mastery stars at ${num('st.0', T.stars[0], 1)} ${num('st.1', T.stars[1], 1)} ${num('st.2', T.stars[2], 1)} scorings</div>
    <h3 style="font-size:17px">Request depth per cycle</h3>
    <p style="font-size:13px">Weights of General, Qualified and Exact requests. A Matinée leans ×1.5 toward General and ×0.5 away from Exact; a Gala or Jury the other way. Compounds replace this share of requests from cycle 2: ${num('compoundShare', T.compoundShare)}</p>
    <table class="t"><tr><th>Cycle</th><th>General</th><th>Qualified</th><th>Exact</th></tr>${[1, 2, 3].map(c => `<tr><td>${c}</td>${[0, 1, 2].map(k => `<td><input data-dm="${c}.${k}" type="number" step="0.05" value="${T.depthMix[c][k]}"></td>`).join('')}</tr>`).join('')}</table>
    <div class="nbBtns">Animation speed <select id="spd">${[0.5, 1, 1.5, 2, 3].map(s => `<option ${P.settings.speed === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
    <h3 style="font-size:17px">Act table</h3>
    <table class="t"><tr><th>Act</th><th>Applause</th><th>Encore</th><th>+Applause per level</th><th>+Encore per level</th></tr>
    ${C.FIG_ORDER.map(t => `<tr><td>${C.FIG_NAMES[t]}</td>${[0, 1, 2, 3].map(k => `<td><input data-f="${t}.${k}" type="number" value="${T.figs[t][k]}"></td>`).join('')}</tr>`).join('')}</table>
    <h3 style="font-size:17px">Goals by round (Loaded’s curve over 18 rounds)</h3>
    <table class="t"><tr><th>Round</th><th>Matinée</th><th>Soirée</th><th>Gala</th></tr>${goals}</table>`;
}
function wireTuning() {
  inn.querySelectorAll('[data-t]').forEach(el => el.onchange = () => {
    const k = el.dataset.t, v = +el.value;
    if (k.startsWith('km.')) TUNING.kindMult[k.slice(3)] = v;
    else if (k.startsWith('bo.')) TUNING.bounty[k.slice(3)] = v;
    else if (k.startsWith('st.')) TUNING.stars[+k.slice(3)] = v;
    else TUNING[k] = v;
    if (P.S) P.S.tuning = TUNING;
    A().refreshPreview(); render();
  });
  inn.querySelectorAll('[data-dm]').forEach(el => el.onchange = () => { const [c, k] = el.dataset.dm.split('.'); TUNING.depthMix[c][+k] = Math.max(0, +el.value); if (P.S) P.S.tuning = TUNING; });
  inn.querySelectorAll('[data-f]').forEach(el => el.onchange = () => { const [t, k] = el.dataset.f.split('.'); TUNING.figs[t][+k] = +el.value; if (P.S) P.S.tuning = TUNING; A().refreshPreview(); });
  const sp = $('#spd'); if (sp) sp.onchange = () => { P.settings.speed = +sp.value; };
}

// ---------------------------------------------------------------- layout
function render() {
  if (!nb.classList.contains('on')) return;
  inn.innerHTML = `<button id="nbClose">Close (Esc)</button>
    <h2>Curios V9 notebook</h2>
    <div class="q">${esc(QUESTION)}</div>
    <p><b>How a turn works.</b> Every die rolls. Click dice and press Reroll to spend the encounter’s shared reroll budget. Tricks and Alterations act on showing faces. Commit scores the single best line-up and checks the crowd’s request. Reach the goal within six turns or the run ends.</p>
    <p><b>New in V9.</b> Requests left unplayed pay nothing. Reaching the goal before turn 6 opens the choice between Bow and Curtain call, once. An Ovation needs all six requests played and fulfilled or warded. The pool holds 8 dice at most. Each request prints its Mastery, such as “Pair, two stars”.</p>
    <p><b>The interface, after mock-up C.</b> The run line at the top shows the eighteen rounds in three cycles, each Jury larger and the Academy last. Below it, the performance line shows the six requests as shapes: a yellow circle for a Wish, a red triangle for a Heckle, a black bar for a Snub, a violet crescent for a Scandal. The current one opens into its text, depth, printed Mastery and stakes; played ones are stamped. The score rises on a vertical line at the left. Dice land at random on the stage. Rerolls, Parasols, Safety nets, Tricks and Sleeves sit on the right, Charms along the bottom in slot order (drag to reorder), and the programme with the Commit disc at the bottom right. The gear opens the settings: dice as solids or flat shapes, sound, the Acts table and this notebook.</p>
    <div class="tabs">${['Walkthroughs', 'Current state', 'Free play', 'Tuning', 'Placeholders and assumptions'].map((t, i) => `<button data-tab="${i}" class="${tab === i ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div id="nbBody">${[walkHTML, stateHTML, freeHTML, tuningHTML, notesHTML][tab]()}</div>`;
  $('#nbClose').onclick = close;
  inn.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = +b.dataset.tab; render(); });
  if (tab === 0) inn.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => startScenario(+b.dataset.sc));
  if (tab === 2) wireFree();
  if (tab === 3) wireTuning();
}
function walkHTML() {
  return `<p>Each walkthrough resets to a fixed scene with forced rolls, so it plays out the same way every time. Its steps appear in a panel at the bottom left of the window.</p>` +
    SCEN.map((s, i) => `<div class="scen"><b>${esc(s.title)}</b><p style="font-size:14px">${esc(s.desc)}</p><div class="nbBtns"><button data-sc="${i}">Start this walkthrough (${s.steps.length} steps)</button></div></div>`).join('');
}
function notesHTML() {
  return `<p>These parts are not designed yet or were settled only for this prototype. See the V9 FINDINGS.md for the full list.</p><ul style="margin-left:20px">
    <li><span class="ph">placeholder</span> Scandal effects: ${Object.values(C.SCANDALS).map(s => esc(s.name.toLowerCase() + ', ' + s.desc)).join('; ')}.</li>
    <li><span class="ph">placeholder</span> The concrete request pool per depth. General: a Pair, a Three of a kind, a Straight. Qualified: a Straight of 5 or more, a Four of a kind, two Pairs, two acts, 4 dice scoring. Exact: a Pair, Three of a kind or Straight naming a value, three acts, 5 dice scoring. Compounds from cycle 2 pair one of these with a Pair or a Three of a kind.</li>
    <li><span class="ph">placeholder</span> Charm names keep their Loaded or V5 origin. Grand Finale and Last Call trigger on turn 6 only, so they reward a Curtain call.</li>
    <li><span class="ph">watch</span> Finishing on turn 1 counts as a clean performance. 2 bouquets per request may inflate the economy. Request bonuses are to be reworked further.</li>
    <li>Assumption: a request part is answered by Mastery through any act that would satisfy it: “a Pair” through Pair, Three, Four, Five or Six of a kind; “a Straight” through any straight. The best star count among them counts.</li>
    <li>Assumption: “two Pairs” and “two Three of a kinds” are counts, so they are Qualified and need two stars on that act.</li>
    <li>Assumption: Parasols and Safety nets granted by a turn’s scoring (Patient Hands, Sheltering, Soft Landing) can ward that same turn’s request.</li>
    <li>Assumption: “−1 Strain on a Trick” eases the Trick with the most Strain. A Wish’s free Alteration is lost when both Sleeves are full.</li>
    <li>Assumption: the Claque is sold among Alterations at the same price, and the Alteration Favour never offers it.</li>
    <li>Assumption: Aftercare’s Parasol comes only after a Heckle actually decays a die.</li>
    <li>Assumption: the search maximises score only; it does not avoid a Heckle or a Scandal when a lower score would fulfil it. A Snub is avoided naturally, because missing it scores zero.</li>
    <li>Assumption: copies in a Charm stack add their effect again, and multiplying Charms apply once per copy.</li>
    <li>Interface assumption: Charm roundels are drawn from each Charm’s id and rarity (one ring Common, two Uncommon, a yellow band Rare); seven follow the mock-up by hand. Alterations are diamonds, Tricks triangles, act levels three bars.</li>
    <li>Interface assumption: choices during play (Heckle, Momentum, Ovation, upgrades) open as a band across the stage; the bill, the shop, the cash-out and the Acts table take the page below the run line.</li>
    <li>Assumption: shop prices are 3 per Alteration or Claque, 4 per act level, 6 per Trick or d6, 7 per die upgrade, 4 for the Hermit and 5 for the Oracle.</li></ul>`;
}
function open() { nb.classList.add('on'); render(); }
function close() { nb.classList.remove('on'); }
nb.addEventListener('click', e => { if (e.target === nb) close(); });

window.CuriosNotebook = {
  open, close, tuning: () => TUNING,
  // For headless checks: start a walkthrough by index and read the list.
  walk: startScenario, scenarios: () => SCEN.map(sc => ({ title: sc.title, steps: sc.steps.length })),
  refresh() { if (nb.classList.contains('on') && tab === 1) render(); },
};
})();
