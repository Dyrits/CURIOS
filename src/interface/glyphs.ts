// Geometric SVG glyphs in V11's Kandinsky look: circles, triangles, bars and crescents. No emoji.

import type { Html, HtmlBuilder } from 'foldkit/html'

import type { RequestType, TrickId } from '../engine'
import type { Message } from './message'

export const COLOURS = {
  paper: '#ece3cb',
  ink: '#000000',
  red: '#d52b1e',
  yellow: '#f2b705',
  blue: '#1c3f9c',
  violet: '#6b3d99',
  green: '#2e7a4e',
  grey: '#72695a',
} as const

export const REQUEST_COLOURS: Readonly<Record<RequestType, string>> = {
  wish: COLOURS.yellow,
  heckle: COLOURS.red,
  snub: COLOURS.ink,
  scandal: COLOURS.violet,
}

type H = HtmlBuilder<Message>

const svg = (h: H, size: number, viewBox: string, label: string, shapes: ReadonlyArray<Html>, className = 'glyph'): Html =>
  h.svg(
    [h.Class(className), h.ViewBox(viewBox), h.Width(`${size}`), h.Height(`${size}`), h.Role('img'), h.AriaLabel(label)],
    shapes,
  )

// A request's type: a Wish is a yellow circle, a Heckle a red triangle, a Snub a black bar, a Scandal a violet crescent.
export const requestGlyph = (h: H, type: RequestType, size = 26): Html => {
  switch (type) {
    case 'wish':
      return svg(h, size, '0 0 24 24', 'Wish', [h.circle([h.Cx('12'), h.Cy('12'), h.R('10'), h.Fill(COLOURS.yellow)])])
    case 'heckle':
      return svg(h, size, '0 0 24 24', 'Heckle', [h.polygon([h.Points('12,2 23,22 1,22'), h.Fill(COLOURS.red)])])
    case 'snub':
      return svg(h, size, '0 0 24 24', 'Snub', [h.rect([h.X('1'), h.Y('9'), h.Width('22'), h.Height('6'), h.Rx('1'), h.Fill(COLOURS.ink)])])
    case 'scandal':
      return svg(h, size, '0 0 24 24', 'Scandal', [
        h.path([h.D('M17 3A10 10 0 1 0 17 21A8 8 0 1 1 17 3Z'), h.Fill(COLOURS.violet)]),
      ])
  }
}

// Bouquets: three balloons on one string.
export const bouquetGlyph = (h: H, size = 22): Html =>
  svg(h, size, '0 0 24 24', 'Bouquets', [
    h.circle([h.Cx('7'), h.Cy('8'), h.R('5'), h.Fill(COLOURS.red)]),
    h.circle([h.Cx('17'), h.Cy('8'), h.R('5'), h.Fill(COLOURS.blue)]),
    h.circle([h.Cx('12'), h.Cy('5'), h.R('5'), h.Fill(COLOURS.yellow)]),
    h.path([h.D('M7 13L12 22M17 13L12 22M12 10L12 22'), h.Stroke(COLOURS.ink), h.StrokeWidth('1.4'), h.Fill('none')]),
  ])

// A Parasol: an open canopy on a shaft.
export const parasolGlyph = (h: H, size = 22, colour: string = COLOURS.blue): Html =>
  svg(h, size, '0 0 24 24', 'Parasol', [
    h.path([h.D('M2 12A10 10 0 0 1 22 12Z'), h.Fill(colour)]),
    h.path([h.D('M12 12L12 21A2 2 0 0 1 8 21'), h.Stroke(COLOURS.ink), h.StrokeWidth('1.6'), h.Fill('none')]),
  ])

// A Mastery star.
export const starGlyph = (h: H, size = 12, on = true): Html =>
  svg(
    h,
    size,
    '0 0 24 24',
    on ? 'Star' : 'Empty star',
    [
      h.polygon([
        h.Points('12,1 15,9 23,9 17,14 19,23 12,18 5,23 7,14 1,9 9,9'),
        h.Fill(on ? COLOURS.ink : 'none'),
        h.Stroke(COLOURS.ink),
        h.StrokeWidth('2'),
      ]),
    ],
    'glyph star',
  )

// The marks a played request wears: a ring when fulfilled, a star when Mastery answered it, a cross when it failed, a Parasol when warded.
export const ringMark = (h: H, size = 44, colour: string = COLOURS.green, dashed = false): Html =>
  svg(
    h,
    size,
    '0 0 44 44',
    dashed ? 'At stake' : 'Fulfilled',
    [
      h.circle([
        h.Cx('22'),
        h.Cy('22'),
        h.R('19'),
        h.Fill('none'),
        h.Stroke(colour),
        h.StrokeWidth('3'),
        ...(dashed ? [h.StrokeDasharray('5 4')] : []),
      ]),
    ],
    'glyph ring',
  )

export const crossMark = (h: H, size = 16): Html =>
  svg(h, size, '0 0 16 16', 'Failed', [
    h.path([h.D('M3 3L13 13M13 3L3 13'), h.Stroke(COLOURS.red), h.StrokeWidth('2.6'), h.Fill('none'), h.StrokeLinecap('round')]),
  ])

// A Trick's flag, in the Trick's colour.
export const TRICK_COLOURS: Readonly<Record<TrickId, string>> = {
  nudge: COLOURS.blue,
  echo: COLOURS.red,
  exchange: COLOURS.yellow,
  whistle: COLOURS.ink,
}

export const trickFlag = (h: H, trick: TrickId, size = 30): Html =>
  svg(h, size, '0 0 24 24', 'Trick', [h.polygon([h.Points('4,3 22,12 4,21'), h.Fill(TRICK_COLOURS[trick])])])

export const gearGlyph = (h: H, size = 26): Html =>
  svg(h, size, '0 0 24 24', 'Settings', [
    h.circle([h.Cx('12'), h.Cy('12'), h.R('4.5'), h.Fill('none'), h.Stroke(COLOURS.ink), h.StrokeWidth('2.4')]),
    h.path([
      h.D('M12 1.5V5M12 19V22.5M1.5 12H5M19 12H22.5M4.6 4.6L7 7M17 17L19.4 19.4M4.6 19.4L7 17M17 7L19.4 4.6'),
      h.Stroke(COLOURS.ink),
      h.StrokeWidth('2.4'),
      h.Fill('none'),
    ]),
  ])

// The run line's markers: a dot for a regular round, a double ring for a Jury, a filled target for the Academy.
export const roundMarker = (h: H, kind: 'past' | 'current' | 'regular' | 'jury' | 'academy'): Html =>
  svg(
    h,
    kind === 'academy' ? 24 : kind === 'jury' ? 20 : kind === 'current' ? 20 : 14,
    '0 0 24 24',
    kind,
    kind === 'current'
      ? [h.circle([h.Cx('12'), h.Cy('12'), h.R('10'), h.Fill(COLOURS.paper), h.Stroke(COLOURS.red), h.StrokeWidth('3')]), h.circle([h.Cx('12'), h.Cy('12'), h.R('5.5'), h.Fill(COLOURS.red)])]
      : kind === 'academy'
        ? [h.circle([h.Cx('12'), h.Cy('12'), h.R('10.5'), h.Fill(COLOURS.yellow), h.Stroke(COLOURS.ink), h.StrokeWidth('2.5')]), h.circle([h.Cx('12'), h.Cy('12'), h.R('5'), h.Fill(COLOURS.red), h.Stroke(COLOURS.ink), h.StrokeWidth('2')])]
        : kind === 'jury'
          ? [h.circle([h.Cx('12'), h.Cy('12'), h.R('10'), h.Fill(COLOURS.paper), h.Stroke(COLOURS.ink), h.StrokeWidth('2.6')]), h.circle([h.Cx('12'), h.Cy('12'), h.R('4'), h.Fill(COLOURS.ink)])]
          : [h.circle([h.Cx('12'), h.Cy('12'), h.R('8'), h.Fill(kind === 'past' ? COLOURS.ink : COLOURS.paper), h.Stroke(COLOURS.ink), h.StrokeWidth('3')])],
    'glyph marker',
  )
