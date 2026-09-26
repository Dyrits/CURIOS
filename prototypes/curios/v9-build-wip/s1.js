
// ============================================================================
// Throwaway page over the model: stage, dice animation, cascade, overlays, shop.
// Styled after mock-up C, "Point and line" (DECISIONS rounds 25 and 26).
// ============================================================================
(() => {
'use strict';
const C = Curios;
const $ = s => document.querySelector(s);
const wrap = $('#wrap'), app = $('#app');
const PI = Math.PI, rand = Math.random;
const lerp = (a, b, t) => a + (b - a) * t;
const fmt = n => { n = Math.floor(n); return n < 1e11 ? n.toLocaleString('en-US') : n.toExponential(3).replace('+', ''); };
const fx = n => (Math.round(n * 100) / 100).toString();
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const low = s => s.charAt(0).toLowerCase() + s.slice(1);
const params = new URLSearchParams(location.search);
const settings = { sound: true, speed: 1, dice: params.get('dice') === 'flat' ? 'flat' : 'solid' };
const wait = ms => new Promise(r => setTimeout(r, ms / settings.speed));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Colours the scoring words wherever descriptions are shown.
const rich = s => esc(s)
  .replace(/([+−×-][\d.]+ )?Applause/g, m => `<span class="tA">${m}</span>`)
  .replace(/([+−×-][\d.]+ )?Encore/g, m => `<span class="tE">${m}</span>`)
  .replace(/([+−×-][\d.]+ )?Éclat/g, m => `<span class="tX">${m}</span>`)
  .replace(/(\d+ )?bouquets?/g, m => `<span class="tB">${m}</span>`);

let S = null;
const ui = { phase: 'title', armed: null, preview: null, busy: false, stepHook: null };
window.CuriosPage = { get S() { return S; }, set S(v) { S = v; }, ui, settings };

// ---------------------------------------------------------------- palette and glyphs (after mock-up C)
const Y = '#F2B705', R = '#D52B1E', B = '#1C3F9C', V = '#6B3D99', GR = '#2E7A4E', K0 = '#000', P = '#ECE3CB', P2 = '#E1D3AE', P3 = '#D6C59A', GY = '#72695A', RO = '#E6A5B8';
const FONT = '"Futura","Century Gothic","Avenir Next","Trebuchet MS",sans-serif';
const KIND_COL = { matinee: [Y, '#000'], soiree: [R, P], gala: [B, P], jury: ['#000', P], academy: [V, P] };
const starPath = (cx, cy, r) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.42 : r; p += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(2) + ' ' + (cy + q * Math.sin(a)).toFixed(2); } return p + 'Z'; };
const spokes = (() => { let p = ''; for (let i = 0; i < 8; i++) { const a = i * PI / 4; p += `M${(12 + 7 * Math.cos(a)).toFixed(2)} ${(12 + 7 * Math.sin(a)).toFixed(2)}L${(12 + 10.8 * Math.cos(a)).toFixed(2)} ${(12 + 10.8 * Math.sin(a)).toFixed(2)}`; } return p; })();
const pent = (() => { let p = ''; for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * 2 * PI / 5; p += (i ? 'L' : 'M') + (12 + 10.5 * Math.cos(a)).toFixed(2) + ' ' + (12.8 + 10.5 * Math.sin(a)).toFixed(2); } return p + 'Z'; })();
const dieP = { 4: 'M12 2.5 22 20H2Z', 6: 'M3.5 3.5H20.5V20.5H3.5Z', 8: 'M12 1.5 20.5 12 12 22.5 3.5 12Z', 10: 'M12 1.5 20.5 10 12 22.5 3.5 10Z', 12: pent };
// Flat dice: one colour per size, ink for the numeral.
const FLATCOL = { 4: [Y, '#000'], 6: [R, P], 8: [B, P], 10: [GR, P], 12: ['#000', P] };
const DIA = 'M12 1.5 21.5 12 12 22.5 2.5 12Z';
const GL = {
  wish: `<circle cx="12" cy="12" r="9.5" fill="${Y}"/>`,
  heckle: `<path d="M12 2.6 22 20.4H2Z" fill="${R}"/>`,
  snub: `<rect x="2" y="8.6" width="20" height="6.8" fill="#000"/>`,
  scandal: `<path d="M15 3.2A9 9 0 1 0 15 20.8A10 10 0 0 1 15 3.2Z" fill="${V}"/>`,
  parasol: `<path d="M2.2 12.6A9.8 9.8 0 0 1 21.8 12.6Z" fill="${B}"/><path d="M12 12.6V19.4A2.3 2.3 0 0 1 7.4 19.4" fill="none" stroke="#000" stroke-width="1.9"/>`,
  net: `<path d="M5.4 6 9.6 16.4M12 5.2V17.6M18.6 6 14.4 16.4M2.6 10.4H21.4" stroke="#000" stroke-width="1.3" fill="none"/><path d="M2 6.2Q12 26 22 6.2" fill="none" stroke="${R}" stroke-width="2.4"/>`,
  clean: `<circle cx="12" cy="12" r="10" fill="${R}"/><circle cx="12" cy="12" r="5.2" fill="${Y}"/><circle cx="12" cy="12" r="1.9" fill="#000"/>`,
  unclean: `<circle cx="12" cy="12" r="9" fill="none" stroke="#000" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="${GY}"/><path d="M3 21 21 3" stroke="#000" stroke-width="2"/>`,
  bouquet: `<path d="M12 23 6 9M12 23 12.4 5.5M12 23 18.6 9.5" stroke="#000" stroke-width="1.4" fill="none"/><circle cx="5.8" cy="8.4" r="3.8" fill="${R}"/><circle cx="12.4" cy="4.8" r="3.8" fill="${Y}"/><circle cx="18.8" cy="9.4" r="3.8" fill="${B}"/>`,
  reroll: `<path d="M19.5 12A7.5 7.5 0 1 1 15.8 5.5" fill="none" stroke="#000" stroke-width="2.4"/><path d="M13.1 7.9 16.6 1.9 19.4 7.7Z" fill="#000"/>`,
  rerollP: `<path d="M19.5 12A7.5 7.5 0 1 1 15.8 5.5" fill="none" stroke="${P}" stroke-width="2.6"/><path d="M13.1 7.9 16.6 1.9 19.4 7.7Z" fill="${P}"/>`,
  star: `<path d="${starPath(12, 12.9, 11)}" fill="#000"/>`,
  starOff: `<path d="${starPath(12, 12.9, 10)}" fill="none" stroke="#000" stroke-width="1.5"/>`,
  gear: `<circle cx="12" cy="12" r="4.4" fill="none" stroke="#000" stroke-width="2.2"/><path d="${spokes}" stroke="#000" stroke-width="2.4"/>`,
  acts: `<rect x="2.5" y="15" width="4" height="6" fill="${Y}"/><rect x="7.5" y="11" width="4" height="10" fill="${R}"/><rect x="12.5" y="7" width="4" height="14" fill="${B}"/><rect x="17.5" y="3" width="4" height="18" fill="#000"/>`,
  book: `<path d="M12 6C9 4 5.5 4 2.5 5V20C5.5 19 9 19 12 21Z" fill="${B}"/><path d="M12 6C15 4 18.5 4 21.5 5V20C18.5 19 15 19 12 21Z" fill="none" stroke="#000" stroke-width="1.6"/>`,
  soundOn: `<path d="M3 9H7L12 4.5V19.5L7 15H3Z" fill="#000"/><path d="M15.5 8.5A5 5 0 0 1 15.5 15.5M18.5 5.5A9 9 0 0 1 18.5 18.5" stroke="${R}" stroke-width="2" fill="none"/>`,
  soundOff: `<path d="M3 9H7L12 4.5V19.5L7 15H3Z" fill="#000"/><path d="M15.5 9 21 15M21 9 15.5 15" stroke="${R}" stroke-width="2"/>`,
  // Tricks
  nudge: `<path d="M12 1.5 19 9.4H5Z M5 14.6H19L12 22.5Z" fill="${B}"/><rect x="3" y="11" width="18" height="2" fill="#000"/>`,
  echo: `<circle cx="8.2" cy="12" r="6.4" fill="${R}"/><circle cx="15.8" cy="12" r="6.4" fill="none" stroke="#000" stroke-width="1.7"/>`,
  exchange: `<rect x="2.5" y="4" width="10" height="10" fill="${Y}"/><rect x="11.5" y="10" width="10" height="10" fill="none" stroke="#000" stroke-width="1.7"/><path d="M4 21 20 3" stroke="${R}" stroke-width="1.8"/>`,
  whistle: `<circle cx="7" cy="16.5" r="5.2" fill="#000"/><path d="M11.4 10.2A6 6 0 0 1 13.8 13.4M13.4 6.6A10 10 0 0 1 17.6 12M15.6 2.8A14 14 0 0 1 21.4 10.6" stroke="${B}" stroke-width="2" fill="none"/>`,
  // Alterations: diamonds, the Claque a split disc
  gilder: `<path d="${DIA}" fill="${Y}"/><circle cx="12" cy="12" r="3.4" fill="#000"/>`,
  glazier: `<path d="${DIA}" fill="#A9C9E8"/><path d="M8 13 13 8M10 16 16 10" stroke="#fff" stroke-width="1.6"/><path d="${DIA}" fill="none" stroke="${B}" stroke-width="1.2"/>`,
  azure: `<path d="${DIA}" fill="${B}"/><circle cx="12" cy="12" r="4" fill="${Y}"/>`,
  ember: `<path d="${DIA}" fill="${R}"/><path d="M12 8 16 15H8Z" fill="${Y}"/>`,
  wildcard: `<path d="M12 1.5 21.5 12H12Z" fill="${R}"/><path d="M21.5 12 12 22.5V12Z" fill="${B}"/><path d="M12 22.5 2.5 12H12Z" fill="${GR}"/><path d="M2.5 12 12 1.5V12Z" fill="${Y}"/>`,
  anvil: `<path d="${DIA}" fill="${GY}"/><rect x="6.5" y="10.5" width="11" height="3" fill="#000"/>`,
  emboss: `<path d="${DIA}" fill="${Y}"/><path d="M12 7 16.5 15H7.5Z" fill="#000"/>`,
  file: `<path d="${DIA}" fill="${Y}"/><path d="M12 17 16.5 9H7.5Z" fill="#000"/>`,
  transfer: `<path d="M8 3 14 10 8 17 2 10Z" fill="${R}"/><path d="M16 7 22 14 16 21 10 14Z" fill="none" stroke="#000" stroke-width="1.6"/>`,
  etcher: `<path d="${DIA}" fill="${P}" stroke="#000" stroke-width="1.4"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="#000" stroke-width="1.6"/>`,
  awning: `<path d="${DIA}" fill="${P}" stroke="#000" stroke-width="1.4"/><path d="M6.5 13.5A5.5 5.5 0 0 1 17.5 13.5Z" fill="${B}"/>`,
  claque: `<path d="M10.8 3.2A8.8 8.8 0 0 0 10.8 20.8Z" fill="${R}"/><path d="M13.2 3.2A8.8 8.8 0 0 1 13.2 20.8Z" fill="${Y}"/><path d="M12 1V23" stroke="#000" stroke-width="1"/>`,
  // shop specials
  hermit: `<circle cx="9" cy="12" r="7.5" fill="${Y}"/><circle cx="15" cy="12" r="7.5" fill="${R}" style="mix-blend-mode:multiply"/>`,
  oracle: `<path d="M2 16A10 10 0 0 1 22 16Z" fill="${V}"/><circle cx="8.5" cy="12" r="2" fill="${P}"/><circle cx="15.5" cy="12" r="2" fill="${P}"/><path d="M2 19H22" stroke="#000" stroke-width="1.6"/>`,
  level: `<rect x="2" y="9" width="5.5" height="13" fill="${R}"/><rect x="9.25" y="14" width="5.5" height="8" fill="${Y}"/><rect x="16.5" y="11" width="5.5" height="11" fill="${B}"/>`,
  upgrade: `<path d="M8 13 12.5 18 8 23 3.5 18Z" fill="${B}"/><path d="M16 2 21 8 16 21 11 8Z" fill="${GR}"/>`,
  // acts
  high: `<circle cx="12" cy="12" r="5" fill="#000"/>`,
  pair: `<circle cx="7.5" cy="12" r="4.2" fill="#000"/><circle cx="16.5" cy="12" r="4.2" fill="#000"/>`,
  three: `<circle cx="12" cy="6.5" r="3.8" fill="#000"/><circle cx="6.8" cy="16" r="3.8" fill="#000"/><circle cx="17.2" cy="16" r="3.8" fill="#000"/>`,
  four: `<circle cx="7" cy="7" r="3.6" fill="#000"/><circle cx="17" cy="7" r="3.6" fill="#000"/><circle cx="7" cy="17" r="3.6" fill="#000"/><circle cx="17" cy="17" r="3.6" fill="#000"/>`,
  five: `<circle cx="6" cy="6" r="3.2" fill="#000"/><circle cx="18" cy="6" r="3.2" fill="#000"/><circle cx="12" cy="12" r="3.2" fill="#000"/><circle cx="6" cy="18" r="3.2" fill="#000"/><circle cx="18" cy="18" r="3.2" fill="#000"/>`,
  six: `<circle cx="6" cy="5" r="2.9" fill="#000"/><circle cx="18" cy="5" r="2.9" fill="#000"/><circle cx="6" cy="12" r="2.9" fill="#000"/><circle cx="18" cy="12" r="2.9" fill="#000"/><circle cx="6" cy="19" r="2.9" fill="#000"/><circle cx="18" cy="19" r="2.9" fill="#000"/>`,
  str4: `<rect x="2.5" y="15" width="4" height="6" fill="#000"/><rect x="7.5" y="11" width="4" height="10" fill="#000"/><rect x="12.5" y="7" width="4" height="14" fill="#000"/><rect x="17.5" y="3" width="4" height="18" fill="#000"/>`,
  str5: `<rect x="1.5" y="17" width="3.4" height="5" fill="#000"/><rect x="5.9" y="13.5" width="3.4" height="8.5" fill="#000"/><rect x="10.3" y="10" width="3.4" height="12" fill="#000"/><rect x="14.7" y="6.5" width="3.4" height="15.5" fill="#000"/><rect x="19.1" y="3" width="3.4" height="19" fill="#000"/>`,
  str6: `<rect x="1" y="18" width="3" height="4" fill="#000"/><rect x="4.8" y="15" width="3" height="7" fill="#000"/><rect x="8.6" y="12" width="3" height="10" fill="#000"/><rect x="12.4" y="9" width="3" height="13" fill="#000"/><rect x="16.2" y="6" width="3" height="16" fill="#000"/><rect x="20" y="3" width="3" height="19" fill="#000"/>`,
  // stamps
  fulfilled: `<circle cx="12" cy="12" r="8" fill="none" stroke="#000" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#000"/>`,
  failed: `<path d="M4 4 20 20M20 4 4 20" stroke="#000" stroke-width="2.6"/>`,
  warded: `<path d="M4 4 20 20M20 4 4 20" stroke="#000" stroke-width="1.2"/><path d="M3 14A9 9 0 0 1 21 14Z" fill="${B}"/>`,
  bymastery: `<circle cx="12" cy="12" r="9" fill="none" stroke="#000" stroke-width="1.6" stroke-dasharray="3 2.2"/><path d="${starPath(12, 12.6, 6)}" fill="#000"/>`,
  unplayed: `<circle cx="12" cy="12" r="8" fill="none" stroke="${GY}" stroke-width="1.6" stroke-dasharray="2 2.4"/>`,
  lower: `<path d="M5 8H19L12 18Z" fill="currentColor"/>`,
  higher: `<path d="M5 16H19L12 6Z" fill="currentColor"/>`,
};
// Charm roundels: a core motif on a coloured disc, rarity as rings (Common one, Uncommon two, Rare a yellow band).
const CHARM_CORE = {
  twin: `<circle cx="12" cy="12" r="10.5" fill="${P}"/><circle cx="8" cy="12" r="3.6" fill="${R}"/><circle cx="16" cy="12" r="3.6" fill="${R}"/>`,
  mirror: `<circle cx="12" cy="12" r="10.5" fill="#000"/><path d="M12 1.5A10.5 10.5 0 0 1 12 22.5Z" fill="${Y}"/><circle cx="7.5" cy="12" r="2.4" fill="${Y}"/>`,
  triad: `<circle cx="12" cy="12" r="10.5" fill="${Y}"/><path d="M12 5 18.6 16.6H5.4Z" fill="#000"/>`,
  hot: `<circle cx="12" cy="12" r="10.5" fill="${P}"/><path d="M4.5 16A7.5 7.5 0 0 1 19.5 16M8 16A4 4 0 0 1 16 16" stroke="${R}" stroke-width="2.2" fill="none"/><circle cx="12" cy="16" r="1.8" fill="#000"/>`,
  lastcall: `<circle cx="12" cy="12" r="10.5" fill="${B}"/><circle cx="12" cy="14.5" r="4.8" fill="${Y}"/><path d="M1.5 14.5H22.5" stroke="#000" stroke-width="1.4"/>`,
  snake: `<circle cx="12" cy="12" r="10.5" fill="${P}"/><circle cx="8.3" cy="11" r="2.4" fill="#000"/><circle cx="15.7" cy="11" r="2.4" fill="#000"/><path d="M6 16.5Q12 19 18 16.5" stroke="${R}" stroke-width="1.8" fill="none"/>`,
  quint: `<circle cx="12" cy="12" r="10.5" fill="${V}"/><circle cx="8.6" cy="8.6" r="2" fill="${P}"/><circle cx="15.4" cy="8.6" r="2" fill="${P}"/><circle cx="8.6" cy="15.4" r="2" fill="${P}"/><circle cx="15.4" cy="15.4" r="2" fill="${P}"/>`,
};
const hashStr = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
// Other Charms get a motif and colours drawn from their id, so each keeps one face.
const MOTIFS = [
  (f, a) => `<circle cx="8" cy="12" r="3.4" fill="${f}"/><circle cx="16" cy="12" r="3.4" fill="${a}"/>`,
  (f) => `<path d="M12 5 18.6 16.6H5.4Z" fill="${f}"/>`,
  (f, a) => `<path d="M12 3A9 9 0 0 1 12 21Z" fill="${f}"/><circle cx="8" cy="12" r="2.2" fill="${a}"/>`,
  (f, a) => `<path d="M5 16A7 7 0 0 1 19 16" stroke="${f}" stroke-width="2.2" fill="none"/><circle cx="12" cy="16" r="2" fill="${a}"/>`,
  (f) => `<circle cx="8.6" cy="8.6" r="2" fill="${f}"/><circle cx="15.4" cy="8.6" r="2" fill="${f}"/><circle cx="8.6" cy="15.4" r="2" fill="${f}"/><circle cx="15.4" cy="15.4" r="2" fill="${f}"/>`,
  (f, a) => `<rect x="4" y="10" width="16" height="4" fill="${f}"/><circle cx="12" cy="12" r="2.6" fill="${a}"/>`,
  (f) => `<path d="M14.5 5A7 7 0 1 0 14.5 19A8 8 0 0 1 14.5 5Z" fill="${f}"/>`,
  (f, a) => `<circle cx="12" cy="12" r="6" fill="none" stroke="${f}" stroke-width="2.4"/><circle cx="12" cy="12" r="2" fill="${a}"/>`,
  (f, a) => `<path d="M5 5 19 19" stroke="${f}" stroke-width="2.2"/><circle cx="15" cy="8" r="3" fill="${a}"/>`,
  (f, a) => `<rect x="7" y="7" width="10" height="10" fill="${f}"/><circle cx="12" cy="12" r="2.4" fill="${a}"/>`,
  (f, a) => `<path d="M12 4 19 12 12 20 5 12Z" fill="${f}"/><path d="M12 9 15 12 12 15 9 12Z" fill="${a}"/>`,
  (f, a) => `<circle cx="12" cy="7" r="2.6" fill="${f}"/><circle cx="7" cy="16" r="2.6" fill="${a}"/><circle cx="17" cy="16" r="2.6" fill="${f}"/>`,
  (f, a) => `<path d="M4 16H20M4 12H14M4 8H9" stroke="${f}" stroke-width="2.2"/><circle cx="17" cy="8" r="2.4" fill="${a}"/>`,
  (f, a) => `<path d="M12 4V20M4 12H20" stroke="${f}" stroke-width="2.4"/><circle cx="12" cy="12" r="3" fill="${a}"/>`,
];
const CHARM_BGS = [P, Y, R, B, '#000', V, GR];
function charmCore(id) {
  if (CHARM_CORE[id]) return CHARM_CORE[id];
  const h = hashStr(id), bg = CHARM_BGS[h % CHARM_BGS.length];
  const dark = bg !== P && bg !== Y;
  const f = dark ? (bg === R ? '#000' : P) : (bg === Y ? '#000' : [R, B, '#000'][(h >>> 5) % 3]);
  const a = dark ? (bg === '#000' ? R : Y) : (bg === Y ? R : Y);
  return `<circle cx="12" cy="12" r="10.5" fill="${bg}"/>` + MOTIFS[(h >>> 8) % MOTIFS.length](f, a);
}
function charmFrag(id, r) {
  const core = `<g transform="translate(12 12) scale(.78) translate(-12 -12)">${charmCore(id)}</g>`;
  const rings = r === 0 ? `<circle cx="12" cy="12" r="8.9" fill="none" stroke="#000" stroke-width="1.1"/>`
    : r === 1 ? `<circle cx="12" cy="12" r="8.9" fill="none" stroke="#000" stroke-width="1.1"/><circle cx="12" cy="12" r="11" fill="none" stroke="#000" stroke-width=".9"/>`
    : `<circle cx="12" cy="12" r="10.3" fill="none" stroke="${Y}" stroke-width="2.6"/><circle cx="12" cy="12" r="8.9" fill="none" stroke="#000" stroke-width="1.1"/><circle cx="12" cy="12" r="11.7" fill="none" stroke="#000" stroke-width=".7"/>`;
  return core + rings;
}
function dieFrag(size, num) {
  const [f, ink] = FLATCOL[size] || FLATCOL[6];
  return `<path d="${dieP[size] || dieP[6]}" fill="${f}"/>` + (num != null ? `<text x="12" y="${size === 4 ? 17.6 : 16.4}" text-anchor="middle" font-family='${FONT}' font-weight="700" font-size="${size === 4 ? 8 : String(num).length > 1 ? 8.5 : 10}" fill="${ink}">${num}</text>` : '');
}
const frag = n => GL[n] || '';
const I = (n, s = 16, cls = '') => `<svg class="ig ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${frag(n)}</svg>`;
const IF = (f, s = 16, st = '') => `<svg class="ig" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" style="${st}">${f}</svg>`;
const G = (n, cx, cy, s, attrs = '') => `<g transform="translate(${(cx - s / 2).toFixed(1)} ${(cy - s / 2).toFixed(1)}) scale(${(s / 24).toFixed(4)})" ${attrs}>${frag(n)}</g>`;
const GF = (f, cx, cy, s, attrs = '') => `<g transform="translate(${(cx - s / 2).toFixed(1)} ${(cy - s / 2).toFixed(1)}) scale(${(s / 24).toFixed(4)})" ${attrs}>${f}</g>`;
const tipA = html => `data-tip="${esc(html)}"`;
const H = (x, y, w, inner, cls = '', extra = '') => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;${w ? `width:${w}px;` : ''}" ${extra}>${inner}</div>`;
const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const line = (x1, y1, x2, y2, w = 1.3, col = '#000', extra = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${col}" stroke-width="${w}" ${extra}/>`;
const svgBox = (w, h, inner, st = '') => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible;${st}">${inner}</svg>`;
const starsI = (n, s = 12, off = 0) => `<span class="stars">${Array.from({ length: n }, () => I('star', s)).join('')}${Array.from({ length: off }, () => I('starOff', s)).join('')}</span>`;
const bq = (n, s = 15) => `<span class="nowrap">${I('bouquet', s)}&#8202;<b class="num">${n}</b></span>`;
const figGlyph = t => GL[t] ? t : 'pair';
const strainDots = (n, col = '#000') => `<span style="display:inline-flex;gap:3px;vertical-align:middle">${[0, 1, 2].map(i => `<span style="width:7px;height:7px;border-radius:50%;${i < n ? `background:${col}` : `border:1.3px solid ${col}`}"></span>`).join('')}</span>`;
const RAR = ['Common', 'Uncommon', 'Rare'];
const TYPE_NAMES = { wish: 'Wish', heckle: 'Heckle', snub: 'Snub', scandal: 'Scandal' };
// ---------------------------------------------------------------- audio
let AC = null, master, noiseBuf;
function ensureAudio() {
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = AC.createGain(); master.gain.value = 0.6; master.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1;
  }
  if (AC.state === 'suspended') AC.resume();
  master.gain.value = settings.sound ? 0.6 : 0;
}
function tone(f, dur, type = 'sine', vol = 0.15, when = 0, f2 = 0) {
  if (!AC || !settings.sound) return;
  const t = (when || AC.currentTime) + 0.001, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, type, freq, q = 1, when = 0) {
  if (!AC || !settings.sound) return;
  const t = (when || AC.currentTime) + 0.001, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; s.playbackRate.value = 0.8 + rand() * 0.4;
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t, rand() * 0.5); s.stop(t + dur + 0.02);
}
const semi = n => Math.pow(2, n / 12);
const sfx = {
  clack(v = 1) { noise(0.045, 0.26 * v, 'bandpass', 1500 + rand() * 1600, 2.5); tone(160 + rand() * 60, 0.05, 'triangle', 0.1 * v); },
  select() { tone(988, 0.05, 'triangle', 0.07); },
  unselect() { tone(740, 0.05, 'triangle', 0.06); },
  chip(n) { tone(587 * semi(n), 0.12, 'triangle', 0.12); tone(1174 * semi(n), 0.07, 'sine', 0.04); },
  mult(n) { tone(392 * semi(n), 0.16, 'sine', 0.1); tone(784 * semi(n), 0.1, 'triangle', 0.05); },
  xmult(n) { if (!AC) return; [0, 4, 7, 12].forEach((k, i) => tone(523 * semi(n + k), 0.3, 'triangle', 0.05, AC.currentTime + i * 0.035)); },
  coin() { if (!AC) return; tone(1568, 0.08, 'sine', 0.07); tone(2093, 0.18, 'sine', 0.06, AC.currentTime + 0.06); },
  bell() { if (!AC) return; [0, 7, 12].forEach((k, i) => tone(880 * semi(k), 0.5, 'sine', 0.06, AC.currentTime + i * 0.06)); },
  nope() { tone(200, 0.18, 'square', 0.04, 0, 130); },
  score() { tone(262, 0.4, 'triangle', 0.06, 0, 1046); },
  applause(n = 1) { if (!AC || !settings.sound) return; const k = Math.round(14 + 20 * n); for (let i = 0; i < k; i++) noise(0.03, 0.05 + rand() * 0.05, 'bandpass', 1200 + rand() * 1800, 1.4, AC.currentTime + rand() * (0.5 + n * 0.6)); },
  win() { if (!AC) return; [0, 4, 7, 12, 16, 19].forEach((k, i) => tone(523 * semi(k), 0.4, 'triangle', 0.09, AC.currentTime + i * 0.08)); },
  lose() { if (!AC) return; [0, -3, -7, -12].forEach((k, i) => tone(330 * semi(k), 0.55, 'sawtooth', 0.04, AC.currentTime + i * 0.2)); },
  shatter() { noise(0.35, 0.22, 'highpass', 4000, 0.7); },
  whoosh() { noise(0.4, 0.1, 'bandpass', 900, 0.8); },
};
addEventListener('pointerdown', ensureAudio, { once: true });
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
