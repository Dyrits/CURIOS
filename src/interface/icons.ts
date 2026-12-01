// The pictures of the things the player holds and buys, in V11's Kandinsky look: a glyph for each Trick, Alteration, Spectacle, act level and Patronage, and a roundel for each Charm.
// Each is built declaratively on a 24 × 24 SVG grid from constants.

import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";

import type { AlterationIdentifier, CharmRarity, SpectacleIdentifier, TrickIdentifier } from "../engine";
import { COLOURS, svg } from "./glyphs";
import type { Message } from "./message";

type H = Html.H<Message>;
type Node = View.Input<Message>;

const { yellow: Y, red: R, blue: B, violet: V, green: G, ink: K, paper: P, grey: GY } = COLOURS;
const DIAMOND = "M12 1.5 21.5 12 12 22.5 2.5 12Z";

// A Trick's own colour: Nudge blue, Echo red, Exchange yellow, Whistle black.
export type IconName = TrickIdentifier | AlterationIdentifier | SpectacleIdentifier | "claque" | "level" | "patronage";

// A star of five points on a ten-point path.
function starPath(cx: number, cy: number, radius: number): string {
  return `${Array.from({ length: 10 }, (_, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    const reach = index % 2 === 0 ? radius : radius * 0.42;
    return `${index === 0 ? "M" : "L"}${(cx + reach * Math.cos(angle)).toFixed(2)} ${(cy + reach * Math.sin(angle)).toFixed(2)}`;
  }).join("")}Z`;
}

const ICONS: Readonly<Record<IconName, (h: H) => ReadonlyArray<Node>>> = {
  nudge: (h) => [h.path.attrs({ d: "M12 1.5 19 9.4H5Z M5 14.6H19L12 22.5Z", fill: B }), h.rect.attrs({ x: "3", y: "11", width: "18", height: "2", fill: K })],
  echo: (h) => [
    h.circle.attrs({ cx: "8.2", cy: "12", r: "6.4", fill: R }),
    h.circle.attrs({ cx: "15.8", cy: "12", r: "6.4", fill: "none", stroke: K, "stroke-width": "1.7" }),
  ],
  exchange: (h) => [
    h.rect.attrs({ x: "2.5", y: "4", width: "10", height: "10", fill: Y }),
    h.rect.attrs({ x: "11.5", y: "10", width: "10", height: "10", fill: "none", stroke: K, "stroke-width": "1.7" }),
    h.path.attrs({ d: "M4 21 20 3", stroke: R, "stroke-width": "1.8" }),
  ],
  whistle: (h) => [
    h.circle.attrs({ cx: "7", cy: "16.5", r: "5.2", fill: K }),
    h.path.attrs({
      d: "M11.4 10.2A6 6 0 0 1 13.8 13.4M13.4 6.6A10 10 0 0 1 17.6 12M15.6 2.8A14 14 0 0 1 21.4 10.6",
      stroke: B,
      "stroke-width": "2",
      fill: "none",
    }),
  ],
  // Alterations are diamonds, the Claque a split disc.
  gilder: (h) => [h.path.attrs({ d: DIAMOND, fill: Y }), h.circle.attrs({ cx: "12", cy: "12", r: "3.4", fill: K })],
  glazier: (h) => [
    h.path.attrs({ d: DIAMOND, fill: "#A9C9E8" }),
    h.path.attrs({ d: "M8 13 13 8M10 16 16 10", stroke: "#fff", "stroke-width": "1.6" }),
    h.path.attrs({ d: DIAMOND, fill: "none", stroke: B, "stroke-width": "1.2" }),
  ],
  azure: (h) => [h.path.attrs({ d: DIAMOND, fill: B }), h.circle.attrs({ cx: "12", cy: "12", r: "4", fill: Y })],
  ember: (h) => [h.path.attrs({ d: DIAMOND, fill: R }), h.path.attrs({ d: "M12 8 16 15H8Z", fill: Y })],
  wildcard: (h) => [
    h.path.attrs({ d: "M12 1.5 21.5 12H12Z", fill: R }),
    h.path.attrs({ d: "M21.5 12 12 22.5V12Z", fill: B }),
    h.path.attrs({ d: "M12 22.5 2.5 12H12Z", fill: G }),
    h.path.attrs({ d: "M2.5 12 12 1.5V12Z", fill: Y }),
  ],
  anvil: (h) => [h.path.attrs({ d: DIAMOND, fill: GY }), h.rect.attrs({ x: "6.5", y: "10.5", width: "11", height: "3", fill: K })],
  emboss: (h) => [h.path.attrs({ d: DIAMOND, fill: Y }), h.path.attrs({ d: "M12 7 16.5 15H7.5Z", fill: K })],
  file: (h) => [h.path.attrs({ d: DIAMOND, fill: Y }), h.path.attrs({ d: "M12 17 16.5 9H7.5Z", fill: K })],
  transfer: (h) => [
    h.path.attrs({ d: "M8 3 14 10 8 17 2 10Z", fill: R }),
    h.path.attrs({ d: "M16 7 22 14 16 21 10 14Z", fill: "none", stroke: K, "stroke-width": "1.6" }),
  ],
  etcher: (h) => [
    h.path.attrs({ d: DIAMOND, fill: P, stroke: K, "stroke-width": "1.4" }),
    h.circle.attrs({ cx: "12", cy: "12", r: "4.2", fill: "none", stroke: K, "stroke-width": "1.6" }),
  ],
  awning: (h) => [h.path.attrs({ d: DIAMOND, fill: P, stroke: K, "stroke-width": "1.4" }), h.path.attrs({ d: "M6.5 13.5A5.5 5.5 0 0 1 17.5 13.5Z", fill: B })],
  claque: (h) => [
    h.path.attrs({ d: "M10.8 3.2A8.8 8.8 0 0 0 10.8 20.8Z", fill: R }),
    h.path.attrs({ d: "M13.2 3.2A8.8 8.8 0 0 1 13.2 20.8Z", fill: Y }),
    h.path.attrs({ d: "M12 1V23", stroke: K, "stroke-width": "1" }),
  ],
  // Spectacles, an act level and a Patronage.
  hermit: (h) => [
    h.circle.attrs({ cx: "9", cy: "12", r: "7.5", fill: Y }),
    h.circle.attrs({ cx: "15", cy: "12", r: "7.5", fill: R }).style({ mixBlendMode: "multiply" }),
  ],
  oracle: (h) => [
    h.path.attrs({ d: "M2 16A10 10 0 0 1 22 16Z", fill: V }),
    h.circle.attrs({ cx: "8.5", cy: "12", r: "2", fill: P }),
    h.circle.attrs({ cx: "15.5", cy: "12", r: "2", fill: P }),
    h.path.attrs({ d: "M2 19H22", stroke: K, "stroke-width": "1.6" }),
  ],
  wheel: (h) => [
    h.circle.attrs({ cx: "12", cy: "12", r: "9.5", fill: "none", stroke: K, "stroke-width": "1.8" }),
    h.path.attrs({ d: "M12 2.5V21.5M2.5 12H21.5M5.3 5.3 18.7 18.7M18.7 5.3 5.3 18.7", stroke: R, "stroke-width": "1.3" }),
    h.circle.attrs({ cx: "12", cy: "12", r: "3", fill: Y }),
  ],
  star: (h) => [h.path.attrs({ d: starPath(12, 12.8, 10.5), fill: Y }), h.circle.attrs({ cx: "12", cy: "12.8", r: "2.2", fill: K })],
  lovers: (h) => [
    h.circle.attrs({ cx: "8.5", cy: "12", r: "6.5", fill: R }),
    h.circle.attrs({ cx: "15.5", cy: "12", r: "6.5", fill: "none", stroke: B, "stroke-width": "2" }),
  ],
  twins: (h) => [
    h.rect.attrs({ x: "2", y: "6", width: "11", height: "11", rx: "1.5", fill: K }),
    h.rect.attrs({ x: "11", y: "7", width: "11", height: "11", rx: "1.5", fill: Y, stroke: K, "stroke-width": "1.4" }),
    h.circle.attrs({ cx: "5.5", cy: "9.5", r: "1.2", fill: P }),
    h.circle.attrs({ cx: "9.5", cy: "13.5", r: "1.2", fill: P }),
    h.circle.attrs({ cx: "14.5", cy: "10.5", r: "1.2", fill: K }),
    h.circle.attrs({ cx: "18.5", cy: "14.5", r: "1.2", fill: K }),
  ],
  magician: (h) => [
    h.path.attrs({ d: "M3 20H21", stroke: K, "stroke-width": "1.8" }),
    h.path.attrs({ d: "M7 20V9H17V20Z", fill: K }),
    h.rect.attrs({ x: "4.5", y: "7.5", width: "15", height: "2.4", fill: K }),
    h.circle.attrs({ cx: "18", cy: "4.5", r: "2.2", fill: Y }),
  ],
  level: (h) => [
    h.rect.attrs({ x: "2", y: "9", width: "5.5", height: "13", fill: R }),
    h.rect.attrs({ x: "9.25", y: "14", width: "5.5", height: "8", fill: Y }),
    h.rect.attrs({ x: "16.5", y: "11", width: "5.5", height: "11", fill: B }),
  ],
  patronage: (h) => [
    h.path.attrs({ d: "M12 1.5 22 7.5V9H2V7.5Z", fill: K }),
    h.path.attrs({ d: "M4.5 10.5H7.5V18H4.5ZM10.5 10.5H13.5V18H10.5ZM16.5 10.5H19.5V18H16.5Z", fill: R }),
    h.rect.attrs({ x: "2", y: "19", width: "20", height: "3", fill: K }),
  ],
};

// Whether a name from the shop's open-ended ware ids has a picture.
export const isIconName = (name: string): name is IconName => name in ICONS;

// The picture named, on its grid.
export const iconView = (h: H, name: IconName, size = 24, label: string = name): Node => svg(h, size, "0 0 24 24", label, ICONS[name](h), "glyph");

// ------------------------------------------------------------------ Charm roundels

// A few Charms have a core drawn for them; the others get a motif and colours taken from their id, so each keeps one face.
const CHARM_CORE: Readonly<Record<string, (h: H) => ReadonlyArray<Node>>> = {
  twinFlame: (h) => [
    h.circle.attrs({ cx: "12", cy: "12", r: "10.5", fill: P }),
    h.circle.attrs({ cx: "8", cy: "12", r: "3.6", fill: R }),
    h.circle.attrs({ cx: "16", cy: "12", r: "3.6", fill: R }),
  ],
  mirror: (h) => [
    h.circle.attrs({ cx: "12", cy: "12", r: "10.5", fill: K }),
    h.path.attrs({ d: "M12 1.5A10.5 10.5 0 0 1 12 22.5Z", fill: Y }),
    h.circle.attrs({ cx: "7.5", cy: "12", r: "2.4", fill: Y }),
  ],
  triad: (h) => [h.circle.attrs({ cx: "12", cy: "12", r: "10.5", fill: Y }), h.path.attrs({ d: "M12 5 18.6 16.6H5.4Z", fill: K })],
  hotStreak: (h) => [
    h.circle.attrs({ cx: "12", cy: "12", r: "10.5", fill: P }),
    h.path.attrs({ d: "M4.5 16A7.5 7.5 0 0 1 19.5 16M8 16A4 4 0 0 1 16 16", stroke: R, "stroke-width": "2.2", fill: "none" }),
    h.circle.attrs({ cx: "12", cy: "16", r: "1.8", fill: K }),
  ],
  lastCall: (h) => [
    h.circle.attrs({ cx: "12", cy: "12", r: "10.5", fill: B }),
    h.circle.attrs({ cx: "12", cy: "14.5", r: "4.8", fill: Y }),
    h.path.attrs({ d: "M1.5 14.5H22.5", stroke: K, "stroke-width": "1.4" }),
  ],
  snakeEyes: (h) => [
    h.circle.attrs({ cx: "12", cy: "12", r: "10.5", fill: P }),
    h.circle.attrs({ cx: "8.3", cy: "11", r: "2.4", fill: K }),
    h.circle.attrs({ cx: "15.7", cy: "11", r: "2.4", fill: K }),
    h.path.attrs({ d: "M6 16.5Q12 19 18 16.5", stroke: R, "stroke-width": "1.8", fill: "none" }),
  ],
  quintessence: (h) => [
    h.circle.attrs({ cx: "12", cy: "12", r: "10.5", fill: V }),
    h.circle.attrs({ cx: "8.6", cy: "8.6", r: "2", fill: P }),
    h.circle.attrs({ cx: "15.4", cy: "8.6", r: "2", fill: P }),
    h.circle.attrs({ cx: "8.6", cy: "15.4", r: "2", fill: P }),
    h.circle.attrs({ cx: "15.4", cy: "15.4", r: "2", fill: P }),
  ],
};

const MOTIFS: ReadonlyArray<(h: H, front: string, accent: string) => ReadonlyArray<Node>> = [
  (h, f, a) => [h.circle.attrs({ cx: "8", cy: "12", r: "3.4", fill: f }), h.circle.attrs({ cx: "16", cy: "12", r: "3.4", fill: a })],
  (h, f) => [h.path.attrs({ d: "M12 5 18.6 16.6H5.4Z", fill: f })],
  (h, f, a) => [h.path.attrs({ d: "M12 3A9 9 0 0 1 12 21Z", fill: f }), h.circle.attrs({ cx: "8", cy: "12", r: "2.2", fill: a })],
  (h, f, a) => [
    h.path.attrs({ d: "M5 16A7 7 0 0 1 19 16", stroke: f, "stroke-width": "2.2", fill: "none" }),
    h.circle.attrs({ cx: "12", cy: "16", r: "2", fill: a }),
  ],
  (h, f) => [
    h.circle.attrs({ cx: "8.6", cy: "8.6", r: "2", fill: f }),
    h.circle.attrs({ cx: "15.4", cy: "8.6", r: "2", fill: f }),
    h.circle.attrs({ cx: "8.6", cy: "15.4", r: "2", fill: f }),
    h.circle.attrs({ cx: "15.4", cy: "15.4", r: "2", fill: f }),
  ],
  (h, f, a) => [h.rect.attrs({ x: "4", y: "10", width: "16", height: "4", fill: f }), h.circle.attrs({ cx: "12", cy: "12", r: "2.6", fill: a })],
  (h, f) => [h.path.attrs({ d: "M14.5 5A7 7 0 1 0 14.5 19A8 8 0 0 1 14.5 5Z", fill: f })],
  (h, f, a) => [
    h.circle.attrs({ cx: "12", cy: "12", r: "6", fill: "none", stroke: f, "stroke-width": "2.4" }),
    h.circle.attrs({ cx: "12", cy: "12", r: "2", fill: a }),
  ],
  (h, f, a) => [h.path.attrs({ d: "M5 5 19 19", stroke: f, "stroke-width": "2.2" }), h.circle.attrs({ cx: "15", cy: "8", r: "3", fill: a })],
  (h, f, a) => [h.rect.attrs({ x: "7", y: "7", width: "10", height: "10", fill: f }), h.circle.attrs({ cx: "12", cy: "12", r: "2.4", fill: a })],
  (h, f, a) => [h.path.attrs({ d: "M12 4 19 12 12 20 5 12Z", fill: f }), h.path.attrs({ d: "M12 9 15 12 12 15 9 12Z", fill: a })],
  (h, f, a) => [
    h.circle.attrs({ cx: "12", cy: "7", r: "2.6", fill: f }),
    h.circle.attrs({ cx: "7", cy: "16", r: "2.6", fill: a }),
    h.circle.attrs({ cx: "17", cy: "16", r: "2.6", fill: f }),
  ],
  (h, f, a) => [h.path.attrs({ d: "M4 16H20M4 12H14M4 8H9", stroke: f, "stroke-width": "2.2" }), h.circle.attrs({ cx: "17", cy: "8", r: "2.4", fill: a })],
  (h, f, a) => [h.path.attrs({ d: "M12 4V20M4 12H20", stroke: f, "stroke-width": "2.4" }), h.circle.attrs({ cx: "12", cy: "12", r: "3", fill: a })],
];
const BACKGROUNDS = [P, Y, R, B, K, V, G];

const hashOf = (text: string): number => {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
};

const charmCore = (h: H, id: string): ReadonlyArray<Node> => {
  const known = CHARM_CORE[id];
  if (known !== undefined) return known(h);
  const hash = hashOf(id);
  const background = BACKGROUNDS[hash % BACKGROUNDS.length] ?? P;
  const dark = background !== P && background !== Y;
  const front = dark ? (background === R ? K : P) : background === Y ? K : ([R, B, K][(hash >>> 5) % 3] ?? K);
  const accent = dark ? (background === K ? R : Y) : background === Y ? R : Y;
  const motif = MOTIFS[(hash >>> 8) % MOTIFS.length] ?? MOTIFS[0]!;
  return [h.circle.attrs({ cx: "12", cy: "12", r: "10.5", fill: background }), ...motif(h, front, accent)];
};

// A Charm's rarity is told by its rings: one for Common, two for Uncommon, and a yellow band for Rare.
const rings = (h: H, rarity: CharmRarity): ReadonlyArray<Node> =>
  rarity === "common"
    ? [h.circle.attrs({ cx: "12", cy: "12", r: "8.9", fill: "none", stroke: K, "stroke-width": "1.1" })]
    : rarity === "uncommon"
      ? [
          h.circle.attrs({ cx: "12", cy: "12", r: "8.9", fill: "none", stroke: K, "stroke-width": "1.1" }),
          h.circle.attrs({ cx: "12", cy: "12", r: "11", fill: "none", stroke: K, "stroke-width": ".9" }),
        ]
      : [
          h.circle.attrs({ cx: "12", cy: "12", r: "10.3", fill: "none", stroke: Y, "stroke-width": "2.6" }),
          h.circle.attrs({ cx: "12", cy: "12", r: "8.9", fill: "none", stroke: K, "stroke-width": "1.1" }),
          h.circle.attrs({ cx: "12", cy: "12", r: "11.7", fill: "none", stroke: K, "stroke-width": ".7" }),
        ];

// A Charm's roundel: a core motif on a coloured disc, ringed by its rarity.
export const charmRoundel = (h: H, id: string, rarity: CharmRarity, size = 48, label = id): Node =>
  svg(
    h,
    size,
    "0 0 24 24",
    label,
    [h.g.attrs({ transform: "translate(12 12) scale(.78) translate(-12 -12)" }).children(...charmCore(h, id)), ...rings(h, rarity)],
    "glyph roundel",
  );
