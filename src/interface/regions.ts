// The regions of the encounter screen at 1280 × 720, each a pure function of the Model.
// The run line and the performance line above the stage, the Charms column beside it, Tricks, Sleeves and wards on its right, the score, programme and Commit below.
// Everything shown is read from the engine's state or from the events the screen has replayed; no rule is recomputed here.

import { Array, Option, pipe } from 'effect'
import type { Html, HtmlBuilder } from 'foldkit/html'

import {
  CYCLE_LENGTH,
  ROUNDS,
  answersRequest,
  charmSlotsOf,
  charmById,
  currentRequest,
  diceBoxes,
  masteryStars,
  previewFit,
  previewLineUp,
  trickCatalogue,
  trickCost,
  RULES,
  type Request,
  type SleeveItem,
  type TrickStack,
} from '../engine'
import {
  COLOURS,
  bouquetGlyph,
  crossMark,
  gearGlyph,
  parasolGlyph,
  requestGlyph,
  ringMark,
  roundMarker,
  starGlyph,
  trickFlag,
} from './glyphs'
import { charmRoundel } from './icons'
import { Message } from './message'
import type { Model, ScoredActRow } from './model'
import { isIdle, seenState, shownDice } from './playback'
import { ACT_COLOURS } from './stage-shapes'
import { ALTERATION_TEXT, KIND_NAMES, TRAIT_TEXT, REQUEST_NAMES, actName, bonusText, masteryText, needText, penaltyText } from './text'
import { tipBody, withTip } from './tooltip'

type H = HtmlBuilder<Message>

const JURY_ROUNDS: ReadonlyArray<number> = Array.makeBy(ROUNDS / CYCLE_LENGTH, cycle => (cycle + 1) * CYCLE_LENGTH)

export const isPerforming = (model: Model): boolean => model.state.phase.kind === 'encounter'

// Whether the screen is inside an encounter, on a turn under way or replaying one.
export const hasEncounter = (model: Model): boolean => model.state.encounter.turns > 0 && model.state.phase.kind !== 'roundChoice'

export const showsPreview = (model: Model): boolean => isPerforming(model) && isIdle(model)

// The line-up the dice would score now, in the same rows the cascade fills once the turn is committed.
const previewRows = (model: Model): ReadonlyArray<ScoredActRow> =>
  Array.map(Option.match(Option.fromNullishOr(seenState(model)), { onNone: () => [], onSome: seen => previewLineUp(seen).acts }), ({ act, dice, applause, encore }) => ({
    act,
    values: Array.map(dice, die => die.value),
    applause,
    encore,
  }))

const dice = (boxes: ReadonlyArray<string>, h: H): ReadonlyArray<Html> =>
  Array.map(boxes, token =>
    token === '|'
      ? h.span([h.Class('box-gap')])
      : h.span([h.Class(`box${token.includes('+') ? ' box-more' : ''}${token.includes('↑') ? ' box-high' : ''}`)], [token.slice(1, -1)]),
  ).map((box, index) => h.keyed('span')(`${index}`, [], [box]))

// A request as dice boxes: a box per die, [+] dashed for "or more", [↑] black for a High die.
export const boxesView = (request: Pick<Request, 'need'>, h: H): Html =>
  h.span([h.Class('boxes'), h.AriaLabel(`Dice boxes ${diceBoxes(request)}`)], dice(diceBoxes(request).match(/\[[^\]]*\]|\|/g) ?? [], h))

// ------------------------------------------------------------------ the run line

const logButton = (model: Model, h: H): Html =>
  withTip(
    h,
    { title: 'The run log', lines: ['Every event of the run in words, written from what the engine told.'] },
    h.button([h.Class('log-button'), h.AriaPressed(model.logOpen ? 'true' : 'false'), h.OnClick(Message.ToggledLog())], ['Log']),
    '',
    'below',
  )

const roundKind = (round: number, current: number): 'past' | 'current' | 'regular' | 'jury' | 'academy' =>
  round < current ? 'past' : round === current ? 'current' : round === ROUNDS ? 'academy' : Array.contains(JURY_ROUNDS, round) ? 'jury' : 'regular'

export const runLineView = (model: Model, h: H): Html => {
  const { round, cycle, encounter } = model.state
  const inEncounter = hasEncounter(model)
  const rule = RULES[cycle.rule]
  const name = inEncounter ? (KIND_NAMES[encounter.kind] ?? encounter.kind) : 'choose a performance'
  return h.header(
    [h.Class('run-strip')],
    [
      withTip(
        h,
        { title: `Round ${round} of ${ROUNDS}`, lines: ['Five regular rounds then a Jury, three times; the last Jury is the Academy.', `The Jury of round ${cycle.juryRound} sits under ${rule.name}: ${rule.description}`] },
        h.div(
          [h.Class('run-line')],
          Array.makeBy(ROUNDS, index => h.keyed('span')(`${index}`, [h.Class('run-marker')], [roundMarker(h, roundKind(index + 1, round))])),
        ),
        'run-line-tip',
      ),
      h.div(
        [h.Class('run-text')],
        [
          h.p([], [`Round `, h.strong([], [`${round}`]), ` of ${ROUNDS}, ${name}`]),
          h.p([h.Class('run-sub')], [`${cycle.jury === 'academy' ? 'The Academy' : `Jury of round ${cycle.juryRound}`}: ${rule.name}, ${rule.description.charAt(0).toLowerCase()}${rule.description.slice(1)}`]),
        ],
      ),
      h.div(
        [h.Class('run-tools')],
        [
          withTip(
            h,
            { title: 'Bouquets', lines: [`You hold ${model.state.bouquets} bouquets.`] },
            h.p([h.Class('bouquets')], [bouquetGlyph(h, 26), h.span([h.Class('bouquets-count')], [`${model.state.bouquets}`])]),
            '',
            'below',
          ),
          logButton(model, h),
          withTip(
            h,
            { title: 'Settings', lines: ['Sorting, dice shapes, sound and reduced motion.'] },
            h.button([h.Class('gear'), h.AriaLabel('Settings'), h.AriaPressed(model.settingsOpen ? 'true' : 'false'), h.OnClick(Message.ClickedSettings())], [gearGlyph(h)]),
            '',
            'below',
          ),
        ],
      ),
    ],
  )
}

// ------------------------------------------------------------------ the performance line

// How each played request is marked.
// A ring around the dot when a request was fulfilled, and a badge at its top right: a star for Mastery, a Parasol for a ward, a cross for a failure.
const marksOf = (request: Request, h: H): { readonly ring: ReadonlyArray<Html>; readonly badge: ReadonlyArray<Html> } => {
  if (request.result === 'fulfilled') return { ring: [ringMark(h, 58, COLOURS.green)], badge: request.via === 'mastery' ? [starGlyph(h, 16)] : [] }
  if (request.result === 'warded') return { ring: [], badge: [parasolGlyph(h, 18)] }
  if (request.result === 'failed') return { ring: [], badge: [crossMark(h, 18)] }
  return { ring: [], badge: [] }
}

export const requestTip = (request: Request, turn: number) => ({
  title: `${REQUEST_NAMES[request.type]}, turn ${turn}`,
  lines: [
    `The crowd asks you to ${needText(request)}.`,
    `Fulfilled: ${bonusText(request.bonus)}. Failed: ${penaltyText(request)}.`,
    `Printed Mastery: ${masteryText(request) || 'none'}.`,
    ...(request.result === undefined ? [] : [`${request.result === 'fulfilled' ? (request.via === 'mastery' ? 'Answered by Mastery' : request.via === 'claque' ? 'Answered by a Claque' : 'Fulfilled') : request.result === 'warded' ? 'Warded by a Parasol' : 'Failed'}.`]),
  ],
})

export const stars = (request: Request, h: H): Html =>
  h.span(
    [h.Class('request-stars')],
    Array.map(request.mastery, (need, index) =>
      h.keyed('span')(
        `${index}`,
        [h.Class('request-mastery')],
        [h.span([h.Class('request-mastery-act')], [actName(need.act).replace(' of a kind', 's').replace('Straight of ', 'S')]), ...Array.makeBy(need.stars, star => h.keyed('span')(`${star}`, [], [starGlyph(h, 10)]))],
      ),
    ),
  )

// The six requests along a line, the current one open with its boxes, bonus, penalty and printed Mastery.
export const performanceLineView = (model: Model, h: H): Html => {
  const { encounter } = model.state
  const shownTurn = model.shown.turn
  const idle = isIdle(model)
  const seen = seenState(model)
  const met = idle && isPerforming(model) && seen !== undefined ? answersRequest(seen) : undefined
  return h.section(
    [h.Class('performance'), h.AriaLabel('The crowd’s six requests')],
    [
      h.div([h.Class('performance-line')]),
      ...Array.map(Array.take(encounter.requests, 6), (request, index) => {
        const turn = index + 1
        const current = turn === shownTurn && isPerforming(model)
        const played = turn < shownTurn || (turn === shownTurn && !isPerforming(model) && encounter.requests[index]?.result !== undefined && idle)
        const marks = played ? marksOf(request, h) : { ring: [], badge: [] }
        return h.keyed('div')(
          `${index}`,
          [h.Class(`request${current ? ' request-current' : ''}`)],
          [
            withTip(
              h,
              requestTip(request, turn),
              h.div(
                [h.Class('request-body')],
                [
                  h.div(
                    [h.Class('request-dot')],
                    [
                      requestGlyph(h, request.type, current ? 30 : 24),
                      ...(current
                        ? [
                            h.span(
                              [h.Class('request-ring')],
                              [ringMark(h, 58, met === undefined ? COLOURS.grey : met ? COLOURS.green : COLOURS.red, met === undefined)],
                            ),
                          ]
                        : marks.ring.length > 0
                          ? [h.span([h.Class('request-ring')], marks.ring)]
                          : []),
                      ...(marks.badge.length > 0 ? [h.span([h.Class('request-mark')], marks.badge)] : []),
                    ],
                  ),
                  boxesView(request, h),
                  ...(current
                    ? [
                        h.p([h.Class('request-bonus')], [h.span([h.Class('plus')], ['+']), bonusText(request.bonus)]),
                        h.p([h.Class('request-penalty')], [penaltyText(request)]),
                      ]
                    : []),
                  stars(request, h),
                ],
              ),
              'request-tip',
              'below',
            ),
          ],
        )
      }),
    ],
  )
}

// ------------------------------------------------------------------ the tooltip of a hovered die

// The die under the pointer explains itself: its size and power, the face it shows, its traits and its faces.
export const dieTipView = (model: Model, h: H): Html =>
  pipe(
    model.hovered,
    Option.filter(() => isIdle(model)),
    Option.flatMap(id =>
      pipe(
        Array.findFirst(model.state.pool, die => die.id === id),
        Option.flatMap(die => Option.map(Array.findFirst(shownDice(model), spot => spot.id === id), spot => ({ die, spot }))),
      ),
    ),
    Option.match({
      onNone: () => h.empty,
      onSome: ({ die, spot }) => {
        const size = Array.filter(die.faces, face => face.active).length
        const face = die.faces[die.showing]
        const traits = [...(face?.traits ?? []), ...die.traits]
        const muted = face !== undefined && (model.state.encounter.mutedValues?.includes(face.value) ?? false)
        const hidden = Array.contains(model.state.encounter.hidden, die.id)
        return h.div(
          [h.Class('die-tip'), h.Style({ left: `${spot.x + 46}px`, top: `${spot.y - 30}px` })],
          [
            tipBody(
              h,
              {
                title: `Die ${die.id}: a D${size} showing ${hidden ? '?' : (face?.borrowed ?? face?.value ?? '?')}`,
                lines: [
                  `Power ${Math.max(0, (size - 4) / 2)}: each time it scores, its value times its power is added to its act's Applause.`,
                  `Faces: ${Array.map(Array.filter(die.faces, f => f.active), f => f.value).join(' ')}.`,
                  ...(muted ? ['Muted: it adds nothing and triggers nothing.'] : []),
                  ...Array.map(traits, trait => `${TRAIT_TEXT[trait]?.name ?? trait}: ${TRAIT_TEXT[trait]?.description ?? ''}`),
                  ...(size === 4 ? ['A D4 that decays is destroyed.'] : []),
                ],
                keywords: ['Applause', ...(muted ? ['Muted'] : [])],
              },
              'tip-body tip-open',
            ),
          ],
        )
      },
    }),
  )

// ------------------------------------------------------------------ the Charms column

export const charmsView = (model: Model, h: H): Html => {
  const { charms } = model.state
  const slots = charmSlotsOf(model.state)
  return h.section(
    [h.Class('charms'), h.AriaLabel('Charms')],
    Array.makeBy(slots, slot => {
      const stack = charms[slot]
      return stack === undefined
        ? h.keyed('div')(`${slot}`, [h.Class('charm-slot charm-empty')], [h.span([h.Class('charm-disc')], []) ])
        : (() => {
            const charm = charmById(stack.id)
            return h.keyed('div')(
              `${slot}`,
              [h.Class('charm-slot')],
              [
                withTip(
                  h,
                  {
                    title: `${charm.name}${stack.copies > 1 ? ` ×${stack.copies}` : ''}`,
                    lines: [charm.description, `${charm.rarity}, base price ${charm.price}.`, ...(stack.copies > 1 ? [`${stack.copies} copies stack in this slot.`] : [])],
                  },
                  h.span(
                    [h.Class('charm-art')],
                    [charmRoundel(h, charm.id, charm.rarity, 48, charm.name), ...(stack.copies > 1 ? [h.span([h.Class('charm-copies')], [`×${stack.copies}`])] : [])],
                  ),
                  '',
                  'right',
                ),
              ],
            )
          })()
    }),
  )
}

// ------------------------------------------------------------------ rerolls, wards, Tricks and Sleeves

const dots = (filled: number, total: number, h: H, colour: string): Html =>
  h.span(
    [h.Class('pips'), h.AriaHidden(true)],
    Array.makeBy(total, index => h.keyed('span')(`${index}`, [h.Class(index < filled ? 'pip pip-on' : 'pip'), h.Style({ background: index < filled ? colour : 'transparent', borderColor: colour })])),
  )

const trickView = (stack: TrickStack | null, slot: number, model: Model, h: H): Html => {
  if (stack === null) {
    return h.keyed('div')(`${slot}`, [h.Class('trick trick-empty')], [h.span([], ['Empty Trick slot'])])
  }
  const trick = trickCatalogue[stack.id]
  const cost = trickCost(stack)
  const canUse = isIdle(model) && isPerforming(model)
  return h.keyed('div')(
    `${slot}`,
    [h.Class('trick')],
    [
      withTip(
        h,
        {
          title: `${trick.name}${stack.copies > 1 ? ` ×${stack.copies}` : ''}`,
          lines: [trick.description, `Each further copy adds ${trick.perCopy} per use.`, `Strain ${stack.strain}: this use costs ${cost === 0 ? 'nothing' : `${cost} bouquets`}, then Strain rises by one.`],
          keywords: ['Strain', 'Trick'],
        },
        h.div(
          [h.Class('trick-button')],
          [
            trickFlag(h, stack.id, 34),
            h.span(
              [h.Class('trick-text')],
              [
                h.span([h.Class('trick-name')], [trick.name, stack.copies > 1 ? ` ×${stack.copies}` : '']),
                h.span([h.Class('trick-strain')], ['Strain ', dots(stack.strain, 3, h, COLOURS.ink), ` · ${cost === 0 ? 'free' : `${cost} bouquets`}`]),
              ],
            ),
            h.span(
              [h.Class('trick-uses')],
              stack.id === 'nudge' || stack.id === 'whistle'
                ? // One more step for each copy in the stack: a Nudge of three copies can move a die one, two or three faces for a single step of Strain.
                  [
                    ...Array.makeBy(stack.copies, step =>
                      h.keyed('button')(`down-${step}`, [h.Class('trick-use'), h.Disabled(!canUse), h.AriaLabel(`${trick.name} down ${step + 1}`), h.OnClick(Message.ClickedUseTrick({ slot, direction: 'down', steps: step + 1 }))], [stack.copies === 1 ? '▼' : `▼${step + 1}`]),
                    ),
                    ...Array.makeBy(stack.copies, step =>
                      h.keyed('button')(`up-${step}`, [h.Class('trick-use'), h.Disabled(!canUse), h.AriaLabel(`${trick.name} up ${step + 1}`), h.OnClick(Message.ClickedUseTrick({ slot, direction: 'up', steps: step + 1 }))], [stack.copies === 1 ? '▲' : `▲${step + 1}`]),
                    ),
                  ]
                : [h.button([h.Class('trick-use'), h.Disabled(!canUse), h.OnClick(Message.ClickedUseTrick({ slot, direction: 'up' }))], ['Use'])],
            ),
          ],
        ),
        '',
        'left',
      ),
    ],
  )
}

const sleeveView = (held: SleeveItem | null, sleeve: number, model: Model, h: H): Html => {
  const side = sleeve === 0 ? 'Left' : sleeve === 1 ? 'Right' : `Sleeve ${sleeve + 1}`
  if (held === null) {
    return h.keyed('div')(`${sleeve}`, [h.Class('sleeve sleeve-empty')], [h.span([], [`${side} Sleeve, empty`])])
  }
  const canUse = isIdle(model) && isPerforming(model)
  const text = held === 'claque' ? { name: 'Claque', description: 'Makes the turn’s request count as fulfilled, whatever the roll. Unusable when Mastery already covers it.' } : ALTERATION_TEXT[held]
  const chosen = model.selected.length
  return h.keyed('div')(
    `${sleeve}`,
    [h.Class('sleeve')],
    [
      withTip(
        h,
        { title: text.name, lines: [text.description, held === 'claque' ? 'Used before committing.' : `Used before committing, on the dice you choose (${chosen} chosen).`] },
        h.button(
          [
            h.Class('sleeve-button'),
            h.Disabled(!canUse),
            h.OnClick(held === 'claque' ? Message.ClickedUseClaque({ sleeve }) : Message.ClickedUseAlteration({ sleeve })),
          ],
          [h.span([h.Class('sleeve-name')], [text.name]), h.span([h.Class('sleeve-side')], [`${side} Sleeve`])],
        ),
        '',
        'left',
      ),
    ],
  )
}

export const sideView = (model: Model, h: H): Html => {
  const { state, shown } = model
  const total = Math.max(shown.rerolls, state.tuning.rerolls, shown.rerollsLeft)
  const chosen = model.selected.length
  const canAct = isIdle(model) && isPerforming(model)
  return h.aside(
    [h.Class('side')],
    [
      withTip(
        h,
        { title: 'Rerolls', lines: ['Rerolls are shared across the encounter’s turns. Choose dice, then reroll them.'] },
        h.div([h.Class('rerolls')], [dots(shown.rerollsLeft, total, h, COLOURS.red), h.p([h.Class('side-count')], [`${shown.rerollsLeft} of ${total} left`])]),
        '',
        'left',
      ),
      h.button(
        [h.Class('reroll-disc'), h.Disabled(!canAct || chosen === 0), h.OnClick(Message.ClickedReroll()), h.AriaLabel(chosen === 0 ? 'Reroll' : `Reroll ${chosen} dice`)],
        [h.span([], ['Reroll']), h.span([h.Class('reroll-count')], [chosen === 0 ? '' : `${chosen}`])],
      ),
      withTip(
        h,
        { title: 'Wards', lines: [`You hold ${state.parasols} ${state.parasols === 1 ? 'Parasol' : 'Parasols'}. Each wards one failed Heckle or Snub.`] },
        h.p([h.Class('wards')], [parasolGlyph(h, 26), h.span([h.Class('wards-count')], [`${state.parasols}`])]),
        '',
        'left',
      ),
      h.div([h.Class('tricks')], Array.map(state.tricks, (stack, slot) => trickView(stack, slot, model, h))),
      h.div([h.Class('sleeves')], Array.map(state.sleeves, (held, sleeve) => sleeveView(held, sleeve, model, h))),
    ],
  )
}

// ------------------------------------------------------------------ score, programme and Commit

export const scoreView = (model: Model, h: H): Html => {
  const shownScore = Math.round(model.scoreCounter)
  const fill = model.shown.goal === 0 ? 0 : Math.min(1, model.scoreCounter / model.shown.goal)
  return h.section(
    [h.Class('score')],
    [
      h.p([h.Class('score-number')], [`${shownScore.toLocaleString('en-US')}`]),
      h.p([h.Class('score-label')], ['score']),
      h.div(
        [
          h.Class('goal-bar'),
          h.Role('progressbar'),
          h.AriaLabel('Progress toward the goal'),
          h.AriaValuemin(0),
          h.AriaValuemax(model.shown.goal),
          h.AriaValuenow(shownScore),
        ],
        [h.div([h.Class('goal-line')]), h.div([h.Class('goal-fill'), h.Style({ width: `${fill * 100}%` })]), h.span([h.Class('goal-knob'), h.Style({ left: `${fill * 100}%` })])],
      ),
      h.p(
        [h.Class('goal-text')],
        [
          h.span([], ['Goal ', h.strong([h.Class('goal-number')], [`${model.shown.goal.toLocaleString('en-US')}`])]),
          h.span([h.Class('goal-turn')], [`Turn `, h.strong([], [`${model.shown.turn}`]), ` of ${model.shown.turns} · Bounty `, bouquetGlyph(h, 15), h.strong([], [`${model.state.encounter.bounty}`])]),
        ],
      ),
    ],
  )
}

const actRowView = (row: ScoredActRow, index: number, model: Model, h: H): Html =>
  h.keyed('li')(
    `${index}`,
    [h.Class('act-row'), h.Style({ borderLeftColor: ACT_COLOURS[index % ACT_COLOURS.length] ?? '#000' })],
    [
      withTip(
        h,
        {
          title: actName(row.act),
          lines: [`Applause ${row.applause} × Encore ${row.encore}.`, `Mastery ${masteryStars(model.state, row.act as Parameters<typeof masteryStars>[1])} of 3 stars.`],
        },
        h.span(
          [h.Class('act-line')],
          [
            h.span([h.Class('act-name')], [actName(row.act)]),
            h.span([h.Class('act-dice')], [row.values.join(' ')]),
            h.span([h.Class('act-numbers')], [h.span([h.Class('applause')], [`${row.applause}`]), ' × ', h.span([h.Class('encore')], [`${row.encore}`])]),
            h.span(
              [h.Class('act-stars')],
              Array.makeBy(3, star => h.keyed('span')(`${star}`, [], [starGlyph(h, 10, star < masteryStars(model.state, row.act as Parameters<typeof masteryStars>[1]))])),
            ),
          ],
        ),
        '',
        'above',
      ),
    ],
  )

export const programmeView = (model: Model, h: H): Html => {
  const preview = showsPreview(model)
  const rows = preview ? previewRows(model) : model.cascade.acts
  const seen = seenState(model)
  const lineUp = preview && seen !== undefined ? previewLineUp(seen) : undefined
  const ensemble = lineUp === undefined ? Option.getOrUndefined(model.cascade.ensemble) : lineUp.ensemble
  const eclat = lineUp === undefined ? Option.getOrUndefined(model.cascade.eclat) : lineUp.eclat
  const total = lineUp === undefined ? Option.getOrUndefined(model.cascade.turnScore) : lineUp.score
  const fit = isPerforming(model) && isIdle(model) ? Option.fromNullishOr(seen === undefined ? undefined : previewFit(seen)) : Option.none()
  const request = currentRequest(model.state.encounter)
  return h.section(
    [h.Class('programme'), h.AriaLabel('The programme')],
    [
      h.div(
        [h.Class('programme-sums')],
        [
          withTip(h, { title: 'Ensemble', lines: ['The number of acts in the line-up: the sum of the acts is multiplied by it.'] }, h.p([h.Class('sum sum-ensemble')], [h.span([h.Class('sum-sign')], ['×']), 'Ensemble ', h.strong([], [ensemble === undefined ? '–' : `${ensemble}`])]), '', 'above'),
          withTip(h, { title: 'Éclat', lines: ['The multiplier Charms and traits build over the turn, starting at ×1.'] }, h.p([h.Class('sum sum-eclat')], [h.span([h.Class('sum-sign')], ['×']), 'Éclat ', h.strong([], [eclat === undefined ? '–' : `${eclat}`])]), '', 'above'),
          h.p([h.Class('sum sum-total')], [h.span([h.Class('sum-sign')], ['=']), total === undefined ? '' : h.strong([], [`${total.toLocaleString('en-US')}`])]),
        ],
      ),
      Array.match(rows, {
        onEmpty: () => h.p([h.Class('muted programme-empty')], [preview ? 'No act in these dice.' : 'The dice are rolling.']),
        onNonEmpty: nonEmpty => h.ul([h.Class('acts')], Array.map(nonEmpty, (row, index) => actRowView(row, index, model, h))),
      }),
      ...Option.match(fit, {
        onNone: () => [],
        onSome: offer => [
          withTip(
            h,
            {
              title: offer.toRequest ? 'Fit the request' : 'Fit the highest score',
              lines: [offer.toRequest ? `Switches to the best line-up that answers the request, which scores ${offer.lineUp.score}.` : `Switches back to the line-up that scores most, ${offer.lineUp.score}.`],
              keywords: ['Fit'],
            },
            h.button(
              [h.Class('fit'), h.OnClick(Message.ClickedFit({ toRequest: offer.toRequest }))],
              [offer.toRequest ? `Fit the ${request === undefined ? 'request' : REQUEST_NAMES[request.type]}` : 'Fit the highest score'],
            ),
            'fit-tip',
            'above',
          ),
        ],
      }),
    ],
  )
}

export const commitView = (model: Model, h: H): Html => {
  const canAct = isIdle(model) && isPerforming(model)
  return withTip(
    h,
    { title: 'Commit', lines: ['Scores the line-up shown in the programme, resolves the turn’s request, and ends the turn.'], keywords: ['Act', 'Ensemble', 'Éclat'] },
    h.button([h.Class('commit'), h.Disabled(!canAct), h.OnClick(Message.ClickedCommit()), h.AriaLabel('Commit the line-up')], ['Commit']),
    'commit-tip',
    'left',
  )
}

// A line under the stage for what a refused action says; a hovered die explains itself in a tooltip.
export const hintView = (model: Model, h: H): Html =>
  h.p([h.Class('hint'), h.AriaLive('polite')], [Option.getOrElse(model.rejection, () => '')])

