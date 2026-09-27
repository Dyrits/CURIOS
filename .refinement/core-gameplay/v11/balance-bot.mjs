// Balance bot for the V11 prototype: plays runs like a human against the DOM-free rules model (round 32, answer 8).
// Usage: node balance-bot.mjs [runs] [policy] [goal scale] [price scale]
//   policy at the goal: 'clean' (default) calls the curtain while an Ovation is still possible and bows otherwise;
//   'bow' always bows; 'curtain' always calls the curtain. Goal and price scales default to the tuning's (3 and 2).
// Method:
//   Rolls. While the turn's request is unmet and the pool could meet it, the bot keeps the dice that build toward it
//   (the most common value for an n of a kind, the fullest window for a straight, the highest die for a High die) and
//   rerolls the rest, up to 3 rerolls. Otherwise it keeps its scoring dice and rerolls the others, spending about its
//   share of the rerolls left per turn left, and none once the turn's score reaches the goal.
//   Fit (answer 23). When the line-up misses the request and another answers it, the bot fits a Snub always, a Heckle
//   or Scandal unless only the score reaches the goal, and a Wish when it costs at most a fifth of the score.
//   A Claque is used when the roll would still miss a Heckle, Snub or Scandal.
//   Shop. From the cleared screen, the bot skips the shop, and collects the payout, when it holds fewer bouquets than
//   the cheapest Charm (answer 22); otherwise it goes in. There it buys, one at a time, the ware that raises its mean
//   score the most per bouquet over 64 fixed rolls of its pool: Charms (replacing the weakest when the slots are full),
//   act levels (the best of the offered acts), The Oracle and The Twins (copying its largest die). It buys a
//   Claque when a Sleeve is empty and bouquets remain. It never refreshes, sells, or buys a Patronage.
//   Other choices. The first encounter offered is played and no round is skipped. A Heckle takes the smallest die,
//   Momentum and upgrades raise the largest die below D12, an Ovation takes a die, then upgrades, then bouquets, a new
//   die with a full pool replaces the smallest die if it is no larger, and a Favour's level raises the most-scored act.
//   Tricks go unused and a Jury's Trick is taken at random, as in V10.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '../../../prototypes/curios/curios.v11.prototype.html'), 'utf8');
const model = html.slice(html.indexOf('<script>') + 8, html.indexOf('</script>'));
const C = new Function(model + '\nreturn Curios;')();

const RUNS = +(process.argv[2] || 200), POLICY = process.argv[3] || 'clean';
const GOAL = process.argv[4] ? +process.argv[4] : null, PRICE = process.argv[5] ? +process.argv[5] : null;
let bs = 12345;
const br = () => { bs = (bs * 16807) % 2147483647; return bs / 2147483647; };
const bpick = a => a[Math.floor(br() * a.length)];
const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

const sizeOf = d => C.dieSize(d);
const bySize = (a, b) => sizeOf(a) - sizeOf(b);
const mostScored = S => C.FIG_ORDER.slice().sort((a, b) => S.levels[b].count - S.levels[a].count)[0];

function settle(S) {
  let guard = 0;
  while (S.pending.length && guard++ < 50) {
    const p = S.pending[0];
    if (p.type === 'heckle') C.resolveHeckle(S, S.dice.slice().sort(bySize)[0].id);
    else if (p.type === 'momentum') {
      const o = C.momentumOptions(S);
      if (o.ups.length) C.resolveMomentum(S, { upgrade: o.ups.map(id => S.dice.find(d => d.id === id)).sort(bySize).pop().id });
      else C.resolveMomentum(S, o.canRevive ? { revive: true } : { bouquets: true });
    }
    else if (p.type === 'level') C.chooseLevel(S, p.options.includes(mostScored(S)) ? mostScored(S) : p.options.slice().sort((a, b) => S.levels[b].count - S.levels[a].count)[0], false);
    else if (p.type === 'ovation') { const o = C.ovationOptions(S); const ch = o.die && !o.full ? 'die' : o.upgrades ? 'upgrades' : 'bouquets'; C.resolveOvation(S, ch); bump(stats.ovChoice, ch); }
    else if (p.type === 'upgradeDie') { const ups = S.dice.filter(d => sizeOf(d) < 12).sort(bySize); if (ups.length) C.resolveUpgrade(S, ups.pop().id); else S.pending.shift(); }
    else if (p.type === 'placeDie') { const small = S.dice.slice().sort(bySize)[0]; C.resolvePlaceDie(S, sizeOf(small) <= sizeOf(p.die) ? small.id : null); stats.replaced++; }
    else if (p.type === 'altChoice') C.resolveAltChoice(S, S.sleeves.includes(null) ? p.options[0] : null);
    else if (p.type === 'trickChoice') {
      const id = bpick(p.options), held = S.tricks.some(t => t && t.id === id);
      C.resolveTrickChoice(S, id, held || S.tricks.includes(null) ? null : br() < 0.5 ? Math.floor(br() * 2) : null);
    }
    else S.pending.shift();
  }
}

// ---------------------------------------------------------------- rolls
// The dice to keep while aiming for a need, or null when the need names no act (then the bot plays for score).
function keepFor(S, need) {
  if (!need.parts) return null;
  const dice = C.inPlay(S).filter(d => !d.hidden).map(d => ({ d, v: C.val(C.showing(d)), wild: C.isWild(S, d), can: new Set(C.activeFaces(d).map(C.val)) }));
  const used = new Set(), keep = [];
  const free = () => dice.filter(x => !used.has(x.d.id));
  const take = x => { used.add(x.d.id); keep.push(x.d.id); };
  const top = Math.max(...dice.flatMap(x => [...x.can]), 0);
  const order = need.parts.slice().sort((a, b) => (b.kind === 'str') - (a.kind === 'str') || (b.kind === 'kind' ? b.n : 0) - (a.kind === 'kind' ? a.n : 0));
  for (const p of order) {
    if (p.kind === 'kind') {
      let best = null;
      for (let v = 1; v <= 12; v++) {
        if (p.v != null && v !== p.v) continue;
        const able = free().filter(x => x.wild || x.can.has(v));
        if (able.length < p.n) continue;
        const have = able.filter(x => x.wild || x.v === v).slice(0, p.n);
        if (!best || have.length > best.have.length || (have.length === best.have.length && v > best.v)) best = { v, have };
      }
      if (!best) return [];
      best.have.forEach(take);
    } else if (p.kind === 'str') {
      const L = p.len || 4;
      let best = null;
      for (let s = p.v ?? 1; s <= (p.v ?? 12 - L + 1) && s + L - 1 <= top; s++) {
        const have = [];
        for (let v = s; v < s + L; v++) { const x = free().find(y => !have.includes(y) && (y.v === v || y.wild)); if (x) have.push(x); }
        if (!best || have.length > best.have.length || (have.length === best.have.length && s > best.s)) best = { s, have };
      }
      if (!best || free().length < L) return [];
      best.have.forEach(take);
    } else if (p.kind === 'high') {
      const x = free().filter(y => p.v == null || y.v === p.v || y.wild).sort((a, b) => b.v - a.v)[0];
      if (x) take(x);
    }
  }
  return keep;
}

function playTurn(S) {
  const E = S.enc, q = E.requests[E.turn - 1] || null;
  let chase = 0;
  while (E.rerolls > 0) {
    const ev = C.evaluate(S, true);
    if (!ev) break; // a lone die hidden by the Fog leaves nothing to preview
    const scoreDone = E.score + ev.total >= E.goal;
    let keep = null;
    if (q && !ev.ok && chase < 3) {
      keep = keepFor(S, q.need);
      if (keep && !keep.length) keep = null; // the pool cannot build it: play for score
      if (keep) chase++;
    }
    if (!keep) {
      if (scoreDone) break;
      const turnsLeft = E.maxTurns - E.turn + 1, share = Math.ceil(E.rerolls / turnsLeft);
      if (stats.turnRerolls >= share) break;
      keep = ev.scoring;
    }
    const ids = C.inPlay(S).map(d => d.id).filter(id => !keep.includes(id));
    if (!ids.length) break;
    C.reroll(S, ids);
    stats.turnRerolls++;
  }
  let ev = C.evaluate(S, true);
  if (ev && ev.alt && ev.alt.fit === 'request') {
    const fits = q.type === 'snub' || (q.type !== 'wish' && !(E.score + ev.total >= E.goal && E.score + ev.alt.total < E.goal)) || ev.alt.total >= 0.8 * ev.total;
    bump(stats.fit, fits ? 'request' : 'score');
    if (fits) { E.ts.fit = 'request'; ev = C.evaluate(S, true); }
  }
  if (ev && !ev.ok && q && q.type !== 'wish') { const i = S.sleeves.indexOf('claque'); if (i >= 0 && !C.useAlteration(S, i, [])) stats.claques++; }
}

// ---------------------------------------------------------------- shop
// Mean score of the pool over fixed rolls, outside any request. The same draws serve every ware compared.
const DRAWS = Array.from({ length: 64 }, () => Array.from({ length: C.MAX_DICE }, () => br()));
function meanScore(S0) {
  const S = structuredClone(S0);
  S.pending = []; S.log = [];
  S.offers = { encounters: [{ kind: 'matinee', name: 'Trial', goal: 1e12, bounty: 0, rule: null, requests: [] }] };
  C.startEncounter(S, 0);
  let sum = 0;
  for (const u of DRAWS) {
    S.dice.forEach((d, i) => { const act = d.faces.map((f, j) => [f, j]).filter(([f]) => f.on); d.up = act[Math.floor(u[i] * act.length)][1]; });
    const ev = C.evaluate(S, false);
    sum += ev ? ev.total : 0;
  }
  return sum / DRAWS.length;
}
const SCORED = new Set(['charm', 'level', 'oracle', 'twins']);
// Each way to buy offer i, as buy options; charms with full slots try every slot to replace.
function buyOptions(S, o) {
  if (o.cat === 'level') return o.options.map(fig => ({ fig }));
  if (o.cat === 'charm' && !S.charms.some(J => J.id === o.id) && S.charms.length >= S.charmSlots) return S.charms.map((_, replace) => ({ replace }));
  if (o.cat === 'spectacle' && o.id === 'twins') return [{ die: S.dice.slice().sort(bySize).pop().id }];
  return [{}];
}
function shop(S) {
  for (let guard = 0; guard < 10; guard++) {
    const base = meanScore(S);
    let best = null;
    S.shop.offers.forEach((o, i) => {
      if (o.sold || S.bouquets < C.offerPrice(S, o) || !SCORED.has(o.cat === 'spectacle' ? o.id : o.cat)) return;
      for (const opt of buyOptions(S, o)) {
        const T = structuredClone(S);
        if (!C.buy(T, i, opt).ok) continue;
        settle(T);
        const gain = meanScore(T) - base, rate = gain / Math.max(1, C.offerPrice(S, o));
        if (gain > 0.02 * base && (!best || rate > best.rate)) best = { i, opt, rate };
      }
    });
    if (!best) break;
    const o = S.shop.offers[best.i];
    C.buy(S, best.i, best.opt);
    bump(stats.bought, o.cat === 'spectacle' ? o.id : o.cat);
    settle(S);
  }
  const i = S.shop.offers.findIndex(o => !o.sold && o.cat === 'alt' && o.id === 'claque');
  if (i >= 0 && S.sleeves.includes(null) && S.bouquets >= C.offerPrice(S, S.shop.offers[i])) { C.buy(S, i); bump(stats.bought, 'claque'); }
}

// ---------------------------------------------------------------- runs
function play(seed) {
  const T = C.defaultTuning();
  if (GOAL != null) T.goalScale = GOAL;
  if (PRICE != null) T.priceScale = PRICE;
  const S = C.newRun(seed, T);
  const cheapest = Math.min(...C.CHARMS.map(c => C.priceOf(S, c.price)));
  const shops = [];
  let skips = 0;
  while (S.phase === 'round') {
    C.startEncounter(S, 0);
    const E = S.enc;
    let out = 'next';
    while (true) {
      C.startTurn(S);
      stats.turnRerolls = 0;
      playTurn(S);
      C.commit(S);
      settle(S);
      out = C.endTurn(S);
      if (out === 'bowOffer') {
        const call = POLICY === 'curtain' || (POLICY === 'clean' && C.ovationEarned({ requests: E.requests.filter(q => q.result), maxTurns: E.maxTurns }));
        if (call) { C.takeCurtainCall(S); continue; }
        C.bow(S); out = 'won'; bump(bowTurn, E.turn);
      }
      if (out !== 'next') break;
    }
    if (out === 'defeat') break;
    const played = E.requests.filter(q => q.result).length;
    bump(playedHist, played);
    if (C.ovationEarned(E)) bump(ovPlayed, played);
    bump(curtainHist, E.curtain ? 'curtain' : 'none');
    if (E.wom) womShare.push(E.wom / E.goal);
    C.finishEncounter(S);
    settle(S);
    if (S.phase === 'victory') break;
    if (S.bouquets < cheapest) { skips++; C.leaveShop(S, true); continue; }
    const before = S.stats.spent;
    shop(S);
    shops.push(S.stats.spent - before);
    C.leaveShop(S);
  }
  return { S, shops, skips };
}

const stats = { ovChoice: {}, fit: {}, bought: {}, replaced: 0, claques: 0, turnRerolls: 0 };
const res = [], playedHist = {}, ovPlayed = {}, bowTurn = {}, curtainHist = {}, womShare = [];
for (let i = 0; i < RUNS; i++) res.push(play(1000 + i * 7919));
const why = {}; res.filter(r => r.S.phase === 'defeat').forEach(r => bump(why, /empty/.test(r.S.defeat) ? 'empty pool' : 'goal missed'));
const won = res.filter(r => r.S.phase === 'victory').length;
const lostAt = {};
res.filter(r => r.S.phase === 'defeat').forEach(r => bump(lostAt, r.S.round <= 5 ? '1-5' : r.S.round === 6 ? '6 (Jury)' : r.S.round < 12 ? '7-11' : r.S.round === 12 ? '12 (Jury)' : r.S.round < 18 ? '13-17' : '18 (Academy)'));
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const med = a => { if (!a.length) return '–'; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const f1 = x => (Math.round(x * 10) / 10).toString();
const tuning = C.defaultTuning();
console.log(`Runs ${RUNS}, policy ${POLICY}, goal scale ${GOAL ?? tuning.goalScale}, price scale ${PRICE ?? tuning.priceScale}: won ${won}; defeats by round ${JSON.stringify(lostAt)}`);
console.log(`Defeats by cause: ${JSON.stringify(why)}; rounds reached, median ${med(res.map(r => r.S.round))}`);
const allShops = res.flatMap(r => r.shops);
console.log(`Shops: ${f1(avg(res.map(r => r.shops.length)))} visited and ${f1(avg(res.map(r => r.skips)))} skipped per run; ${f1(avg(allShops))} bouquets spent per visit (median ${med(allShops)}), ${f1(avg(res.map(r => r.S.stats.spent)))} per run`);
const cats = {}; res.forEach(r => Object.entries(r.S.stats.spentOn || {}).forEach(([k, v]) => bump(cats, k, v)));
console.log('Spent by kind, per run: ' + Object.entries(cats).map(([k, v]) => `${k} ${f1(v / RUNS)}`).join(', '));
console.log('Wares bought, per run: ' + Object.entries(stats.bought).map(([k, v]) => `${k} ${f1(v / RUNS)}`).join(', '));
console.log(`Bouquets per run from the Bow ${f1(avg(res.map(r => r.S.stats.bowPaid)))}, from skipping the shop ${f1(avg(res.map(r => r.S.stats.skipPaid)))}; left at run end ${f1(avg(res.map(r => r.S.bouquets)))}`);
console.log(`At the goal: bows by turn ${JSON.stringify(bowTurn)}; encounters with a Curtain call ${curtainHist.curtain || 0}, without ${curtainHist.none || 0}`);
console.log(`Word of mouth: ${f1(avg(res.map(r => r.S.stats.wom)))} carried per run; when carried, ${f1(100 * avg(womShare))}% of the new goal on average (max ${f1(100 * Math.max(0, ...womShare))}%)`);
console.log(`Pool at run end: ${f1(avg(res.map(r => r.S.dice.length)))} dice on average; dice offered with a full pool ${f1(stats.replaced / RUNS)} per run`);
console.log(`Tricks at run end: ${f1(avg(res.map(r => r.S.tricks.filter(Boolean).reduce((a, t) => a + (t.copies || 1), 0))))} copies on average; Jury Trick offers ${f1(avg(res.map(r => r.S.stats.tricksOffered)))} per run`);
const encs = res.reduce((a, r) => a + r.S.cleared, 0), ov = res.reduce((a, r) => a + r.S.stats.ovations, 0);
console.log(`Ovations: ${ov} in ${encs} cleared encounters (${f1(100 * ov / encs)}%), ${f1(ov / RUNS)} per run; choices ${JSON.stringify(stats.ovChoice)}`);
console.log('Cleared encounters by requests played (Ovations among them): ' + Object.keys(playedHist).map(k => `${k}: ${playedHist[k]} (${ovPlayed[k] || 0})`).join(', '));
console.log(`Requests: ${f1(avg(res.map(r => r.S.stats.fulfilled)))} fulfilled, ${f1(avg(res.map(r => r.S.stats.failed)))} missed, ${f1(avg(res.map(r => r.S.stats.byMastery)))} by Mastery, per run; Claques used ${f1(stats.claques / RUNS)}`);
console.log(`Fit offered ${(stats.fit.request || 0) + (stats.fit.score || 0)} times: fitted to the request ${stats.fit.request || 0}, kept the score ${stats.fit.score || 0}`);
console.log('Stars: share of runs reaching each star, and the median round it was earned');
for (const t of C.FIG_ORDER) {
  const cols = [1, 2, 3].map(st => { const rs = res.map(r => (r.S.stats.starsAt[t] || {})[st]).filter(x => x != null); return `★${st} ${String(Math.round(100 * rs.length / RUNS)).padStart(3)}% r${String(med(rs)).padStart(2)}`; });
  console.log(`  ${C.FIG_NAMES[t].padEnd(22)} ${cols.join('   ')}`);
}
