// The pictures of the things the player holds and buys, in V11's Kandinsky look: a glyph for each Trick, Alteration, Spectacle, act level and Patronage, and a roundel for each Charm.
// Each is a fragment of SVG markup drawn on a 24 × 24 grid and set as the inner markup of an <svg>; the markup is built here from constants, never from player input.

import type { Html, HtmlBuilder } from 'foldkit/html'

import type { AlterationId, CharmRarity, SpectacleId, TrickId } from '../engine'
import { COLOURS } from './glyphs'
import type { Message } from './message'

type H = HtmlBuilder<Message>

const { yellow: Y, red: R, blue: B, violet: V, green: G, ink: K, paper: P, grey: GY } = COLOURS
const DIAMOND = 'M12 1.5 21.5 12 12 22.5 2.5 12Z'

// A Trick's own colour: Nudge blue, Echo red, Exchange yellow, Whistle black.
export type IconName = TrickId | AlterationId | SpectacleId | 'claque' | 'level' | 'patronage'

const ICONS: Readonly<Record<IconName, string>> = {
  nudge: `<path d="M12 1.5 19 9.4H5Z M5 14.6H19L12 22.5Z" fill="${B}"/><rect x="3" y="11" width="18" height="2" fill="${K}"/>`,
  echo: `<circle cx="8.2" cy="12" r="6.4" fill="${R}"/><circle cx="15.8" cy="12" r="6.4" fill="none" stroke="${K}" stroke-width="1.7"/>`,
  exchange: `<rect x="2.5" y="4" width="10" height="10" fill="${Y}"/><rect x="11.5" y="10" width="10" height="10" fill="none" stroke="${K}" stroke-width="1.7"/><path d="M4 21 20 3" stroke="${R}" stroke-width="1.8"/>`,
  whistle: `<circle cx="7" cy="16.5" r="5.2" fill="${K}"/><path d="M11.4 10.2A6 6 0 0 1 13.8 13.4M13.4 6.6A10 10 0 0 1 17.6 12M15.6 2.8A14 14 0 0 1 21.4 10.6" stroke="${B}" stroke-width="2" fill="none"/>`,
  // Alterations are diamonds, the Claque a split disc.
  gilder: `<path d="${DIAMOND}" fill="${Y}"/><circle cx="12" cy="12" r="3.4" fill="${K}"/>`,
  glazier: `<path d="${DIAMOND}" fill="#A9C9E8"/><path d="M8 13 13 8M10 16 16 10" stroke="#fff" stroke-width="1.6"/><path d="${DIAMOND}" fill="none" stroke="${B}" stroke-width="1.2"/>`,
  azure: `<path d="${DIAMOND}" fill="${B}"/><circle cx="12" cy="12" r="4" fill="${Y}"/>`,
  ember: `<path d="${DIAMOND}" fill="${R}"/><path d="M12 8 16 15H8Z" fill="${Y}"/>`,
  wildcard: `<path d="M12 1.5 21.5 12H12Z" fill="${R}"/><path d="M21.5 12 12 22.5V12Z" fill="${B}"/><path d="M12 22.5 2.5 12H12Z" fill="${G}"/><path d="M2.5 12 12 1.5V12Z" fill="${Y}"/>`,
  anvil: `<path d="${DIAMOND}" fill="${GY}"/><rect x="6.5" y="10.5" width="11" height="3" fill="${K}"/>`,
  emboss: `<path d="${DIAMOND}" fill="${Y}"/><path d="M12 7 16.5 15H7.5Z" fill="${K}"/>`,
  file: `<path d="${DIAMOND}" fill="${Y}"/><path d="M12 17 16.5 9H7.5Z" fill="${K}"/>`,
  transfer: `<path d="M8 3 14 10 8 17 2 10Z" fill="${R}"/><path d="M16 7 22 14 16 21 10 14Z" fill="none" stroke="${K}" stroke-width="1.6"/>`,
  etcher: `<path d="${DIAMOND}" fill="${P}" stroke="${K}" stroke-width="1.4"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="${K}" stroke-width="1.6"/>`,
  awning: `<path d="${DIAMOND}" fill="${P}" stroke="${K}" stroke-width="1.4"/><path d="M6.5 13.5A5.5 5.5 0 0 1 17.5 13.5Z" fill="${B}"/>`,
  claque: `<path d="M10.8 3.2A8.8 8.8 0 0 0 10.8 20.8Z" fill="${R}"/><path d="M13.2 3.2A8.8 8.8 0 0 1 13.2 20.8Z" fill="${Y}"/><path d="M12 1V23" stroke="${K}" stroke-width="1"/>`,
  // Spectacles, an act level and a Patronage.
  hermit: `<circle cx="9" cy="12" r="7.5" fill="${Y}"/><circle cx="15" cy="12" r="7.5" fill="${R}" style="mix-blend-mode:multiply"/>`,
  oracle: `<path d="M2 16A10 10 0 0 1 22 16Z" fill="${V}"/><circle cx="8.5" cy="12" r="2" fill="${P}"/><circle cx="15.5" cy="12" r="2" fill="${P}"/><path d="M2 19H22" stroke="${K}" stroke-width="1.6"/>`,
  wheel: `<circle cx="12" cy="12" r="9.5" fill="none" stroke="${K}" stroke-width="1.8"/><path d="M12 2.5V21.5M2.5 12H21.5M5.3 5.3 18.7 18.7M18.7 5.3 5.3 18.7" stroke="${R}" stroke-width="1.3"/><circle cx="12" cy="12" r="3" fill="${Y}"/>`,
  star: `<path d="${starPath(12, 12.8, 10.5)}" fill="${Y}"/><circle cx="12" cy="12.8" r="2.2" fill="${K}"/>`,
  lovers: `<circle cx="8.5" cy="12" r="6.5" fill="${R}"/><circle cx="15.5" cy="12" r="6.5" fill="none" stroke="${B}" stroke-width="2"/>`,
  twins: `<rect x="2" y="6" width="11" height="11" rx="1.5" fill="${K}"/><rect x="11" y="7" width="11" height="11" rx="1.5" fill="${Y}" stroke="${K}" stroke-width="1.4"/><circle cx="5.5" cy="9.5" r="1.2" fill="${P}"/><circle cx="9.5" cy="13.5" r="1.2" fill="${P}"/><circle cx="14.5" cy="10.5" r="1.2" fill="${K}"/><circle cx="18.5" cy="14.5" r="1.2" fill="${K}"/>`,
  magician: `<path d="M3 20H21" stroke="${K}" stroke-width="1.8"/><path d="M7 20V9H17V20Z" fill="${K}"/><rect x="4.5" y="7.5" width="15" height="2.4" fill="${K}"/><circle cx="18" cy="4.5" r="2.2" fill="${Y}"/>`,
  level: `<rect x="2" y="9" width="5.5" height="13" fill="${R}"/><rect x="9.25" y="14" width="5.5" height="8" fill="${Y}"/><rect x="16.5" y="11" width="5.5" height="11" fill="${B}"/>`,
  patronage: `<path d="M12 1.5 22 7.5V9H2V7.5Z" fill="${K}"/><path d="M4.5 10.5H7.5V18H4.5ZM10.5 10.5H13.5V18H10.5ZM16.5 10.5H19.5V18H16.5Z" fill="${R}"/><rect x="2" y="19" width="20" height="3" fill="${K}"/>`,
  // The acts, as dots and bars.
  high: `<circle cx="12" cy="12" r="5" fill="${K}"/>`,
  pair: `<circle cx="7.5" cy="12" r="4.2" fill="${K}"/><circle cx="16.5" cy="12" r="4.2" fill="${K}"/>`,
  three: `<circle cx="12" cy="6.5" r="3.8" fill="${K}"/><circle cx="6.8" cy="16" r="3.8" fill="${K}"/><circle cx="17.2" cy="16" r="3.8" fill="${K}"/>`,
  four: `<circle cx="7" cy="7" r="3.6" fill="${K}"/><circle cx="17" cy="7" r="3.6" fill="${K}"/><circle cx="7" cy="17" r="3.6" fill="${K}"/><circle cx="17" cy="17" r="3.6" fill="${K}"/>`,
  five: `<circle cx="6" cy="6" r="3.2" fill="${K}"/><circle cx="18" cy="6" r="3.2" fill="${K}"/><circle cx="12" cy="12" r="3.2" fill="${K}"/><circle cx="6" cy="18" r="3.2" fill="${K}"/><circle cx="18" cy="18" r="3.2" fill="${K}"/>`,
  six: `<circle cx="6" cy="5" r="2.9" fill="${K}"/><circle cx="18" cy="5" r="2.9" fill="${K}"/><circle cx="6" cy="12" r="2.9" fill="${K}"/><circle cx="18" cy="12" r="2.9" fill="${K}"/><circle cx="6" cy="19" r="2.9" fill="${K}"/><circle cx="18" cy="19" r="2.9" fill="${K}"/>`,
  seven: `<circle cx="6" cy="4.5" r="2.6" fill="${K}"/><circle cx="18" cy="4.5" r="2.6" fill="${K}"/><circle cx="6" cy="12" r="2.6" fill="${K}"/><circle cx="12" cy="12" r="2.6" fill="${K}"/><circle cx="18" cy="12" r="2.6" fill="${K}"/><circle cx="6" cy="19.5" r="2.6" fill="${K}"/><circle cx="18" cy="19.5" r="2.6" fill="${K}"/>`,
  eight: `<circle cx="7" cy="3.5" r="2.4" fill="${K}"/><circle cx="17" cy="3.5" r="2.4" fill="${K}"/><circle cx="7" cy="9.2" r="2.4" fill="${K}"/><circle cx="17" cy="9.2" r="2.4" fill="${K}"/><circle cx="7" cy="14.8" r="2.4" fill="${K}"/><circle cx="17" cy="14.8" r="2.4" fill="${K}"/><circle cx="7" cy="20.5" r="2.4" fill="${K}"/><circle cx="17" cy="20.5" r="2.4" fill="${K}"/>`,
  str4: bars(4),
  str5: bars(5),
  str6: bars(6),
  str7: bars(7),
  str8: bars(8),
}

// A star of five points on a ten-point path.
function starPath(cx: number, cy: number, radius: number): string {
  return `${Array.from({ length: 10 }, (_, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI) / 5
    const reach = index % 2 === 0 ? radius : radius * 0.42
    return `${index === 0 ? 'M' : 'L'}${(cx + reach * Math.cos(angle)).toFixed(2)} ${(cy + reach * Math.sin(angle)).toFixed(2)}`
  }).join('')}Z`
}

// A Straight of n values: bars climbing from left to right across the grid.
function bars(count: number): string {
  const gap = count <= 5 ? 0.9 : 0.8
  const width = (22 - 1 - gap * (count - 1)) / count
  return Array.from({ length: count }, (_, index) => {
    const height = 4 + (15 * index) / (count - 1)
    return `<rect x="${(1 + index * (width + gap)).toFixed(2)}" y="${(22 - height).toFixed(2)}" width="${width.toFixed(2)}" height="${height.toFixed(2)}" fill="${K}"/>`
  }).join('')
}

const iconSvg = (h: H, markup: string, size: number, label: string, className: string): Html =>
  h.svg([h.Class(className), h.ViewBox('0 0 24 24'), h.Width(`${size}`), h.Height(`${size}`), h.Role('img'), h.AriaLabel(label), h.InnerHTML(markup)])

// The picture named, on its grid.
export const iconView = (h: H, name: IconName, size = 24, label: string = name): Html => iconSvg(h, ICONS[name], size, label, 'glyph')

// ------------------------------------------------------------------ Charm roundels

// A few Charms have a core drawn for them; the others get a motif and colours taken from their id, so each keeps one face.
const CHARM_CORE: Readonly<Record<string, string>> = {
  twinFlame: `<circle cx="12" cy="12" r="10.5" fill="${P}"/><circle cx="8" cy="12" r="3.6" fill="${R}"/><circle cx="16" cy="12" r="3.6" fill="${R}"/>`,
  mirror: `<circle cx="12" cy="12" r="10.5" fill="${K}"/><path d="M12 1.5A10.5 10.5 0 0 1 12 22.5Z" fill="${Y}"/><circle cx="7.5" cy="12" r="2.4" fill="${Y}"/>`,
  triad: `<circle cx="12" cy="12" r="10.5" fill="${Y}"/><path d="M12 5 18.6 16.6H5.4Z" fill="${K}"/>`,
  hotStreak: `<circle cx="12" cy="12" r="10.5" fill="${P}"/><path d="M4.5 16A7.5 7.5 0 0 1 19.5 16M8 16A4 4 0 0 1 16 16" stroke="${R}" stroke-width="2.2" fill="none"/><circle cx="12" cy="16" r="1.8" fill="${K}"/>`,
  lastCall: `<circle cx="12" cy="12" r="10.5" fill="${B}"/><circle cx="12" cy="14.5" r="4.8" fill="${Y}"/><path d="M1.5 14.5H22.5" stroke="${K}" stroke-width="1.4"/>`,
  snakeEyes: `<circle cx="12" cy="12" r="10.5" fill="${P}"/><circle cx="8.3" cy="11" r="2.4" fill="${K}"/><circle cx="15.7" cy="11" r="2.4" fill="${K}"/><path d="M6 16.5Q12 19 18 16.5" stroke="${R}" stroke-width="1.8" fill="none"/>`,
  quintessence: `<circle cx="12" cy="12" r="10.5" fill="${V}"/><circle cx="8.6" cy="8.6" r="2" fill="${P}"/><circle cx="15.4" cy="8.6" r="2" fill="${P}"/><circle cx="8.6" cy="15.4" r="2" fill="${P}"/><circle cx="15.4" cy="15.4" r="2" fill="${P}"/>`,
}

const MOTIFS: ReadonlyArray<(front: string, accent: string) => string> = [
  (f, a) => `<circle cx="8" cy="12" r="3.4" fill="${f}"/><circle cx="16" cy="12" r="3.4" fill="${a}"/>`,
  f => `<path d="M12 5 18.6 16.6H5.4Z" fill="${f}"/>`,
  (f, a) => `<path d="M12 3A9 9 0 0 1 12 21Z" fill="${f}"/><circle cx="8" cy="12" r="2.2" fill="${a}"/>`,
  (f, a) => `<path d="M5 16A7 7 0 0 1 19 16" stroke="${f}" stroke-width="2.2" fill="none"/><circle cx="12" cy="16" r="2" fill="${a}"/>`,
  f => `<circle cx="8.6" cy="8.6" r="2" fill="${f}"/><circle cx="15.4" cy="8.6" r="2" fill="${f}"/><circle cx="8.6" cy="15.4" r="2" fill="${f}"/><circle cx="15.4" cy="15.4" r="2" fill="${f}"/>`,
  (f, a) => `<rect x="4" y="10" width="16" height="4" fill="${f}"/><circle cx="12" cy="12" r="2.6" fill="${a}"/>`,
  f => `<path d="M14.5 5A7 7 0 1 0 14.5 19A8 8 0 0 1 14.5 5Z" fill="${f}"/>`,
  (f, a) => `<circle cx="12" cy="12" r="6" fill="none" stroke="${f}" stroke-width="2.4"/><circle cx="12" cy="12" r="2" fill="${a}"/>`,
  (f, a) => `<path d="M5 5 19 19" stroke="${f}" stroke-width="2.2"/><circle cx="15" cy="8" r="3" fill="${a}"/>`,
  (f, a) => `<rect x="7" y="7" width="10" height="10" fill="${f}"/><circle cx="12" cy="12" r="2.4" fill="${a}"/>`,
  (f, a) => `<path d="M12 4 19 12 12 20 5 12Z" fill="${f}"/><path d="M12 9 15 12 12 15 9 12Z" fill="${a}"/>`,
  (f, a) => `<circle cx="12" cy="7" r="2.6" fill="${f}"/><circle cx="7" cy="16" r="2.6" fill="${a}"/><circle cx="17" cy="16" r="2.6" fill="${f}"/>`,
  (f, a) => `<path d="M4 16H20M4 12H14M4 8H9" stroke="${f}" stroke-width="2.2"/><circle cx="17" cy="8" r="2.4" fill="${a}"/>`,
  (f, a) => `<path d="M12 4V20M4 12H20" stroke="${f}" stroke-width="2.4"/><circle cx="12" cy="12" r="3" fill="${a}"/>`,
]
const BACKGROUNDS = [P, Y, R, B, K, V, G]

const hashOf = (text: string): number => {
  let hash = 2166136261
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return hash >>> 0
}

const charmCore = (id: string): string => {
  const known = CHARM_CORE[id]
  if (known !== undefined) return known
  const hash = hashOf(id)
  const background = BACKGROUNDS[hash % BACKGROUNDS.length] ?? P
  const dark = background !== P && background !== Y
  const front = dark ? (background === R ? K : P) : background === Y ? K : ([R, B, K][(hash >>> 5) % 3] ?? K)
  const accent = dark ? (background === K ? R : Y) : background === Y ? R : Y
  return `<circle cx="12" cy="12" r="10.5" fill="${background}"/>${(MOTIFS[(hash >>> 8) % MOTIFS.length] ?? MOTIFS[0]!)(front, accent)}`
}

// A Charm's rarity is told by its rings: one for Common, two for Uncommon, and a yellow band for Rare.
const rings = (rarity: CharmRarity): string =>
  rarity === 'common'
    ? `<circle cx="12" cy="12" r="8.9" fill="none" stroke="${K}" stroke-width="1.1"/>`
    : rarity === 'uncommon'
      ? `<circle cx="12" cy="12" r="8.9" fill="none" stroke="${K}" stroke-width="1.1"/><circle cx="12" cy="12" r="11" fill="none" stroke="${K}" stroke-width=".9"/>`
      : `<circle cx="12" cy="12" r="10.3" fill="none" stroke="${Y}" stroke-width="2.6"/><circle cx="12" cy="12" r="8.9" fill="none" stroke="${K}" stroke-width="1.1"/><circle cx="12" cy="12" r="11.7" fill="none" stroke="${K}" stroke-width=".7"/>`

export const charmMarkup = (id: string, rarity: CharmRarity): string => `<g transform="translate(12 12) scale(.78) translate(-12 -12)">${charmCore(id)}</g>${rings(rarity)}`

// A Charm's roundel: a core motif on a coloured disc, ringed by its rarity.
export const charmRoundel = (h: H, id: string, rarity: CharmRarity, size = 48, label = id): Html => iconSvg(h, charmMarkup(id, rarity), size, label, 'glyph roundel')
