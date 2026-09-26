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
