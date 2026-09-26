
// ============================================================================
// Curios V9 rules model. Pure and DOM-free: the page calls in, nothing calls out.
// All randomness goes through the state's seeded generator so walkthroughs replay.
// ============================================================================
const Curios = (() => {
'use strict';

const POWER = { 4: 0, 6: 1, 8: 2, 10: 3, 12: 4 };
// The dice pool holds at most 8 dice (DECISIONS round 23, answer 5).
const MAX_DICE = 8;
const FIG_ORDER = ['high', 'pair', 'three', 'str4', 'str5', 'four', 'str6', 'five', 'six'];
const FIG_NAMES = { high: 'High die', pair: 'Pair', three: 'Three of a kind', str4: 'Straight of 4', str5: 'Straight of 5', four: 'Four of a kind', str6: 'Straight of 6+', five: 'Five of a kind', six: 'Six of a kind or more' };
// Base Applause, base Encore, Applause per level, Encore per level (DECISIONS round 8).
const DEFAULT_FIGS = { high: [5, 1, 10, 1], pair: [10, 2, 15, 1], three: [30, 3, 20, 2], str4: [35, 3, 25, 2], str5: [50, 5, 30, 3], four: [60, 7, 30, 3], str6: [80, 7, 35, 3], five: [120, 12, 35, 3], six: [200, 16, 40, 4] };
const ANTE = [200, 550, 1400, 3500, 7500, 14000, 24000, 36000];
const KIND_NAMES = { matinee: 'Matinée', soiree: 'Soirée', gala: 'Gala', jury: 'Jury', academy: 'The Academy' };

function defaultTuning() {
  return {
    goalScale: 1,
    kindMult: { matinee: 1, soiree: 1.5, gala: 2, jury: 2.5, academy: 3.75 },
    bounty: { matinee: 3, soiree: 4, gala: 5, jury: 6, academy: 0 },
    rerolls: 6, turns: 6, eclatScale: 1, refreshBase: 2, refreshStep: 1,
    figs: JSON.parse(JSON.stringify(DEFAULT_FIGS)),
    // V8 controls (DECISIONS rounds 16 to 20). Only fulfilled requests pay (round 22, answer 1).
    reqBouquets: 2, stars: [6, 12, 24], compoundShare: 0.3,
    // Share of General, Qualified and Exact requests per cycle, before the encounter's lean.
    depthMix: { 1: [0.75, 0.25, 0], 2: [0.2, 0.6, 0.2], 3: [0, 0.3, 0.7] },
  };
}

// ---------------------------------------------------------------- randomness
function rnd(S) {
  S.rs = (S.rs + 0x6D2B79F5) | 0;
  let t = S.rs;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const ri = (S, a, b) => a + Math.floor(rnd(S) * (b - a + 1));
const pick = (S, a) => a[Math.floor(rnd(S) * a.length)];
function shuffle(S, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const round10 = x => Math.max(10, Math.round(x / 10) * 10);

// ---------------------------------------------------------------- content
const eS = (S, x) => x * S.tuning.eclatScale;
const CHARMS = [
  // Batch 1, imported from Loaded
  { id: 'loaded', name: 'Loaded Die', r: 0, price: 3, icon: '⚅', desc: '+0.5 Éclat.', hand: (S, c, J, k) => ({ ecl: eS(S, 0.5 * k) }) },
  { id: 'twin', name: 'Twin Flame', r: 0, price: 4, icon: '❦', desc: '+8 Encore to each Pair.', fig: (S, c, f, J, k) => f.pairEq && { E: 8 * k * f.pairEq } },
  { id: 'triad', name: 'Triad', r: 0, price: 5, icon: '⁂', desc: '+12 Encore to each Three of a kind.', fig: (S, c, f, J, k) => f.type === 'three' && { E: 12 * k } },
  { id: 'stair', name: 'Stairwell', r: 0, price: 5, icon: '⌇', desc: '+12 Encore to each Straight.', fig: (S, c, f, J, k) => f.str && { E: 12 * k } },
  { id: 'double', name: 'Double Date', r: 0, price: 4, icon: '⚭', desc: '+60 Applause to each Pair when the line-up has two or more Pairs.', fig: (S, c, f, J, k) => c.pairs >= 2 && f.pairEq && { A: 60 * k * f.pairEq } },
  { id: 'snake', name: 'Snake Eyes', r: 0, price: 5, icon: '⚀', desc: 'Each scored 1: +7 Encore.', die: (S, c, dd, J, k) => dd.v === 1 && { E: 7 * k } },
  { id: 'boxcars', name: 'Boxcars', r: 0, price: 5, icon: '⚅⚅', desc: 'Each scored 6: +15 Applause.', die: (S, c, dd, J, k) => dd.v === 6 && { A: 15 * k } },
  { id: 'odd', name: 'Odd Fellow', r: 0, price: 4, icon: '⅓', desc: 'Each scored odd value: +11 Applause.', die: (S, c, dd, J, k) => dd.v % 2 === 1 && { A: 11 * k } },
  { id: 'even', name: 'Even Keel', r: 0, price: 4, icon: '½', desc: 'Each scored even value: +3 Encore.', die: (S, c, dd, J, k) => dd.v % 2 === 0 && { E: 3 * k } },
  { id: 'piggy', name: 'Piggy Bank', r: 0, price: 5, icon: '✿', desc: '3 bouquets per encounter.' },
  { id: 'steady', name: 'Steady Hand', r: 0, price: 4, icon: '∿', desc: '+0.1 Éclat per reroll left in the encounter.', hand: (S, c, J, k) => c.rerollsLeft > 0 && { ecl: eS(S, 0.1 * c.rerollsLeft * k) } },
  { id: 'half', name: 'Half Pint', r: 0, price: 4, icon: '◐', desc: '+1.5 Éclat if 3 or fewer dice score.', hand: (S, c, J, k) => c.scoringCount <= 3 && { ecl: eS(S, 1.5 * k) } },
  { id: 'pip', name: 'Pip Counter', r: 0, price: 4, icon: 'Σ', desc: 'Applause equal to all showing values, to the lead act.', hand: (S, c, J, k) => ({ leadA: c.showTotal * k }) },
  { id: 'blackjack', name: 'Blackjack', r: 1, price: 6, icon: '21', desc: '×21 Éclat if all showing values total exactly 21.', hand: (S, c, J, k) => c.showTotal === 21 && { eclx: Math.pow(21, k) } },
  { id: 'hot', name: 'Hot Streak', r: 1, price: 6, icon: '»', init: { n: 0 }, desc: '+0.25 Éclat per consecutive turn scoring an act; resets on High die.', state: J => `${J.s.n} turns`, hand: (S, c, J, k) => { const n = c.high ? 0 : J.s.n + 1; return n > 0 && { ecl: eS(S, 0.25 * n * k) }; } },
  { id: 'still', name: 'Still Water', r: 1, price: 7, icon: '≈', init: { x: 1 }, desc: 'Gains ×0.25 Éclat per turn without a reroll; resets on a reroll.', state: J => `×${fx(J.s.x)}`, hand: (S, c, J, k) => { const x = c.rerolledAny ? J.s.x : J.s.x + 0.25; return x > 1 && { eclx: Math.pow(x, k) }; } },
  { id: 'artisan', name: 'Artisan', r: 1, price: 6, icon: '✦', desc: 'Each scored face with a face trait: +4 Encore.', die: (S, c, dd, J, k) => !c.blank && dd.face.traits.length > 0 && { E: 4 * k } },
  { id: 'cracked', name: 'Cracked Die', r: 1, price: 5, icon: '⚡', desc: '+2 Éclat; 1 in 5 chance to be destroyed after each encounter.', hand: (S, c, J, k) => ({ ecl: eS(S, 2 * k) }) },
  { id: 'bis', name: 'Bis', r: 1, price: 6, icon: '𝄇', desc: 'Retrigger the first scored die twice.', retrig: (S, c, dd, si, J, k) => si === 0 ? 2 * k : 0 },
  { id: 'curtain', name: 'Grand Finale', r: 1, price: 7, icon: '★', desc: 'Retrigger every scored die on the final turn (turn 6).', retrig: (S, c, dd, si, J, k) => c.final ? k : 0 },
  { id: 'wonders', name: 'Small Wonders', r: 1, price: 6, icon: '∴', desc: 'Retrigger each scored 1, 2 and 3.', retrig: (S, c, dd, si, J, k) => dd.v <= 3 ? k : 0 },
  { id: 'tax', name: 'Tax Return', r: 1, price: 5, icon: '%', desc: '1 bouquet per reroll left when the encounter ends.' },
  { id: 'rabbit', name: "Rabbit's Foot", r: 1, price: 6, icon: '♣', desc: '+1 reroll per encounter.' },
  { id: 'another', name: 'Another Hand', r: 2, price: 10, icon: '+1', desc: '+1 regular turn per encounter.' },
  { id: 'lastcall', name: 'Last Call', r: 1, price: 6, icon: '!', desc: '×3 Éclat on the final turn (turn 6).', hand: (S, c, J, k) => c.final && { eclx: Math.pow(3, k) } },
  { id: 'fortune', name: 'Fortune Teller', r: 1, price: 6, icon: '◉', desc: '+0.1 Éclat per Alteration used this run.', state: (J, S) => `${S.altUsed} used`, hand: (S, c, J, k) => S.altUsed > 0 && { ecl: eS(S, 0.1 * S.altUsed * k) } },
  { id: 'astro', name: 'Astronomer', r: 1, price: 7, icon: '✧', desc: '×(1 + 0.1 per act level bought this run) Éclat.', state: (J, S) => `×${fx(1 + 0.1 * S.levelsBought)}`, hand: (S, c, J, k) => S.levelsBought > 0 && { eclx: Math.pow(1 + 0.1 * S.levelsBought, k) } },
  { id: 'shooter', name: 'Straight Shooter', r: 1, price: 6, icon: '➶', desc: '×2.5 Éclat if the line-up includes a straight of 5 or more.', hand: (S, c, J, k) => c.str5 && { eclx: Math.pow(2.5, k) } },
  { id: 'weighted', name: 'Weighted Soul', r: 1, price: 7, icon: '⚖', desc: 'After each roll, a die showing its lowest active face turns to its highest.' },
  { id: 'quint', name: 'Quintessence', r: 2, price: 8, icon: '⁘', desc: '×3 Éclat if the line-up includes four or more of a kind.', hand: (S, c, J, k) => c.maxKind >= 4 && { eclx: Math.pow(3, k) } },
  { id: 'mirror', name: 'Mirror', r: 2, price: 10, icon: '◧', desc: 'Copies the Charm to its right.' },
  { id: 'charmer', name: 'Snake Charmer', r: 2, price: 9, icon: '§', desc: 'Every face showing 1 is Wild.' },
  { id: 'sixth', name: 'Sixth Die', r: 2, price: 10, icon: '⚄', desc: 'A plain d6 joins every roll; it cannot be Heckled and does not count toward the 8-die cap.' },
  { id: 'house', name: 'House Edge', r: 2, price: 8, icon: '♛', init: { n: 0 }, desc: 'Gains ×0.2 Éclat per encounter cleared.', state: J => `×${fx(1 + 0.2 * J.s.n)}`, hand: (S, c, J, k) => J.s.n > 0 && { eclx: Math.pow(1 + 0.2 * J.s.n, k) } },
  // Batch 2, V5 Charms after the rework
  { id: 'soft', name: 'Soft Landing', r: 0, price: 4, icon: '☁', desc: 'A Three of a kind grants 1 Safety net, once per encounter.', fig: (S, c, f, J, k) => f.type === 'three' && !(S.enc && S.enc.used.soft) && { net: k, src: 'soft' } },
  { id: 'doubletake', name: 'Double Take', r: 2, price: 9, icon: '⧉', desc: 'Any even-sized n of a kind also counts as n ÷ 2 Pairs for Ensemble and Pair effects.' },
  { id: 'polished', name: 'Polished Edges', r: 1, price: 6, icon: '◇', desc: '+1 Encore to an act for each of its dice rerolled this turn.', fig: (S, c, f, J, k) => { const n = f.items.filter(it => c.rerolledIds.includes(it.d.id)).length; return n > 0 && { E: n * k }; } },
  { id: 'patient', name: 'Patient Hands', r: 0, price: 4, icon: '⌛', desc: '1 Parasol if no die was rerolled this turn, once per encounter.', hand: (S, c, J, k) => !c.rerolledAny && !(S.enc && S.enc.used.patient) && { para: k, src: 'patient' } },
  { id: 'sleight', name: 'Sleight', r: 1, price: 6, icon: '☙', desc: 'The first Trick use each encounter does not raise Strain.' },
  { id: 'improv', name: 'Improvisation', r: 1, price: 6, icon: '♪', desc: 'A die targeted by a Trick this turn doubles its face × power.' },
  { id: 'emptychair', name: 'Empty Chair', r: 1, price: 5, icon: '⑁', desc: '+2 Encore to every act per removed die.', fig: (S, c, f, J, k) => c.removed > 0 && { E: 2 * c.removed * k } },
  { id: 'aftercare', name: 'Aftercare', r: 0, price: 4, icon: '✚', desc: 'The first Heckle each encounter that decays a die grants 1 Parasol after it resolves.' },
  { id: 'rainy', name: 'Rainy Day', r: 0, price: 4, icon: '☂', desc: "Once per encounter, pay 5 bouquets instead of a Heckle's decay." },
  { id: 'working', name: 'Working Capital', r: 1, price: 6, icon: '₰', desc: '+0.1 Éclat per 10 bouquets held.', hand: (S, c, J, k) => S.bouquets >= 10 && { ecl: eS(S, 0.1 * Math.floor(S.bouquets / 10) * k) } },
  { id: 'nest', name: 'Nest Egg', r: 0, price: 4, icon: '◎', desc: 'Reserve 1 shop offer across refreshes.' },
  { id: 'repertoire', name: 'Repertoire', r: 0, price: 5, icon: '♫', desc: '1 bouquet per distinct line-up scored this encounter, paid when it ends.' },
  // Batch 9 (DECISIONS round 17, answer 8)
  { id: 'stagedoor', name: 'Stage Door', r: 1, price: 6, icon: '⍝', desc: '×(1 + 0.25 per round skipped this run) Éclat.', state: (J, S) => `×${fx(1 + 0.25 * S.skipped)}`, hand: (S, c, J, k) => S.skipped > 0 && { eclx: Math.pow(1 + 0.25 * S.skipped, k) } },
];
const CHARM = Object.fromEntries(CHARMS.map(c => [c.id, c]));
function fx(n) { return (Math.round(n * 100) / 100).toString(); }

const TRICKS = {
  nudge: { id: 'nudge', name: 'Nudge', icon: '⇅', desc: "Move one die's showing value to its next lower or higher active face." },
  echo: { id: 'echo', name: 'Echo', icon: '⟲', desc: "Copy a source die's showing value onto a target die's showing face until the encounter ends." },
  exchange: { id: 'exchange', name: 'Exchange', icon: '⇄', desc: "Swap two dice's showing face values until the encounter ends." },
  whistle: { id: 'whistle', name: 'Whistle', icon: '♩', desc: "Shift the face values named by this turn's request one up or down." },
};

const FACE_TRAITS = {
  gilded: { name: 'Gilded', desc: '+1 bouquet while this face scores.' },
  glass: { name: 'Glass', desc: '×2 Encore on its act; 1 in 4 chance to shatter, removing the trait.' },
  bright: { name: 'Bright', desc: '+25 Applause on its act.' },
  fervent: { name: 'Fervent', desc: '+4 Encore on its act.' },
  wild: { name: 'Wild', desc: 'Counts as any value in the automatic search.' },
  steel: { name: 'Steel', desc: '×1.5 Éclat while this face shows but does not score.' },
  etched: { name: 'Etched', desc: "Counts twice toward its act's Mastery." },
  sheltering: { name: 'Sheltering', desc: 'Its act grants 1 Parasol, once per encounter.' },
};
const DIE_TRAITS = {
  eager: { name: 'Eager', desc: 'Counts as scoring for Momentum even when left out.' },
  frugal: { name: 'Frugal', desc: 'Earns 1 bouquet on a turn it does not score.' },
  tempered: { name: 'Tempered', desc: '+2 Applause per Trick that targeted it this encounter.' },
  weathered: { name: 'Weathered', desc: '+4 Applause while it is a d4.' },
  metronome: { name: 'Metronome', desc: 'Its act counts its streak one step longer.' },
};

const ALTERATIONS = {
  gilder: { id: 'gilder', name: 'Gilder', max: 2, trait: 'gilded', desc: 'Up to 2 showing faces become Gilded.' },
  glazier: { id: 'glazier', name: 'Glazier', max: 1, trait: 'glass', desc: '1 showing face becomes Glass.' },
  azure: { id: 'azure', name: 'Azure', max: 2, trait: 'bright', desc: 'Up to 2 showing faces become Bright.' },
  ember: { id: 'ember', name: 'Ember', max: 2, trait: 'fervent', desc: 'Up to 2 showing faces become Fervent.' },
  wildcard: { id: 'wildcard', name: 'Wildcard', max: 1, trait: 'wild', desc: '1 showing face becomes Wild.' },
  anvil: { id: 'anvil', name: 'Anvil', max: 1, trait: 'steel', desc: '1 showing face becomes Steel.' },
  emboss: { id: 'emboss', name: 'Emboss', max: 2, desc: '+1 to up to 2 showing faces, permanently (maximum 12).' },
  file: { id: 'file', name: 'File', max: 2, desc: '−1 to up to 2 showing faces, permanently (minimum 1).' },
  transfer: { id: 'transfer', name: 'Transfer', min: 2, max: 2, desc: "Select 2 dice: the first die's showing face permanently copies the second die's showing value." },
  etcher: { id: 'etcher', name: 'Etcher', max: 1, trait: 'etched', desc: '1 showing face becomes Etched.' },
  awning: { id: 'awning', name: 'Awning', max: 1, trait: 'sheltering', desc: '1 showing face becomes Sheltering.' },
  // DECISIONS round 18: the fulfil item sits in a Sleeve and is used before commitment.
  claque: { id: 'claque', name: 'Claque', max: 0, desc: "Hired applause: this turn's request counts as fulfilled whatever the line-up, paying its bouquets and bonus." },
};
const TRAIT_ALTS = Object.keys(ALTERATIONS).filter(k => k !== 'claque');

const JURY = [
  { id: 'weight', name: 'The Weight', desc: '1s and 2s score nothing.' },
  { id: 'crook', name: 'The Crook', desc: 'Odd values score nothing.' },
  { id: 'miser', name: 'The Miser', desc: 'Only 1 reroll this encounter.' },
  { id: 'wall', name: 'The Wall', desc: 'The goal is doubled.' },
  { id: 'needle', name: 'The Needle', desc: 'Only 3 turns.' },
  { id: 'eye', name: 'The Eye', desc: 'A line-up already scored this encounter scores nothing.' },
  { id: 'fog', name: 'The Fog', desc: 'One die lands hidden each roll.' },
  { id: 'tide', name: 'The Tide', desc: 'Each act scored loses a level.' },
  { id: 'flint', name: 'The Flint', desc: 'Base Applause and Encore are halved.' },
  { id: 'blank', name: 'The Blank', desc: 'Face traits are disabled.' },
];
const ACADEMY = { id: 'academy', name: 'The Academy', desc: 'Huge goal, half the rerolls.' };
const RULE = Object.fromEntries(JURY.concat([ACADEMY]).map(r => [r.id, r]));

// Placeholders: only the ramp and examples are designed (DECISIONS round 13).
const SCANDALS = {
  grumble: { name: 'The crowd grumbles', desc: 'lose 2 rerolls' },
  whispers: { name: 'Whispers in the stalls', desc: '−0.5 Éclat for the rest of the encounter' },
  withdrawn: { name: 'Bouquets withdrawn', desc: 'lose 3 bouquets' },
  fright: { name: 'Stage fright', desc: 'one die lands hidden next turn' },
  critics: { name: 'The critics sharpen their pens', desc: 'the goal rises by 10%' },
};
// Batch 9 (DECISIONS rounds 16 and 17), after Balatro's Tags.
const FAVOURS = {
  alteration: { name: 'A gift from the wings', desc: 'A free Alteration, chosen from 2.' },
  level: { name: 'A word from a critic', desc: 'An act level, chosen from 3.' },
  rerolls: { name: 'A patient crowd', desc: '+2 rerolls in the next encounter.' },
  d6: { name: 'A stagehand joins', desc: 'A permanent d6; with a full pool, it may replace a die.' },
  upgrade: { name: 'The luthier', desc: 'Upgrade a die of your choice.' },
  claque: { name: 'Friends in the stalls', desc: 'A Claque in a Sleeve.' },
  freeCharm: { name: 'A patron’s credit', desc: 'Next shop: one Charm is free.' },
  freeRefresh: { name: 'The props master', desc: 'Next shop: refreshes are free.' },
  redraw: { name: 'A word with the Jury', desc: 'Redraw the upcoming Jury rule (never the Academy).' },
  double: { name: 'An encore of favour', desc: 'The next Favour is doubled.' },
};
// ---------------------------------------------------------------- dice
function newFace(S, v) { return { id: S.nid++, v, traits: [], on: true, tmpV: null }; }
function newDie(S, size = 6, extra = false) {
  const faces = [];
  for (let v = 1; v <= size; v++) faces.push(newFace(S, v));
  return { id: S.nid++, faces, dormant: [], traits: [], up: 0, extra, hidden: false };
}
const activeFaces = d => d.faces.filter(f => f.on);
const dieSize = d => activeFaces(d).length;
const power = d => POWER[dieSize(d)] ?? 0;
const showing = d => d.faces[d.up];
const val = f => f.tmpV ?? f.v;

// ADR-0001, amended by DECISIONS round 21: downgrade hides the highest-value active faces,
// so a decayed d6 reads 1 2 3 4; nothing is chosen or discarded.
function downgrade(S, d) {
  if (dieSize(d) <= 4) {
    S.dice = S.dice.filter(x => x !== d);
    S.removed.push(d);
    return 'removed';
  }
  const act = activeFaces(d).slice().sort((a, b) => b.v - a.v);
  const off = act.slice(0, 2);
  off.forEach(f => { f.on = false; });
  d.dormant.push(off.map(f => f.id));
  if (!showing(d).on) d.up = d.faces.indexOf(activeFaces(d)[0]);
  return 'downgraded';
}
function upgrade(S, d) {
  const sz = dieSize(d);
  if (sz >= 12) return false;
  if (d.dormant.length) {
    const ids = d.dormant.pop();
    d.faces.forEach(f => { if (ids.includes(f.id)) f.on = true; });
  } else {
    d.faces.push(newFace(S, Math.min(12, sz + 1)), newFace(S, Math.min(12, sz + 2)));
  }
  return true;
}
function describeDie(d) {
  const act = activeFaces(d).map(val), dorm = d.faces.filter(f => !f.on).map(val);
  return `d${dieSize(d)} [${act.join(' ')}]` + (dorm.length ? ` dormant [${dorm.join(' ')}]` : '');
}

// ---------------------------------------------------------------- charms
function effective(S) {
  return S.charms.map((J, i) => {
    let k = i;
    while (k < S.charms.length && S.charms[k].id === 'mirror') k++;
    if (k >= S.charms.length) return null;
    const T = S.charms[k];
    return { slot: i, J: T, def: CHARM[T.id], k: J.copies };
  }).filter(Boolean);
}
const copies = (S, id) => effective(S).filter(x => x.def.id === id).reduce((a, x) => a + x.k, 0);

// ---------------------------------------------------------------- rules
const ruleId = S => S.enc && S.enc.rule;
function muted(S, f) {
  const r = ruleId(S), v = f.v;
  return (r === 'weight' && v <= 2) || (r === 'crook' && v % 2 === 1);
}
function isWild(S, d) {
  const f = showing(d);
  if (ruleId(S) === 'blank' || muted(S, f)) return false;
  return f.traits.includes('wild') || (val(f) === 1 && copies(S, 'charmer') > 0);
}
const inPlay = S => S.dice.concat(S.enc ? S.enc.extras : []);

// ---------------------------------------------------------------- act search
const kindType = n => n >= 6 ? 'six' : ['', '', 'pair', 'three', 'four', 'five'][n];
const strType = L => L >= 6 ? 'str6' : L === 5 ? 'str5' : 'str4';
const strength = it => power(it.d) * 100 + showing(it.d).traits.length * 10 + it.d.traits.length;

// Every way to split the roll into acts. Straights are tried first, in any number,
// then each value's remaining dice form at most one n of a kind.
function arrangements(items) {
  const byV = Array.from({ length: 14 }, () => []);
  items.forEach(it => byV[it.v].push(it));
  byV.forEach(l => l.sort((a, b) => strength(a) - strength(b)));
  const out = [];
  const finish = (avail, straights) => {
    const figs = straights.slice();
    for (let v = 12; v >= 1; v--) if (avail[v].length >= 2) figs.push({ type: kindType(avail[v].length), kind: true, n: avail[v].length, v, items: avail[v] });
    if (!figs.length) {
      const all = items.slice().sort((a, b) => b.v - a.v || strength(b) - strength(a));
      if (all.length) figs.push({ type: 'high', high: true, n: 1, v: all[0].v, items: [all[0]] });
    }
    return figs;
  };
  const rec = (avail, straights, minStart) => {
    out.push(finish(avail, straights));
    for (let s = minStart; s <= 9; s++) {
      let len = 0;
      while (s + len <= 12 && avail[s + len].length) len++;
      for (let L = 4; L <= len; L++) {
        const varied = (() => { for (let v = s; v < s + L; v++) { const l = avail[v]; if (l.length > 1 && strength(l[0]) !== strength(l[l.length - 1])) return true; } return false; })();
        for (const mode of varied ? ['weak', 'strong'] : ['weak']) {
          const next = avail.map(l => l.slice()), take = [];
          for (let v = s; v < s + L; v++) take.push(mode === 'weak' ? next[v].shift() : next[v].pop());
          rec(next, straights.concat([{ type: strType(L), str: true, n: L, lo: s, hi: s + L - 1, items: take }]), s);
        }
      }
    }
  };
  rec(byV, [], 1);
  return out;
}

function figName(f) {
  if (f.high) return `High die ${f.v}`;
  if (f.str) return `Straight ${f.lo}–${f.hi}`;
  const w = { 2: 'Pair of', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six' }[f.n] || f.n;
  return `${w} ${f.v}s`;
}
function comboName(figs) {
  if (!figs.length) return '–';
  if (figs[0].high) return 'High die';
  const t = figs.map(f => f.type).sort();
  const key = t.join('+');
  const named = { 'pair+pair': 'Two pair', 'pair+three': 'Full house', 'three+three': 'Two triples', 'pair+pair+pair': 'Three pairs', 'four+pair': 'Four and a Pair', 'pair+str4': 'Straight with a Pair', 'pair+str5': 'Long straight with a Pair' };
  if (named[key]) return named[key];
  if (figs.length === 1) return FIG_NAMES[figs[0].type];
  return figs.map(f => FIG_NAMES[f.type]).join(' and ');
}

// ---------------------------------------------------------------- requests
// A need is a list of parts, or an act-free condition. Parts:
//   { kind: 'kind', n, v? }  n or more of a kind (of value v)
//   { kind: 'str', len?, v? } a straight of len or more (through v)
// Act-free needs: { kind: 'figs', n } n acts; { kind: 'dice', n } n dice score.
const DEPTHS = ['General', 'Qualified', 'Exact'];
function partOk(p, f) {
  if (p.kind === 'kind') return !!f.kind && f.n >= p.n && (p.v == null || f.v === p.v);
  if (p.kind === 'str') return !!f.str && f.n >= (p.len || 4) && (p.v == null || (f.lo <= p.v && p.v <= f.hi));
  return false;
}
function fulfils(need, figs, dt, ens, scoringCount) {
  const real = figs.filter(f => !f.high);
  if (need.kind === 'figs') return ens >= need.n && real.length > 0;
  if (need.kind === 'dice') return real.length > 0 && scoringCount >= need.n;
  const parts = need.parts;
  const cap = real.map(f => (dt && f.kind && f.n >= 4 && f.n % 2 === 0) ? f.n / 2 : 1);
  const used = real.map(() => 0), wide = real.map(() => false);
  const go = j => {
    if (j === parts.length) return true;
    const p = parts[j], isPair = p.kind === 'kind' && p.n === 2;
    for (let i = 0; i < real.length; i++) {
      if (!partOk(p, real[i])) continue;
      const fresh = used[i] === 0;
      if (!fresh && !(used[i] < cap[i] && isPair && !wide[i])) continue;
      used[i]++; const w = wide[i]; if (!isPair) wide[i] = true;
      if (go(j + 1)) return true;
      used[i]--; wide[i] = w;
    }
    return false;
  };
  return go(0);
}
function partText(p) {
  if (p.kind === 'str') return `a Straight${p.len ? ' of ' + p.len + ' or more' : ''}${p.v != null ? ' through ' + p.v : ''}`;
  const w = { 2: 'a Pair', 3: 'a Three of a kind', 4: 'a Four of a kind', 5: 'a Five of a kind' }[p.n];
  return w + (p.v != null ? ' of ' + p.v + 's' : '');
}
function needText(n) {
  if (n.kind === 'figs') return `include ${n.n === 2 ? 'two' : 'three'} acts`;
  if (n.kind === 'dice') return `score at least ${n.n} dice`;
  const ps = n.parts;
  if (ps.length === 2 && ps.every(p => p.kind === 'kind' && p.n === 2 && p.v == null)) return 'include two Pairs';
  return 'include ' + ps.map(partText).join(' and ');
}
// Depth of one part: a bare act is General, a size is Qualified, a named value is Exact.
const partDepth = p => p.v != null ? 3 : (p.kind === 'kind' && p.n >= 4) || p.len ? 2 : 1;
const partAct = p => p.kind === 'kind' ? ['', '', 'pair', 'three', 'four', 'five', 'six'][p.n] : p.len >= 5 ? 'str5' : 'str4';
// A request prints the Mastery that fulfils it, independently of its wording (DECISIONS round 22, answer 5):
// one or two acts, each needing the stars its depth sets (round 23, answer 6). "Two Pairs" is a count, so Qualified.
// Requests naming no act print a placeholder Mastery (round 27, answer 3).
const NAMELESS_MASTERY = { figs2: [{ type: 'pair', stars: 2 }], dice4: [{ type: 'three', stars: 2 }], figs3: [{ type: 'pair', stars: 3 }], dice5: [{ type: 'three', stars: 3 }] };
function printedMastery(need) {
  if (!need.parts) return NAMELESS_MASTERY[(need.kind === 'figs' ? 'figs' : 'dice') + need.n].map(m => Object.assign({}, m));
  const ps = need.parts;
  const count = ps.length > 1 && ps.every(p => p.kind === ps[0].kind && p.n === ps[0].n && p.v == null && !p.len);
  if (count) return [{ type: partAct(ps[0]), stars: 2 }];
  const out = [];
  ps.forEach(p => {
    const t = partAct(p), have = out.find(m => m.type === t);
    if (have) have.stars = Math.max(have.stars, partDepth(p)); else out.push({ type: t, stars: partDepth(p) });
  });
  return out;
}
function masteryText(m) { return m.map(x => `${FIG_NAMES[x.type]} ${'★'.repeat(x.stars)}`).join(' + '); }
function starsOf(S, type, count) {
  const c = count ?? S.levels[type].count;
  return S.tuning.stars.filter(t => c >= t).length;
}
// counts: optional projected Mastery counts, to test whether this turn's scoring earns the star.
function masteryCovers(S, q, counts) {
  if (!q || !q.mastery) return false;
  return q.mastery.every(m => starsOf(S, m.type, counts && counts[m.type]) >= m.stars);
}
// Pools by depth. Compounds appear from cycle 2 and take the depth of their hardest part.
const P = {
  pair: () => ({ kind: 'kind', n: 2 }), three: () => ({ kind: 'kind', n: 3 }), str: () => ({ kind: 'str' }),
};
const REQ_POOL = {
  1: [S => [P.pair()], S => [P.three()], S => [P.str()], S => [P.pair()]],
  2: [S => [{ kind: 'str', len: 5 }], S => [{ kind: 'kind', n: 4 }], S => [P.pair(), P.pair()], S => [P.pair(), P.pair()],
    S => ({ kind: 'figs', n: 2 }), S => ({ kind: 'dice', n: 4 })],
  3: [S => [{ kind: 'kind', n: 2, v: ri(S, 2, 6) }], S => [{ kind: 'kind', n: 2, v: ri(S, 2, 6) }], S => [{ kind: 'kind', n: 3, v: ri(S, 2, 6) }], S => [{ kind: 'str', v: ri(S, 2, 5) }],
    S => ({ kind: 'figs', n: 3 }), S => ({ kind: 'dice', n: 5 })],
};
const COMPOUND_POOL = {
  1: [S => [P.str(), P.pair()], S => [P.three(), P.pair()]],
  2: [S => [{ kind: 'str', len: 5 }, P.pair()], S => [{ kind: 'kind', n: 4 }, P.pair()], S => [P.three(), P.three()]],
  3: [S => [{ kind: 'kind', n: 3, v: ri(S, 2, 6) }, P.pair()], S => [{ kind: 'str', v: ri(S, 2, 5) }, P.pair()], S => [{ kind: 'kind', n: 2, v: ri(S, 2, 6) }, P.three()]],
};
const TYPE_MIX = {
  matinee: ['wish', 'wish', 'wish', 'heckle', 'heckle', 'snub'],
  soiree: ['wish', 'wish', 'heckle', 'heckle', 'snub', 'scandal'],
  gala: ['wish', 'heckle', 'heckle', 'snub', 'snub', 'scandal'],
  jury: ['wish', 'heckle', 'heckle', 'snub', 'snub', 'scandal'],
  academy: ['wish', 'heckle', 'heckle', 'snub', 'snub', 'scandal'],
};
// A Matinée leans toward its cycle's easier end, a Gala toward the harder (DECISIONS round 20, answer 3).
const LEAN = { matinee: [1.5, 1, 0.5], soiree: [1, 1, 1], gala: [0.5, 1, 1.5], jury: [0.5, 1, 1.5], academy: [0.3, 1, 1.7] };
function drawDepth(S, kind) {
  const cyc = Math.min(3, Math.ceil(S.round / 6));
  const w = S.tuning.depthMix[cyc].map((x, i) => x * LEAN[kind][i]);
  const tot = w.reduce((a, b) => a + b, 0) || 1;
  let r = rnd(S) * tot;
  for (let i = 0; i < 3; i++) { r -= w[i]; if (r < 0) return i + 1; }
  return 3;
}
// Request bonuses last for the rest of the encounter (DECISIONS round 17, answer 3).
function makeBonus(S, wish) {
  if (wish) return pick(S, [{ rr: 2 }, { ward: 'parasol' }, { ward: 'net' }, { alt: 1 }]);
  return pick(S, [{ rr: 1 }, { strain: 1 }]);
}
function bonusText(b) {
  if (b.rr) return `+${b.rr} reroll${b.rr > 1 ? 's' : ''}`;
  if (b.strain) return '−1 Strain on a Trick';
  if (b.ward === 'parasol') return 'a Parasol';
  if (b.ward === 'net') return 'a Safety net';
  if (b.alt) return 'a free Alteration if a Sleeve is empty';
  return '';
}
function penaltyText(q) {
  if (q.type === 'wish') return 'no penalty';
  if (q.type === 'heckle') return 'a die of your choice decays';
  if (q.type === 'snub') return 'the turn scores nothing';
  return SCANDALS[q.scandal].desc;
}
function makeNeed(S, depth) {
  const cyc = Math.min(3, Math.ceil(S.round / 6));
  const parts = cyc >= 2 && rnd(S) < S.tuning.compoundShare ? pick(S, COMPOUND_POOL[depth])(S) : pick(S, REQ_POOL[depth])(S);
  return Array.isArray(parts) ? { kind: 'parts', parts } : parts;
}
function genRequests(S, kind) {
  const types = shuffle(S, TYPE_MIX[kind]);
  return types.map(type => {
    const depth = drawDepth(S, kind);
    const need = makeNeed(S, depth);
    const q = { type, need, depth, mastery: printedMastery(need), bonus: makeBonus(S, type === 'wish'), result: null, via: null };
    if (type === 'scandal') q.scandal = pick(S, Object.keys(SCANDALS));
    return q;
  });
}

// ---------------------------------------------------------------- scoring
// Score = (Σ act Applause × Encore) × Ensemble × Éclat, with each effect recorded
// as an event so the page can replay the cascade one beat at a time.
function turnContext(S, items, preview) {
  const E = S.enc;
  const shown = inPlay(S).filter(d => !(preview && d.hidden));
  return {
    turn: E ? E.turn : 1, final: !!E && E.turn === 6,
    rerollsLeft: E ? E.rerolls : 0, rerolledAny: E ? E.ts.rerolledIds.length > 0 : false,
    rerolledIds: E ? E.ts.rerolledIds : [], removed: S.removed.length,
    showTotal: shown.reduce((a, d) => a + val(showing(d)), 0),
    blank: ruleId(S) === 'blank', shown,
    req: E ? E.requests[E.turn - 1] || null : null,
    claque: !!(E && E.ts.claque),
  };
}

function scoreArrangement(S, arr, c) {
  const T = S.tuning, E = S.enc, rule = ruleId(S);
  const eff = effective(S), dt = copies(S, 'doubletake') > 0, improv = copies(S, 'improv') > 0;
  const ev = [];
  const figs = arr.map(f => {
    const L = S.levels[f.type].lvl, t = T.figs[f.type];
    let A = t[0] + t[2] * (L - 1), Eb = t[1] + t[3] * (L - 1);
    if (rule === 'flint') { A = Math.ceil(A / 2); Eb = Math.ceil(Eb / 2); }
    let streak = E ? (E.run[f.type] || 0) : 0;
    if (streak > 0 && f.items.some(it => it.d.traits.includes('metronome'))) streak++;
    const pairEq = f.type === 'pair' ? 1 : (dt && f.kind && f.n >= 4 && f.n % 2 === 0 ? f.n / 2 : 0);
    return Object.assign({}, f, { A, E: Eb + 2 * streak, streak, lvl: L, pairEq, name: figName(f) });
  }).sort((a, b) => b.A * b.E - a.A * a.E);
  c.pairs = figs.reduce((a, f) => a + f.pairEq, 0);
  c.str5 = figs.some(f => f.str && f.n >= 5);
  c.maxKind = figs.reduce((a, f) => f.kind ? Math.max(a, f.n) : a, 0);
  c.high = !!(figs[0] && figs[0].high);
  const scoring = figs.flatMap(f => f.items.map(it => it.d.id));
  c.scoringCount = scoring.length;
  const ens = c.high || !figs.length ? 1 : figs.reduce((a, f) => a + (dt && f.kind && f.n >= 4 && f.n % 2 === 0 ? f.n / 2 : 1), 0);
  let bq = 0, si = 0;
  const wards = { para: 0, net: 0, src: [] };
  const grant = (fxo, src) => {
    if (fxo.src && wards.src.includes(fxo.src)) return;
    if (fxo.para) wards.para += fxo.para;
    if (fxo.net) wards.net += fxo.net;
    if (fxo.src && !wards.src.includes(fxo.src)) wards.src.push(fxo.src);
    ev.push(Object.assign({ t: 'ward', kind: fxo.para ? 'Parasol' : 'Safety net', amt: fxo.para || fxo.net }, src));
  };
  let shelterGiven = false;

  figs.forEach((f, fi) => {
    ev.push({ t: 'fig', fi, A: f.A, E: f.E, name: f.name, type: f.type, streak: f.streak, lvl: f.lvl, dice: f.items.map(it => it.d.id) });
    const put = (fxo, src) => {
      if (!fxo) return;
      if (fxo.A) { f.A += fxo.A; ev.push(Object.assign({ t: 'A', fi, amt: fxo.A, A: f.A, E: f.E }, src)); }
      if (fxo.E) { f.E += fxo.E; ev.push(Object.assign({ t: 'E', fi, amt: fxo.E, A: f.A, E: f.E }, src)); }
      if (fxo.Ex) { f.E *= fxo.Ex; ev.push(Object.assign({ t: 'Ex', fi, mul: fxo.Ex, A: f.A, E: f.E }, src)); }
      if (fxo.bq) { bq += fxo.bq; ev.push(Object.assign({ t: 'bq', fi, amt: fxo.bq }, src)); }
      if (fxo.para || fxo.net) grant(fxo, Object.assign({ fi }, src));
    };
    for (const it of f.items) {
      const d = it.d, face = showing(d);
      if (muted(S, face)) { ev.push({ t: 'mute', fi, die: d.id, why: RULE[rule].name }); si++; continue; }
      const dd = { v: it.v, face, die: d, wild: it.wild };
      const again = [];
      eff.forEach(x => { if (x.def.retrig) { const n = x.def.retrig(S, c, dd, si, x.J, x.k) || 0; for (let q = 0; q < n; q++) again.push(x.slot); } });
      for (let r = 0; r <= again.length; r++) {
        if (r > 0) ev.push({ t: 'again', fi, die: d.id, charm: again[r - 1] });
        const doubled = improv && E && E.ts.tricked.includes(d.id);
        const base = it.v * power(d) * (doubled ? 2 : 1);
        if (base) put({ A: base }, { die: d.id, label: doubled ? 'Improvised' : null });
        if (d.traits.includes('weathered') && dieSize(d) === 4) put({ A: 4 }, { die: d.id, label: 'Weathered' });
        if (d.traits.includes('tempered') && E && E.trickTargets[d.id]) put({ A: 2 * E.trickTargets[d.id] }, { die: d.id, label: 'Tempered' });
        if (!c.blank) for (const tr of face.traits) {
          if (tr === 'bright') put({ A: 25 }, { die: d.id, label: 'Bright' });
          if (tr === 'fervent') put({ E: 4 }, { die: d.id, label: 'Fervent' });
          if (tr === 'glass') put({ Ex: 2 }, { die: d.id, label: 'Glass' });
          if (tr === 'gilded') put({ bq: 1 }, { die: d.id, label: 'Gilded' });
          if (tr === 'sheltering' && !shelterGiven && !(E && E.used.shelter)) { shelterGiven = true; put({ para: 1, src: 'shelter' }, { die: d.id, label: 'Sheltering' }); }
        }
        eff.forEach(x => { if (x.def.die) put(x.def.die(S, c, dd, x.J, x.k), { charm: x.slot }); });
      }
      si++;
    }
    f.pre = f.A * f.E;
    eff.forEach(x => { if (x.def.fig) put(x.def.fig(S, c, f, x.J, x.k), { charm: x.slot }); });
  });

  let lead = 0;
  figs.forEach((f, i) => { if (f.pre > figs[lead].pre) lead = i; });
  if (figs.length) ev.push({ t: 'lead', fi: lead });

  let ecl = 1;
  ev.push({ t: 'ens', value: ens });
  if (!c.blank) for (const d of c.shown) {
    const f = showing(d);
    if (!scoring.includes(d.id) && f.traits.includes('steel') && !muted(S, f)) { ecl *= 1.5; ev.push({ t: 'eclx', mul: 1.5, ecl, die: d.id, label: 'Steel' }); }
  }
  eff.forEach(x => {
    if (!x.def.hand) return;
    const r = x.def.hand(S, c, x.J, x.k);
    if (!r) return;
    if (r.leadA && figs.length) { const f = figs[lead]; f.A += r.leadA; ev.push({ t: 'A', fi: lead, amt: r.leadA, A: f.A, E: f.E, charm: x.slot }); }
    if (r.ecl) { ecl += r.ecl; ev.push({ t: 'ecl', amt: r.ecl, ecl, charm: x.slot }); }
    if (r.eclx) { ecl *= r.eclx; ev.push({ t: 'eclx', mul: r.eclx, ecl, charm: x.slot }); }
    if (r.para || r.net) grant(r, { charm: x.slot });
  });
  if (E && E.eclPenalty) { ecl = Math.max(0.1, ecl - E.eclPenalty); ev.push({ t: 'ecl', amt: -E.eclPenalty, ecl, label: 'Whispers' }); }

  const sum = figs.reduce((a, f) => a + f.A * f.E, 0);
  let total = Math.floor(sum * ens * ecl);
  const name = comboName(figs);
  // The request: Mastery (already held, or earned by this very scoring), a Claque, or the roll.
  let ok = null, via = null;
  if (c.req) {
    const counts = {};
    figs.forEach(f => { counts[f.type] = (counts[f.type] ?? S.levels[f.type].count) + 1 + (c.blank ? 0 : f.items.filter(it => showing(it.d).traits.includes('etched')).length); });
    if (c.claque) via = 'claque';
    else if (masteryCovers(S, c.req)) via = 'mastery';
    else if (fulfils(c.req.need, figs, dt, ens, scoring.length)) via = 'roll';
    else if (masteryCovers(S, c.req, counts)) via = 'star';
    ok = !!via;
  }
  let absorbed = false, zero = null;
  if (c.req && !ok && c.req.type === 'snub') {
    if (S.nets + wards.net > 0) absorbed = true; else zero = 'Snubbed';
  }
  if (c.req && !ok && c.req.type === 'heckle' && S.parasols + wards.para > 0) absorbed = true;
  if (rule === 'eye' && E && E.combos.includes(name)) zero = 'The Eye: already scored';
  if (c.req) ev.push({ t: 'req', ok, via, type: c.req.type, absorbed });
  if (zero) { total = 0; ev.push({ t: 'zero', why: zero }); }
  ev.push({ t: 'total', value: total, sum, ens, ecl });
  return { figs, events: ev, ens, ecl, sum, total, name, ok, via, bq, wards, lead, scoring, absorbed, zeroed: !!zero, dt };
}

// The game plays the highest-scoring arrangement; ties favour the request, then more dice.
function evaluate(S, preview) {
  const c0 = turnContext(S, null, preview);
  const base = c0.shown.map(d => ({ d, v: val(showing(d)), wild: isWild(S, d) }));
  if (!base.length) return null;
  const wi = [];
  base.forEach((it, i) => { if (it.wild && wi.length < 3) wi.push(i); });
  const cand = wi.length <= 2 ? Array.from({ length: 12 }, (_, i) => i + 1)
    : [...new Set(base.filter(b => !b.wild).flatMap(b => [b.v - 1, b.v, b.v + 1]).concat([1, 2, 3, 4, 5, 6, 12]))].filter(v => v >= 1 && v <= 12);
  let best = null;
  const consider = items => {
    for (const arr of arrangements(items)) {
      const c = Object.assign({}, c0);
      const r = scoreArrangement(S, arr, c);
      const better = !best || r.total > best.total || (r.total === best.total && (r.ok && !best.ok || (r.ok === best.ok && r.scoring.length > best.scoring.length)));
      if (better) { best = r; best.ctx = c; best.items = items.map(it => ({ id: it.d.id, v: it.v, wild: it.wild })); }
    }
  };
  const rec = k => {
    if (k === wi.length) { consider(base.map(b => Object.assign({}, b))); return; }
    for (const v of cand) { base[wi[k]].v = v; rec(k + 1); }
  };
  rec(0);
  return best;
}

// ---------------------------------------------------------------- run setup
function log(S, text) { S.log.unshift(text); if (S.log.length > 60) S.log.length = 60; }

function newRun(seed, tuning) {
  const S = {
    rs: seed | 0, seed: seed | 0, nid: 1, tuning: tuning || defaultTuning(),
    round: 1, phase: 'round', bouquets: 4, dice: [], removed: [], charms: [],
    tricks: [{ id: 'nudge', strain: 0 }, null], sleeves: [null, null],
    levels: Object.fromEntries(FIG_ORDER.map(t => [t, { lvl: 1, count: 0 }])),
    parasols: 0, nets: 0, altUsed: 0, levelsBought: 0, cleared: 0, encounters: 0, skipped: 0,
    jury: {}, juryUsed: [], nextRR: 0, enc: null, shop: null, offers: null, pending: [], log: [],
    favoursSeen: [], favourDouble: false, perks: { freeCharm: 0, freeRefresh: false },
    stats: { best: 0, fulfilled: 0, failed: 0, ovations: 0, clean: 0, spent: 0, unplayedPaid: 0, byMastery: 0, starsAt: {} },
  };
  for (let i = 0; i < 4; i++) S.dice.push(newDie(S));
  log(S, 'A new run: four d6s, 4 bouquets, Nudge in a Trick slot.');
  openRound(S);
  return S;
}

function baseGoal(round) {
  const a = (round - 1) * 7 / 17, i = Math.min(6, Math.floor(a)), f = a - i;
  return ANTE[i] * Math.pow(ANTE[i + 1] / ANTE[i], f);
}
function goalsFor(S, kind, rule) {
  const T = S.tuning;
  let g = baseGoal(S.round) * T.kindMult[kind] * T.goalScale;
  if (rule === 'wall') g *= 2;
  return { goal: round10(g) };
}
function randomCharm(S, exclude = []) {
  const r = rnd(S), tier = r < 0.62 ? 0 : r < 0.92 ? 1 : 2;
  const pool = CHARMS.filter(c => c.r === tier && !exclude.includes(c.id));
  return pick(S, pool.length ? pool : CHARMS).id;
}
function makeEncounter(S, kind, rule) {
  const g = goalsFor(S, kind, rule);
  return { kind, name: KIND_NAMES[kind], goal: g.goal, bounty: S.tuning.bounty[kind], rule: rule || null, requests: genRequests(S, kind) };
}

function drawJury(S, at) {
  const pool = JURY.filter(j => !S.juryUsed.includes(j.id) && !(at === 6 && (j.id === 'eye' || j.id === 'tide')));
  const j = pick(S, pool); S.jury[at] = j.id; S.juryUsed.push(j.id);
  return j;
}
function openRound(S) {
  const r = S.round;
  if (r === 1 || r === 7) {
    const at = r + 5, j = drawJury(S, at);
    log(S, `The Jury of round ${at} will sit under ${j.name}: ${j.desc}`);
  }
  if (r === 1 || r === 7 || r === 13) S.favoursSeen = [];
  if (r === 13) S.jury[18] = 'academy';
  S.phase = 'round';
  if (r % 6 === 0) {
    const rule = S.jury[r] || 'academy';
    S.offers = { encounters: [makeEncounter(S, r === 18 ? 'academy' : 'jury', rule)], favour: null };
  } else {
    const kinds = ['matinee', 'soiree', 'gala'];
    const list = rnd(S) < 0.35 ? shuffle(S, kinds).slice(0, 2).sort((a, b) => kinds.indexOf(a) - kinds.indexOf(b)) : kinds;
    // Favours: drawn without repetition within a cycle; no Jury to redraw in cycle 3.
    let pool = Object.keys(FAVOURS).filter(f => !S.favoursSeen.includes(f) && !(f === 'redraw' && r > 12));
    if (!pool.length) pool = Object.keys(FAVOURS).filter(f => !(f === 'redraw' && r > 12));
    const favour = pick(S, pool);
    S.favoursSeen.push(favour);
    S.offers = { encounters: list.map(k => makeEncounter(S, k, null)), favour };
  }
}

// Skipping grants the Favour; the doubling Favour applies the next one twice.
function skipRound(S) {
  if (!S.offers || !S.offers.favour) return false;
  const f = S.offers.favour;
  S.skipped++;
  if (f === 'double') { S.favourDouble = true; log(S, 'Skipped: the next Favour will be doubled.'); }
  else {
    const n = S.favourDouble ? 2 : 1;
    S.favourDouble = false;
    for (let i = 0; i < n; i++) applyFavour(S, f);
    if (n > 1) log(S, 'The doubled Favour applies twice.');
  }
  S.round++;
  openRound(S);
  return true;
}
function applyFavour(S, f) {
  if (f === 'alteration') S.pending.push({ type: 'altChoice', options: shuffle(S, TRAIT_ALTS).slice(0, 2) });
  else if (f === 'level') S.pending.push({ type: 'level', options: shuffle(S, FIG_ORDER).slice(0, 3) });
  else if (f === 'rerolls') { S.nextRR += 2; log(S, 'Favour: +2 rerolls in the next encounter.'); }
  else if (f === 'd6') addDie(S, newDie(S), 'Favour');
  else if (f === 'upgrade') S.pending.push({ type: 'upgradeDie', n: 1, why: 'The luthier' });
  else if (f === 'claque') S.pending.push({ type: 'altChoice', options: ['claque'] });
  else if (f === 'freeCharm') { S.perks.freeCharm++; log(S, 'Favour: one Charm in the next shop is free.'); }
  else if (f === 'freeRefresh') { S.perks.freeRefresh = true; log(S, 'Favour: refreshes are free in the next shop.'); }
  else if (f === 'redraw') {
    const at = Math.ceil(S.round / 6) * 6;
    if (at >= 18) { log(S, 'Favour: the Academy cannot be redrawn.'); return; }
    const old = S.jury[at], j = drawJury(S, at);
    log(S, `Favour: the Jury of round ${at} now sits under ${j.name} instead of ${RULE[old].name}.`);
  }
}
// A new die joins the pool; with a full pool, the player may discard a die for it or decline.
function addDie(S, d, why) {
  if (S.dice.length < MAX_DICE) { S.dice.push(d); log(S, `${why}: ${describeDie(d)} joins the pool.`); return true; }
  S.pending.push({ type: 'placeDie', die: d, why });
  return false;
}
function resolvePlaceDie(S, discardId) {
  const p = S.pending.find(x => x.type === 'placeDie');
  S.pending = S.pending.filter(x => x !== p);
  if (!p) return;
  const old = discardId != null && S.dice.find(x => x.id === discardId);
  if (!old) { log(S, `${p.why}: the new die is declined.`); return; }
  S.dice[S.dice.indexOf(old)] = p.die;
  log(S, `${p.why}: ${describeDie(old)} leaves the pool for ${describeDie(p.die)}.`);
}
// Puts an Alteration in an empty Sleeve, or in the given Sleeve (discarding its content).
function giveAlteration(S, id, sleeve) {
  const i = sleeve != null ? sleeve : S.sleeves.indexOf(null);
  if (i < 0) return false;
  S.sleeves[i] = id;
  log(S, `${ALTERATIONS[id].name} goes into the ${i ? 'right' : 'left'} Sleeve.`);
  return true;
}

// ---------------------------------------------------------------- encounter
function freshTurn() { return { rerolledIds: [], tricked: [], claque: false, momentum: false, rolled: false }; }
function startEncounter(S, idx) {
  const spec = S.offers.encounters[idx];
  if (S.encounters > 0) S.tricks.forEach(t => { if (t && t.strain > 0) t.strain--; });
  S.encounters++;
  let rerolls = S.tuning.rerolls + copies(S, 'rabbit') + S.nextRR;
  S.nextRR = 0;
  let turns = S.tuning.turns + copies(S, 'another');
  if (spec.rule === 'miser') rerolls = Math.min(1, rerolls);
  if (spec.rule === 'academy') rerolls = Math.floor(rerolls / 2);
  if (spec.rule === 'needle') turns = 3;
  S.enc = Object.assign({}, spec, {
    turn: 1, maxTurns: turns, rerolls, score: 0, curtain: false, run: {}, combos: [],
    sleightUsed: 0, rainyUsed: false, aftercareUsed: false, eclPenalty: 0, frightNext: false,
    used: { soft: false, patient: false, shelter: false }, clean: true,
    trickTargets: {}, ts: freshTurn(), extras: [], last: null,
  });
  S.offers = null;
  S.phase = 'encounter';
  log(S, `${spec.name} begins: goal ${spec.goal}, ${rerolls} rerolls, ${turns} turns.`);
}

function rollDie(S, d) {
  const act = d.faces.map((f, i) => [f, i]).filter(([f]) => f.on);
  if (S.forced && S.forced.length) {
    const v = S.forced.shift();
    const hit = act.find(([f]) => val(f) === v);
    if (hit) { d.up = hit[1]; return; }
  }
  d.up = act[Math.floor(rnd(S) * act.length)][1];
}
function postRoll(S, list) {
  const flipped = [];
  if (copies(S, 'weighted') > 0) for (const d of list) {
    const act = activeFaces(d);
    const lo = Math.min(...act.map(val)), hi = Math.max(...act.map(val));
    if (val(showing(d)) === lo && lo !== hi) { d.up = d.faces.indexOf(act.find(f => val(f) === hi)); flipped.push(d.id); }
  }
  const E = S.enc;
  let hid = null;
  if ((E.rule === 'fog' || E.frightNow) && list.length) {
    inPlay(S).forEach(d => { d.hidden = false; });
    const d = pick(S, list); d.hidden = true; hid = d.id;
  }
  return { flipped, hidden: hid };
}
function startTurn(S) {
  const E = S.enc;
  E.ts = freshTurn();
  E.ts.rolled = true;
  E.extras = [];
  for (let i = 0; i < copies(S, 'sixth'); i++) E.extras.push(newDie(S, 6, true));
  E.frightNow = E.frightNext; E.frightNext = false;
  const list = inPlay(S);
  list.forEach(d => { d.hidden = false; rollDie(S, d); });
  const r = postRoll(S, list);
  return Object.assign({ rolled: list.map(d => d.id) }, r);
}
function reroll(S, ids) {
  const E = S.enc;
  if (E.rerolls <= 0 || !ids.length) return null;
  E.rerolls--;
  S.charms.forEach(J => { if (J.id === 'still') J.s.x = 1; });
  const list = inPlay(S).filter(d => ids.includes(d.id));
  list.forEach(d => { d.hidden = false; rollDie(S, d); if (!E.ts.rerolledIds.includes(d.id)) E.ts.rerolledIds.push(d.id); });
  const r = postRoll(S, list);
  log(S, `Rerolled ${list.length} ${list.length === 1 ? 'die' : 'dice'}; ${E.rerolls} rerolls left this encounter.`);
  return Object.assign({ rolled: list.map(d => d.id) }, r);
}

// ---------------------------------------------------------------- tricks
function trickCost(S, slot) {
  const t = S.tricks[slot];
  if (!t) return null;
  return t.strain === 0 ? 0 : Math.pow(2, t.strain);
}
function findDie(S, id) { return inPlay(S).find(d => d.id === id); }
// Returns an error string, or null on success.
function useTrick(S, slot, a) {
  const t = S.tricks[slot], E = S.enc;
  if (!t || !E) return 'No Trick here.';
  const cost = trickCost(S, slot);
  if (S.bouquets < cost) return `This use costs ${cost} bouquets.`;
  const mark = d => { E.trickTargets[d.id] = (E.trickTargets[d.id] || 0) + 1; if (!E.ts.tricked.includes(d.id)) E.ts.tricked.push(d.id); };
  if (t.id === 'nudge') {
    const d = findDie(S, a.die); if (!d) return 'Choose a die.';
    const cur = val(showing(d));
    const act = activeFaces(d).filter(f => a.dir > 0 ? val(f) > cur : val(f) < cur).sort((x, y) => a.dir > 0 ? val(x) - val(y) : val(y) - val(x));
    if (!act.length) return `No active face ${a.dir > 0 ? 'above' : 'below'} ${cur}.`;
    d.up = d.faces.indexOf(act[0]); d.hidden = false; mark(d);
  } else if (t.id === 'echo') {
    const s = findDie(S, a.src), d = findDie(S, a.dst); if (!s || !d || s === d) return 'Choose a source die, then a different target die.';
    showing(d).tmpV = val(showing(s)); mark(d);
  } else if (t.id === 'exchange') {
    const x = findDie(S, a.a), y = findDie(S, a.b); if (!x || !y || x === y) return 'Choose two different dice.';
    const vx = val(showing(x)), vy = val(showing(y));
    showing(x).tmpV = vy; showing(y).tmpV = vx; mark(x); mark(y);
  } else if (t.id === 'whistle') {
    const q = E.requests[E.turn - 1];
    const parts = q ? (q.need.parts || [q.need]) : [];
    if (!parts.some(p => p.v != null)) return 'This request names no values.';
    parts.forEach(p => { if (p.v != null) p.v = Math.max(1, Math.min(12, p.v + a.dir)); });
  }
  S.bouquets -= cost;
  const sl = copies(S, 'sleight');
  if (sl > 0 && E.sleightUsed < sl) { E.sleightUsed++; log(S, `${TRICKS[t.id].name} used for ${cost} bouquets; Sleight keeps Strain at ${t.strain}.`); }
  else { t.strain++; log(S, `${TRICKS[t.id].name} used for ${cost} bouquets; Strain rises to ${t.strain}.`); }
  return null;
}

// ---------------------------------------------------------------- alterations
function claqueBlocked(S) {
  const E = S.enc, q = E ? E.requests[E.turn - 1] : null;
  if (!q) return 'There is no request this turn.';
  if (E.ts.claque) return 'The Claque is already in the stalls.';
  if (masteryCovers(S, q)) return 'Mastery already covers this request; the Claque stays in its Sleeve.';
  return null;
}
function useAlteration(S, sleeve, ids) {
  const id = S.sleeves[sleeve], A = ALTERATIONS[id];
  if (!A || !S.enc) return 'Nothing in this Sleeve.';
  if (id === 'claque') {
    const err = claqueBlocked(S);
    if (err) return err;
    S.enc.ts.claque = true; S.sleeves[sleeve] = null; S.altUsed++;
    log(S, 'The Claque takes its seats: this turn’s request will count as fulfilled.');
    return null;
  }
  const dice = ids.map(i => findDie(S, i)).filter(Boolean);
  if (dice.length < (A.min || 1) || dice.length > A.max) return `${A.name} needs ${A.min ? A.min : 'up to ' + A.max} ${A.max === 1 ? 'die' : 'dice'}.`;
  if (A.trait) dice.forEach(d => { const f = showing(d); if (!f.traits.includes(A.trait)) { f.traits.push(A.trait); if (f.traits.length > 2) f.traits.shift(); } });
  else if (id === 'emboss') dice.forEach(d => { const f = showing(d); f.v = Math.min(12, f.v + 1); f.tmpV = null; });
  else if (id === 'file') dice.forEach(d => { const f = showing(d); f.v = Math.max(1, f.v - 1); f.tmpV = null; });
  else if (id === 'transfer') { const f = showing(dice[0]); f.v = val(showing(dice[1])); f.tmpV = null; }
  S.sleeves[sleeve] = null;
  S.altUsed++;
  log(S, `${A.name} used on ${dice.length} ${dice.length === 1 ? 'die' : 'dice'}.`);
  return null;
}

// ---------------------------------------------------------------- commitment
function applyBonus(S, q, notes) {
  const E = S.enc, b = q.bonus;
  if (b.rr) E.rerolls += b.rr;
  if (b.strain) {
    const t = S.tricks.filter(Boolean).sort((x, y) => y.strain - x.strain)[0];
    if (t && t.strain > 0) { t.strain--; notes.push(`${TRICKS[t.id].name} eases to Strain ${t.strain}.`); }
    else notes.push('No Trick carries Strain to ease.');
  }
  if (b.ward === 'parasol') S.parasols++;
  if (b.ward === 'net') S.nets++;
  if (b.alt) {
    if (S.sleeves.includes(null)) { const id = pick(S, TRAIT_ALTS); giveAlteration(S, id); notes.push(`${ALTERATIONS[id].name} lands in a Sleeve.`); }
    else notes.push('Both Sleeves are full, so the Alteration is lost.');
  }
}
function commit(S) {
  const E = S.enc, T = S.tuning;
  inPlay(S).forEach(d => { d.hidden = false; });
  const res = evaluate(S, false);
  const notes = [];
  const req = E.requests[E.turn - 1] || null;
  // charm states that count turns
  S.charms.forEach(J => {
    if (J.id === 'hot') J.s.n = res.ctx.high ? 0 : J.s.n + 1;
    if (J.id === 'still' && !res.ctx.rerolledAny) J.s.x += 0.25;
  });
  E.score += res.total;
  S.stats.best = Math.max(S.stats.best, res.total);
  if (res.bq) { S.bouquets += res.bq; notes.push(`Gilded faces throw ${res.bq} bouquet${res.bq > 1 ? 's' : ''}.`); }
  // wards granted by this scoring, once per encounter per source; they may absorb this very request
  S.parasols += res.wards.para; S.nets += res.wards.net;
  res.wards.src.forEach(k => { E.used[k] = true; });
  if (res.wards.para) notes.push(`+${res.wards.para} Parasol.`);
  if (res.wards.net) notes.push(`+${res.wards.net} Safety net.`);
  // request
  if (req) {
    if (res.ok) {
      req.result = 'ok'; req.via = res.via;
      S.bouquets += T.reqBouquets;
      applyBonus(S, req, notes);
      S.stats.fulfilled++;
      if (res.via === 'mastery' || res.via === 'star') S.stats.byMastery++;
      notes.unshift(`Request fulfilled${res.via === 'claque' ? ' by the Claque' : res.via === 'mastery' || res.via === 'star' ? ' by Mastery' : ''}: ${T.reqBouquets} bouquets and ${bonusText(req.bonus)}.`);
    } else {
      S.stats.failed++;
      if (req.type === 'wish') { req.result = 'ko'; E.clean = false; notes.push('The Wish goes unanswered: no penalty, but no Ovation this time.'); }
      else if (req.type === 'snub') {
        if (res.absorbed) { S.nets--; req.result = 'saved'; notes.push('A Safety net catches the Snub; the score stands.'); }
        else { req.result = 'ko'; E.clean = false; notes.push('Snubbed: the turn scores nothing.'); }
      } else if (req.type === 'heckle') {
        if (S.parasols > 0) { S.parasols--; req.result = 'saved'; notes.push('A Parasol shelters the dice from the Heckle.'); }
        else {
          req.result = 'ko'; E.clean = false; S.pending.push({ type: 'heckle' });
          if (!E.aftercareUsed && copies(S, 'aftercare') > 0) { E.aftercareUsed = true; E.aftercareDue = true; }
        }
      } else { req.result = 'ko'; E.clean = false; notes.push(applyScandal(S, req.scandal)); }
    }
  }
  // frugal dice and shattering glass
  inPlay(S).forEach(d => { if (!res.scoring.includes(d.id) && d.traits.includes('frugal')) { S.bouquets++; notes.push('A Frugal die earns 1 bouquet.'); } });
  if (!res.ctx.blank) for (const id of res.scoring) {
    const d = findDie(S, id), f = showing(d);
    if (f.traits.includes('glass') && !muted(S, f) && rnd(S) < 0.25) { f.traits = f.traits.filter(t => t !== 'glass'); notes.push('A Glass face shatters.'); res.shattered = (res.shattered || []).concat(id); }
  }
  // Mastery stars (no levels), and streaks
  const types = res.figs.map(f => f.type);
  res.starsGained = [];
  res.figs.forEach(f => {
    if (f.high) return;
    const L = S.levels[f.type], before = starsOf(S, f.type);
    L.count += 1 + (res.ctx.blank ? 0 : f.items.filter(it => showing(it.d).traits.includes('etched')).length);
    const after = starsOf(S, f.type);
    for (let st = before + 1; st <= after; st++) {
      const at = S.stats.starsAt[f.type] || (S.stats.starsAt[f.type] = {});
      if (at[st] == null) at[st] = S.round;
      res.starsGained.push({ type: f.type, stars: st });
      notes.push(`Mastery: ${FIG_NAMES[f.type]} earns its ${['first', 'second', 'third'][st - 1]} star and now answers ${DEPTHS[st - 1]} requests.`);
    }
    if (E.rule === 'tide' && L.lvl > 1) { L.lvl--; notes.push(`The Tide: ${FIG_NAMES[f.type]} drops to level ${L.lvl}.`); }
  });
  FIG_ORDER.forEach(t => { E.run[t] = types.includes(t) ? (E.run[t] || 0) + 1 : 0; });
  if (!E.combos.includes(res.name)) E.combos.push(res.name);
  // momentum
  const scoredAll = S.dice.length > 0 && S.dice.every(d => res.scoring.includes(d.id) || d.traits.includes('eager'));
  if (scoredAll && !E.ts.momentum) {
    E.ts.momentum = true;
    const canUp = S.dice.some(d => dieSize(d) < 12), canRevive = S.removed.length > 0;
    if (canUp || canRevive) S.pending.push({ type: 'momentum', canUp, canRevive });
    else { S.bouquets += 4; notes.push('Momentum: nothing to upgrade or revive, so 4 bouquets.'); }
  }
  E.last = { name: res.name, total: res.total };
  log(S, `Turn ${E.turn}: ${res.name} scores ${res.total}. ${notes.join(' ')}`);
  res.notes = notes;
  return res;
}
function applyScandal(S, id) {
  const E = S.enc;
  if (id === 'grumble') E.rerolls = Math.max(0, E.rerolls - 2);
  if (id === 'whispers') E.eclPenalty += 0.5;
  if (id === 'withdrawn') S.bouquets = Math.max(0, S.bouquets - 3);
  if (id === 'fright') E.frightNext = true;
  if (id === 'critics') E.goal = round10(E.goal * 1.1);
  return `Scandal, ${SCANDALS[id].name.toLowerCase()}: ${SCANDALS[id].desc}.`;
}
function resolveHeckle(S, choice) {
  const E = S.enc;
  S.pending = S.pending.filter(p => p.type !== 'heckle' || p.done);
  let out;
  if (choice === 'rainy') {
    E.rainyUsed = true; S.bouquets -= 5; out = { rainy: true };
    log(S, 'Rainy Day: 5 bouquets paid instead of a decay.');
  } else {
    const d = S.dice.find(x => x.id === choice);
    const r = downgrade(S, d);
    out = { die: d.id, removed: r === 'removed' };
    log(S, r === 'removed' ? 'The Heckle destroys a d4; it leaves the pool.' : `The Heckle decays a die to ${describeDie(d)}.`);
  }
  if (E.aftercareDue) { E.aftercareDue = false; S.parasols++; log(S, 'Aftercare grants 1 Parasol.'); }
  return out;
}
// Ovation: 6 bouquets, a new d6 (replacing a die when the pool is full), or 2 die upgrades.
function ovationOptions(S) { return { die: true, full: S.dice.length >= MAX_DICE, upgrades: S.dice.some(d => dieSize(d) < 12) }; }
function resolveOvation(S, choice) {
  S.pending = S.pending.filter(p => p.type !== 'ovation' || p.done);
  const o = ovationOptions(S);
  if (choice === 'die') { addDie(S, newDie(S), 'Ovation'); return; }
  if (choice === 'upgrades' && o.upgrades) { S.pending.unshift({ type: 'upgradeDie', n: 2, why: 'Ovation' }); log(S, 'Ovation: two die upgrades.'); return; }
  S.bouquets += 6; log(S, 'Ovation: 6 bouquets.');
}
// One die upgrade from a pending choice; a pending choice with n > 1 stays until used up.
function resolveUpgrade(S, dieId) {
  const p = S.pending.find(x => x.type === 'upgradeDie');
  const d = S.dice.find(x => x.id === dieId);
  if (d && dieSize(d) < 12) { upgrade(S, d); log(S, `${p ? p.why : 'Upgrade'}: a die grows to ${describeDie(d)}.`); }
  if (p) { p.n--; if (p.n <= 0 || !S.dice.some(x => dieSize(x) < 12)) S.pending = S.pending.filter(x => x !== p); }
}
function resolveAltChoice(S, id, sleeve) {
  S.pending = S.pending.filter((x, i) => !(x.type === 'altChoice' && i === S.pending.findIndex(y => y.type === 'altChoice')));
  if (id) giveAlteration(S, id, sleeve);
}
// Options are read at resolution time: a Heckle resolved just before may have changed the pool.
function momentumOptions(S) { return { ups: S.dice.filter(d => dieSize(d) < 12).map(d => d.id), canRevive: S.removed.length > 0 }; }
function resolveMomentum(S, choice) {
  S.pending = S.pending.filter(p => p.type !== 'momentum');
  const o = momentumOptions(S);
  if (choice.bouquets || (!o.ups.length && !o.canRevive)) { S.bouquets += 4; log(S, 'Momentum: nothing to upgrade or revive, so 4 bouquets.'); return { bouquets: 4 }; }
  if (choice.revive) {
    S.removed.pop();
    const d = newDie(S, 4); d.faces = d.faces.slice(0, 4);
    addDie(S, d, 'Momentum revives a removed die');
    return { revived: d.id };
  }
  const d = S.dice.find(x => x.id === choice.upgrade);
  upgrade(S, d);
  log(S, `Momentum upgrades a die to ${describeDie(d)}.`);
  return { upgraded: d.id };
}
// After a committed turn and its pending choices: what happens next.
function endTurn(S) {
  const E = S.enc;
  E.extras = [];
  if (!S.dice.length) return defeat(S, 'The dice pool is empty.');
  if (E.score >= E.goal) {
    // Once the goal is reached before the last turn, the player bows or calls the curtain, once.
    if (E.turn >= E.maxTurns) return 'won';
    if (!E.curtain) return 'bowOffer';
    E.turn++;
    return 'next';
  }
  E.turn++;
  if (E.turn > E.maxTurns) return defeat(S, `The goal of ${E.goal} was not reached in ${E.maxTurns} turns.`);
  return 'next';
}
// Curtain call: every remaining turn is played, with its request and risks; there is no stopping midway.
function takeCurtainCall(S) { const E = S.enc; E.curtain = true; E.turn++; log(S, `Curtain call: turns ${E.turn} to ${E.maxTurns} will be played.`); }
// An Ovation needs every request of the encounter played, each fulfilled or warded (round 23, answer 3).
function ovationEarned(E) { return E.requests.slice(0, Math.min(E.requests.length, E.maxTurns)).every(q => q.result === 'ok' || q.result === 'saved'); }
function defeat(S, why) { S.phase = 'defeat'; S.defeat = why; log(S, 'Defeat. ' + why); return 'defeat'; }

function finishEncounter(S) {
  const E = S.enc, lines = [];
  lines.push([`Bounty for the ${E.name}`, E.bounty]);
  S.bouquets += E.bounty;
  // Requests left unplayed by a Bow pay nothing (DECISIONS round 22, answer 1).
  const clean = ovationEarned(E);
  const unplayed = E.requests.slice(0, Math.min(E.requests.length, E.maxTurns)).filter(q => !q.result);
  unplayed.forEach(q => { q.result = 'unplayed'; });
  if (unplayed.length) { lines.push([`${unplayed.length} request${unplayed.length > 1 ? 's' : ''} left unplayed`, null]); S.stats.bows = (S.stats.bows || 0) + 1; }
  if (E.curtain) S.stats.curtains = (S.stats.curtains || 0) + 1;
  if (clean) {
    S.stats.ovations++;
    S.stats.ovationRounds = (S.stats.ovationRounds || []).concat(S.round);
    lines.push(['Ovation! Every request answered', null]);
    S.pending.push({ type: 'ovation' });
  }
  const add = (label, n) => { if (n > 0) { lines.push([label, n]); S.bouquets += n; } };
  add('Piggy Bank', 3 * copies(S, 'piggy'));
  add('Tax Return, rerolls left', E.rerolls * copies(S, 'tax'));
  add('Repertoire, distinct line-ups', E.combos.length * copies(S, 'repertoire'));
  S.charms.forEach(J => { if (J.id === 'house') J.s.n++; });
  S.charms.slice().forEach(J => {
    if (J.id !== 'cracked') return;
    let broke = 0;
    for (let i = 0; i < J.copies; i++) if (rnd(S) < 0.2) broke++;
    if (broke) { J.copies -= broke; lines.push(['Cracked Die breaks', null]); if (J.copies <= 0) S.charms = S.charms.filter(x => x !== J); }
  });
  S.dice.forEach(d => d.faces.forEach(f => { f.tmpV = null; }));
  S.cleared++;
  log(S, `${E.name} cleared with ${E.score}.`);
  S.enc = null;
  if (S.round >= 18) { S.phase = 'victory'; log(S, 'The Academy applauds. The run is won.'); return lines; }
  S.phase = 'shop';
  openShop(S);
  return lines;
}
function gainCharm(S, id, replace) {
  const own = S.charms.find(J => J.id === id);
  if (own) { own.copies++; log(S, `${CHARM[id].name} stack grows to ${own.copies}.`); return true; }
  const J = { id, copies: 1, s: JSON.parse(JSON.stringify(CHARM[id].init || {})) };
  if (S.charms.length < 6) { S.charms.push(J); log(S, `${CHARM[id].name} joins the Charms.`); return true; }
  if (replace != null) { log(S, `${CHARM[S.charms[replace].id].name} is discarded for ${CHARM[id].name}.`); S.charms[replace] = J; return true; }
  S.pending.push({ type: 'replaceCharm', id });
  return false;
}
function chooseLevel(S, type, bought) {
  S.pending = S.pending.filter(p => p.type !== 'level');
  S.levels[type].lvl++;
  if (bought) S.levelsBought++;
  log(S, `${FIG_NAMES[type]} rises to level ${S.levels[type].lvl}.`);
}

// ---------------------------------------------------------------- shop
const SHARED = ['trick', 'die', 'upgrade', 'hermit', 'oracle'];
function genOffer(S, cat, taken) {
  if (cat === 'charm') { const id = randomCharm(S, taken); return { cat, id, price: CHARM[id].price }; }
  if (cat === 'alt') return { cat, id: pick(S, Object.keys(ALTERATIONS)), price: 3 };
  if (cat === 'level') return { cat, id: 'level', price: 4, options: shuffle(S, FIG_ORDER).slice(0, 3) };
  const k = pick(S, SHARED);
  if (k === 'trick') return { cat: 'trick', id: pick(S, Object.keys(TRICKS)), price: 6 };
  if (k === 'die') return { cat: 'die', id: 'die', price: 6, trait: rnd(S) < 0.5 ? pick(S, Object.keys(DIE_TRAITS)) : null };
  if (k === 'upgrade') return { cat: 'upgrade', id: 'upgrade', price: 7 };
  if (k === 'hermit') return { cat: 'hermit', id: 'hermit', price: 4 };
  return { cat: 'oracle', id: 'oracle', price: 5 };
}
function fillShop(S, keep) {
  const cats = ['charm', 'charm', 'alt', 'alt', 'alt', 'alt', 'level', 'level', 'shared'];
  const taken = [];
  S.shop.offers = cats.map((cat, i) => {
    if (keep && keep[i]) return keep[i];
    const o = genOffer(S, cat, taken);
    if (cat === 'charm') taken.push(o.id);
    o.slotCat = cat;
    return o;
  });
}
function openShop(S) {
  S.shop = { offers: [], refreshes: 0, reserved: null, freeCharm: S.perks.freeCharm, freeRefresh: S.perks.freeRefresh };
  S.perks = { freeCharm: 0, freeRefresh: false };
  fillShop(S);
}
function refreshCost(S) { return S.shop.freeRefresh ? 0 : S.tuning.refreshBase + S.tuning.refreshStep * S.shop.refreshes; }
function offerPrice(S, o) { return o.cat === 'charm' && S.shop.freeCharm > 0 ? 0 : o.price; }
function spend(S, n, what) {
  S.bouquets -= n; S.stats.spent += n;
  const k = S.stats.spentOn || (S.stats.spentOn = {});
  k[what] = (k[what] || 0) + n;
}
function refreshShop(S) {
  const cost = refreshCost(S);
  if (S.bouquets < cost) return 'Not enough bouquets.';
  spend(S, cost, 'refresh'); S.shop.refreshes++;
  const keep = S.shop.offers.map((o, i) => i === S.shop.reserved && !o.sold ? o : null);
  fillShop(S, keep);
  log(S, `Shop refreshed for ${cost} bouquets.`);
  return null;
}
function reserveOffer(S, i) { if (copies(S, 'nest') > 0) S.shop.reserved = S.shop.reserved === i ? null : i; }
// opt carries follow-up choices: replace (Charm or Trick slot), die (for an upgrade), fig (for a level).
function buy(S, i, opt = {}) {
  const o = S.shop.offers[i];
  if (!o || o.sold) return { err: 'Sold.' };
  const price = offerPrice(S, o);
  if (S.bouquets < price) return { err: 'Not enough bouquets.' };
  if (o.cat === 'charm') {
    const own = S.charms.some(J => J.id === o.id);
    if (!own && S.charms.length >= 6 && opt.replace == null) return { need: 'replaceCharm' };
    spend(S, price, 'charm'); if (price === 0) S.shop.freeCharm--; gainCharm(S, o.id, opt.replace);
  } else if (o.cat === 'alt') {
    const s = S.sleeves.indexOf(null);
    if (s < 0) return { err: 'Both Sleeves are full.' };
    spend(S, price, 'alteration'); giveAlteration(S, o.id);
  } else if (o.cat === 'level') {
    if (!opt.fig) return { need: 'level', options: o.options };
    spend(S, price, 'level'); chooseLevel(S, opt.fig, true);
  } else if (o.cat === 'trick') {
    const s = S.tricks.indexOf(null);
    if (s < 0 && opt.replace == null) return { need: 'replaceTrick' };
    spend(S, price, 'special'); S.tricks[s >= 0 ? s : opt.replace] = { id: o.id, strain: 0 };
    log(S, `${TRICKS[o.id].name} learned.`);
  } else if (o.cat === 'die') {
    spend(S, price, 'special'); const d = newDie(S); if (o.trait) d.traits.push(o.trait);
    addDie(S, d, `A d6${o.trait ? ' with ' + DIE_TRAITS[o.trait].name : ''}`);
  } else if (o.cat === 'upgrade') {
    if (opt.die == null) return { need: 'die' };
    const d = S.dice.find(x => x.id === opt.die);
    if (!d || dieSize(d) >= 12) return { err: 'That die cannot grow further.' };
    spend(S, price, 'special'); upgrade(S, d); log(S, `A die is upgraded to ${describeDie(d)}.`);
  } else if (o.cat === 'hermit') {
    spend(S, price, 'special'); const g = Math.min(24, S.bouquets); S.bouquets += g; log(S, `The Hermit doubles bouquets: +${g}.`);
  } else if (o.cat === 'oracle') {
    spend(S, price, 'special'); shuffle(S, FIG_ORDER).slice(0, 2).forEach(t => { S.levels[t].lvl++; }); S.levelsBought += 2; log(S, 'The Oracle levels 2 random acts.');
  }
  o.sold = true;
  if (S.shop.reserved === i) S.shop.reserved = null;
  return { ok: true };
}
function sellCharm(S, i) {
  const J = S.charms[i];
  const g = Math.max(1, Math.floor(CHARM[J.id].price / 2)) * J.copies;
  S.bouquets += g; S.charms.splice(i, 1);
  log(S, `${CHARM[J.id].name} sold for ${g} bouquets.`);
}
function moveCharm(S, from, to) {
  const [J] = S.charms.splice(from, 1);
  S.charms.splice(to, 0, J);
}
function leaveShop(S) { S.shop = null; S.round++; openRound(S); }

function offerText(o) {
  if (o.cat === 'charm') return { kind: 'Charm', name: CHARM[o.id].name, desc: CHARM[o.id].desc };
  if (o.cat === 'alt') return { kind: 'Alteration', name: ALTERATIONS[o.id].name, desc: ALTERATIONS[o.id].desc };
  if (o.cat === 'level') return { kind: 'Act level', name: 'An act level', desc: 'Reveal 3 acts and raise one by a level.' };
  if (o.cat === 'trick') return { kind: 'Trick', name: TRICKS[o.id].name, desc: TRICKS[o.id].desc };
  if (o.cat === 'die') return { kind: 'Die', name: 'A new d6', desc: o.trait ? `Carries the die trait ${DIE_TRAITS[o.trait].name}: ${DIE_TRAITS[o.trait].desc}` : 'A plain d6 joins the pool.' };
  if (o.cat === 'upgrade') return { kind: 'Die upgrade', name: 'Upgrade a die', desc: 'One die grows a size: d4 → d6 → d8 → d10 → d12. Dormant faces return first.' };
  if (o.cat === 'hermit') return { kind: 'Immediate', name: 'The Hermit', desc: 'Double your bouquets, at most +24.' };
  return { kind: 'Immediate', name: 'The Oracle', desc: 'Level 2 random acts.' };
}

return {
  POWER, FIG_ORDER, FIG_NAMES, DEFAULT_FIGS, KIND_NAMES, CHARMS, CHARM, TRICKS, FACE_TRAITS, DIE_TRAITS, ALTERATIONS, JURY, RULE, SCANDALS, FAVOURS,
  DEPTHS, TRAIT_ALTS,
  defaultTuning, momentumOptions, newRun, newDie, newFace, openRound, skipRound, startEncounter, startTurn, reroll, useTrick, trickCost, useAlteration,
  evaluate, commit, resolveHeckle, resolveMomentum, endTurn, takeCurtainCall, ovationEarned, finishEncounter, addDie, resolvePlaceDie, MAX_DICE, chooseLevel, gainCharm,
  ovationOptions, resolveOvation, resolveUpgrade, resolveAltChoice, giveAlteration, applyFavour, claqueBlocked,
  openShop, refreshShop, refreshCost, offerPrice, reserveOffer, buy, sellCharm, moveCharm, leaveShop, offerText,
  downgrade, upgrade, dieSize, power, showing, val, activeFaces, describeDie, inPlay, copies, muted, isWild,
  needText, bonusText, penaltyText, goalsFor, baseGoal, log, fx, figName,
  masteryCovers, printedMastery, masteryText, starsOf, partDepth,
};
})();
