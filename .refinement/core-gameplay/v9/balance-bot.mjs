// Balance bot for the V9 prototype: plays naive runs against the DOM-free rules model.
// Usage: node balance-bot.mjs [runs] [reqBouquets or -] [policy] [bounty bonus] [goal scale]
//   policy at the goal: 'clean' (default) calls the curtain while an Ovation is still possible and bows otherwise;
//   'bow' always bows; 'curtain' always calls the curtain.
//   bounty bonus: bouquets added to every bounty, to test compensation for unplayed requests no longer paying.
// Method (as in V8): pick the first offered encounter, never skip, reroll non-scoring dice at random,
// buy shop offers at random, use a Claque when the roll would miss a Heckle, Snub or Scandal, answer
// every choice at random. With a full pool, a new die replaces the smallest die if it is no larger.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '../../../prototypes/curios/curios.v9.prototype.html'), 'utf8');
const model = html.slice(html.indexOf('<script>') + 8, html.indexOf('</script>'));
const C = new Function(model + '\nreturn Curios;')();

const RUNS = +(process.argv[2] || 200), REQBQ = process.argv[3] != null && process.argv[3] !== '-' ? +process.argv[3] : null;
const POLICY = process.argv[4] || 'clean', BOUNTY = +(process.argv[5] || 0), GOAL = +(process.argv[6] || 1);
let bs = 12345;
const br = () => { bs = (bs * 16807) % 2147483647; return bs / 2147483647; };
const bpick = a => a[Math.floor(br() * a.length)];

function settle(S) {
  let guard = 0;
  while (S.pending.length && guard++ < 50) {
    const p = S.pending[0];
    if (p.type === 'heckle') C.resolveHeckle(S, bpick(S.dice).id);
    else if (p.type === 'momentum') { const o = C.momentumOptions(S); o.ups.length ? C.resolveMomentum(S, { upgrade: bpick(o.ups) }) : C.resolveMomentum(S, o.canRevive ? { revive: true } : { bouquets: true }); }
    else if (p.type === 'level') C.chooseLevel(S, bpick(p.options), false);
    else if (p.type === 'ovation') { const o = C.ovationOptions(S); const ch = bpick(['bouquets', 'die', 'upgrades'].filter(k => k === 'bouquets' || o[k])); C.resolveOvation(S, ch); S.stats.ovChoice = S.stats.ovChoice || {}; S.stats.ovChoice[ch] = (S.stats.ovChoice[ch] || 0) + 1; }
    else if (p.type === 'upgradeDie') { const ups = S.dice.filter(d => C.dieSize(d) < 12); if (ups.length) C.resolveUpgrade(S, bpick(ups).id); else S.pending.shift(); }
    else if (p.type === 'placeDie') { const small = S.dice.slice().sort((a, b) => C.dieSize(a) - C.dieSize(b))[0]; C.resolvePlaceDie(S, C.dieSize(small) <= C.dieSize(p.die) ? small.id : null); S.stats.replaced = (S.stats.replaced || 0) + 1; }
    else if (p.type === 'altChoice') C.resolveAltChoice(S, S.sleeves.includes(null) ? p.options[0] : null);
    else S.pending.shift();
  }
}
function shop(S) {
  const order = S.shop.offers.map((_, i) => i).sort(() => br() - 0.5);
  for (const i of order) {
    const o = S.shop.offers[i];
    if (o.sold || br() < 0.5 || S.bouquets < C.offerPrice(S, o)) continue;
    const opt = {};
    if (o.cat === 'level') opt.fig = bpick(o.options);
    if (o.cat === 'upgrade') { const ups = S.dice.filter(d => C.dieSize(d) < 12); if (!ups.length) continue; opt.die = bpick(ups).id; }
    if (o.cat === 'trick' && !S.tricks.includes(null)) opt.replace = Math.floor(br() * 2);
    const r = C.buy(S, i, opt);
    if (r.need) continue;
    settle(S);
  }
}
function play(seed) {
  const T = C.defaultTuning(); if (REQBQ != null) T.reqBouquets = REQBQ;
  for (const k in T.bounty) if (T.bounty[k] > 0) T.bounty[k] += BOUNTY;
  T.goalScale = GOAL;
  const S = C.newRun(seed, T);
  const shops = [];
  while (S.phase === 'round') {
    C.startEncounter(S, 0);
    const E = S.enc;
    let out = 'next';
    while (true) {
      C.startTurn(S);
      for (let k = 0; k < 2 && E.rerolls > 0; k++) {
        const ev = C.evaluate(S, true);
        if (!ev) break; // a lone die hidden by the Fog leaves nothing to preview
        const idle = C.inPlay(S).filter(d => !ev.scoring.includes(d.id)).map(d => d.id);
        if (!idle.length || br() < 0.5) break;
        C.reroll(S, idle);
      }
      const ev = C.evaluate(S, true);
      if (ev && !ev.ok && ev.ctx.req && ev.ctx.req.type !== 'wish') { const i = S.sleeves.indexOf('claque'); if (i >= 0) C.useAlteration(S, i, []); }
      C.commit(S);
      settle(S);
      out = C.endTurn(S);
      if (out === 'bowOffer') {
        const call = POLICY === 'curtain' || (POLICY === 'clean' && C.ovationEarned({ requests: E.requests.filter(q => q.result), maxTurns: E.maxTurns }));
        if (call) { C.takeCurtainCall(S); continue; }
        out = 'won'; bowTurn[E.turn] = (bowTurn[E.turn] || 0) + 1;
      }
      if (out !== 'next') break;
    }
    if (out === 'defeat') break;
    const before = S.stats.spent;
    const played = E.requests.filter(q => q.result).length;
    playedHist[played] = (playedHist[played] || 0) + 1;
    if (C.ovationEarned(E)) ovPlayed[played] = (ovPlayed[played] || 0) + 1;
    curtainHist[E.curtain ? 'curtain' : 'none'] = (curtainHist[E.curtain ? 'curtain' : 'none'] || 0) + 1;
    C.finishEncounter(S);
    settle(S);
    if (S.phase === 'victory') break;
    shop(S);
    shops.push(S.stats.spent - before);
    C.leaveShop(S);
  }
  return { S, shops };
}

const res = [], playedHist = {}, ovPlayed = {}, bowTurn = {}, curtainHist = {};
for (let i = 0; i < RUNS; i++) res.push(play(1000 + i * 7919));
const why = {}; res.filter(r => r.S.phase === 'defeat').forEach(r => { const k = /empty/.test(r.S.defeat) ? 'empty pool' : 'goal missed'; why[k] = (why[k] || 0) + 1; });
const won = res.filter(r => r.S.phase === 'victory').length;
const lostAt = {};
res.filter(r => r.S.phase === 'defeat').forEach(r => { const k = r.S.round <= 5 ? '1-5' : r.S.round === 6 ? '6 (Jury)' : r.S.round < 12 ? '7-11' : r.S.round === 12 ? '12 (Jury)' : r.S.round < 18 ? '13-17' : '18 (Academy)'; lostAt[k] = (lostAt[k] || 0) + 1; });
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const med = a => { if (!a.length) return '–'; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const f1 = x => (Math.round(x * 10) / 10).toString();
console.log(`Runs ${RUNS}, policy ${POLICY}${REQBQ != null ? `, reqBouquets ${REQBQ}` : ''}${BOUNTY ? `, bounty +${BOUNTY}` : ''}: won ${won}; defeats by round ${JSON.stringify(lostAt)}`);
console.log(`Defeats by cause: ${JSON.stringify(why)}`);
const allShops = res.flatMap(r => r.shops);
console.log(`Shop spending: ${f1(avg(allShops))} bouquets per shop visit (median ${med(allShops)}), ${f1(avg(res.map(r => r.S.stats.spent)))} per run`);
const cats = {}; res.forEach(r => Object.entries(r.S.stats.spentOn || {}).forEach(([k, v]) => { cats[k] = (cats[k] || 0) + v; }));
console.log('Spent by kind, per run: ' + Object.entries(cats).map(([k, v]) => `${k} ${f1(v / RUNS)}`).join(', '));
console.log(`Bouquets left at run end: ${f1(avg(res.map(r => r.S.bouquets)))} on average`);
console.log(`At the goal: bows by turn ${JSON.stringify(bowTurn)}; encounters with a Curtain call ${curtainHist.curtain || 0}, without ${curtainHist.none || 0}; dice offered with a full pool ${f1(avg(res.map(r => r.S.stats.replaced || 0)))} per run`);
console.log(`Pool at run end: ${f1(avg(res.map(r => r.S.dice.length)))} dice on average`);
const encs = res.reduce((a, r) => a + r.S.cleared, 0), ov = res.reduce((a, r) => a + r.S.stats.ovations, 0);
console.log(`Ovations: ${ov} in ${encs} cleared encounters (${f1(100 * ov / encs)}%), ${f1(ov / RUNS)} per run`);
const ovByCycle = [0, 0, 0], clByCycle = [0, 0, 0];
res.forEach(r => (r.S.stats.ovationRounds || []).forEach(x => ovByCycle[Math.ceil(x / 6) - 1]++));
res.forEach(r => { const c = r.S.cleared; for (let i = 0; i < c; i++) clByCycle[Math.min(2, Math.floor(i / 6))]++; });
console.log(`Ovation rate by cycle (approx.): ${ovByCycle.map((o, i) => `${i + 1}: ${f1(100 * o / Math.max(1, clByCycle[i]))}%`).join(', ')}`);
console.log('Cleared encounters by requests played (Ovations among them): ' + Object.keys(playedHist).map(k => `${k}: ${playedHist[k]} (${ovPlayed[k] || 0})`).join(', '));
const ch = {}; res.forEach(r => Object.entries(r.S.stats.ovChoice || {}).forEach(([k, v]) => { ch[k] = (ch[k] || 0) + v; }));
console.log(`Requests: ${f1(avg(res.map(r => r.S.stats.fulfilled)))} fulfilled, ${f1(avg(res.map(r => r.S.stats.failed)))} missed, ${f1(avg(res.map(r => r.S.stats.byMastery)))} by Mastery, per run`);
console.log('Stars: share of runs reaching each star, and the median round it was earned');
for (const t of C.FIG_ORDER) {
  if (t === 'high') continue;
  const cols = [1, 2, 3].map(st => { const rs = res.map(r => (r.S.stats.starsAt[t] || {})[st]).filter(x => x != null); return `★${st} ${String(Math.round(100 * rs.length / RUNS)).padStart(3)}% r${String(med(rs)).padStart(2)}`; });
  console.log(`  ${C.FIG_NAMES[t].padEnd(22)} ${cols.join('   ')}`);
}
