// The encounter screen: HTML around a canvas stage, all read from the Model.

import { Array, Match, Option, Order, pipe } from 'effect'
import { Canvas } from 'foldkit'
import type { Document, Html, HtmlBuilder } from 'foldkit/html'

import { charmById, currentRequest, diceBoxes, favourCatalogue, previewLineUp, refreshCost, trickCatalogue, warePrice, type ActKind, type Offer, type FavourId, type PendingChoice } from '../engine'
import { Message } from './message'
import type { Model, ScoredActRow } from './model'
import { hasLanded, isIdle } from './playback'
import { ACT_COLOURS, stageShapes } from './stage-shapes'
import { STAGE_HEIGHT, STAGE_WIDTH } from './stage'

const ACT_NAMES: Readonly<Record<ActKind, string>> = {
  highDie: 'High die',
  pair: 'Pair',
  threeOfAKind: 'Three of a kind',
  fourOfAKind: 'Four of a kind',
  fiveOfAKind: 'Five of a kind',
  sixOfAKind: 'Six of a kind',
  sevenOfAKind: 'Seven of a kind',
  eightOfAKind: 'Eight of a kind',
  straightOf4: 'Straight of 4',
  straightOf5: 'Straight of 5',
  straightOf6: 'Straight of 6',
  straightOf7: 'Straight of 7',
  straightOf8: 'Straight of 8',
}

const actName = (act: string): string => ACT_NAMES[act as ActKind] ?? act

const isPerforming = (model: Model): boolean => model.state.phase.kind === 'encounter'

// The line-up the dice would score now, in the same rows the cascade fills once the turn is committed.
const previewRows = (model: Model): ReadonlyArray<ScoredActRow> =>
  Array.map(previewLineUp(model.state).acts, ({ act, dice, applause, encore }) => ({
    act,
    values: Array.map(dice, die => die.value),
    applause,
    encore,
  }))

const showsPreview = (model: Model): boolean => isPerforming(model) && isIdle(model)

const ringColours = (model: Model): ReadonlyMap<number, string> =>
  showsPreview(model)
    ? new Map(
        Array.flatMap(previewLineUp(model.state).acts, (act, index) =>
          Array.map(act.dice, (die): readonly [number, string] => [die.die, ACT_COLOURS[index % ACT_COLOURS.length] ?? '#000']),
        ),
      )
    : new Map()

const dots = (filled: number, total: number, h: HtmlBuilder<Message>): Html =>
  h.span(
    [h.Class('dots'), h.AriaHidden(true)],
    Array.makeBy(total, index => h.span([h.Class(index < filled ? 'dot dot-on' : 'dot')])),
  )

const headerView = (model: Model, h: HtmlBuilder<Message>): Html =>
  h.header(
    [h.Class('topline')],
    [
      h.h1([], ['Curios']),
      ...(model.shown.turns === 0
        ? []
        : [
        h.p(
          [h.Class('counter')],
          [h.span([h.Class('label')], ['Turn']), `${model.shown.turn} of ${model.shown.turns}`, dots(model.shown.turn, model.shown.turns, h)],
        ),
        h.p(
          [h.Class('counter')],
          [h.span([h.Class('label')], ['Rerolls']), `${model.shown.rerollsLeft}`, dots(model.shown.rerollsLeft, 6, h)],
        ),
        ]),
      h.p([h.Class('seed')], [`Seed ${model.state.seed}`]),
    ],
  )

const dieLabel = (size: number): string => `D${size}`

const buttonRow = (buttons: ReadonlyArray<Html>, h: HtmlBuilder<Message>): Html => h.div([h.Class('band-buttons')], buttons)

const skipButton = (favour: FavourId, h: HtmlBuilder<Message>): Html => {
  const { name, description } = favourCatalogue[favour]
  return h.button([h.Class('pill'), h.OnClick(Message.ClickedSkipRound())], [`Skip the round: ${name} (${description})`])
}

const offersBand = (offers: ReadonlyArray<Offer>, favour: FavourId | undefined, h: HtmlBuilder<Message>): Html =>
  h.div(
    [h.Class('banner'), h.Role('group'), h.AriaLabel('Encounters on offer')],
    [
      h.p([h.Class('banner-title')], ['Choose a performance']),
      buttonRow(
        [
          ...Array.map(offers, (offer, index) =>
            h.button(
              [h.Class('pill offer'), h.OnClick(Message.ClickedOffer({ index }))],
              [`${offer.kind}: goal ${offer.goal}, ${offer.bounty} bouquets`],
            ),
          ),
          ...(favour === undefined ? [] : [skipButton(favour, h)]),
        ],
        h,
      ),
    ],
  )

const choiceBand = (model: Model, choice: PendingChoice, h: HtmlBuilder<Message>): Html => {
  const pool = model.state.pool.map(die => ({ id: die.id, size: Array.filter(die.faces, face => face.active).length }))
  return Match.value(choice).pipe(
    Match.discriminatorsExhaustive('type')({
      momentum: ({ canUpgrade, canRevive }) =>
        h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('Momentum')],
          [
            h.p([h.Class('banner-title')], ['Momentum']),
            h.p([], ['Every die scored. Upgrade a die, or bring a removed die back.']),
            buttonRow(
              [
                ...(canUpgrade
                  ? pipe(
                      pool,
                      Array.filter(die => die.size < 12),
                      Array.map(die =>
                        h.button(
                          [h.Class('pill'), h.OnClick(Message.ChoseUpgrade({ die: die.id }))],
                          [`Die ${die.id}: ${dieLabel(die.size)} to ${dieLabel(die.size + 2)}`],
                        ),
                      ),
                    )
                  : []),
                ...(canRevive ? [h.button([h.Class('pill'), h.OnClick(Message.ChoseRevive())], ['Revive a removed die'])] : []),
              ],
              h,
            ),
          ],
        ),
      alteration: ({ options }) => {
        const [left, right] = model.state.sleeves
        const full = left !== null && right !== null
        return h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('An Alteration')],
          [
            h.p([h.Class('banner-title')], ['An Alteration']),
            h.p([], [full ? 'Both Sleeves are full. Choose the one to replace.' : 'Take an Alteration into a Sleeve.']),
            buttonRow(
              [
                ...Array.flatMap(options, take =>
                  full
                    ? [
                        h.button([h.Class('pill'), h.OnClick(Message.ChoseAlterationReplacing({ take, sleeve: 0 }))], [`${take}, replacing ${left}`]),
                        h.button([h.Class('pill'), h.OnClick(Message.ChoseAlterationReplacing({ take, sleeve: 1 }))], [`${take}, replacing ${right}`]),
                      ]
                    : [h.button([h.Class('pill'), h.OnClick(Message.ChoseAlteration({ take }))], [take])],
                ),
                h.button([h.Class('pill'), h.OnClick(Message.DeclinedAlteration())], ['Let it go']),
              ],
              h,
            ),
          ],
        )
      },
      actLevel: ({ options }) =>
        h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('Raise an act')],
          [
            h.p([h.Class('banner-title')], ['Raise an act']),
            buttonRow(
              Array.map(options, act => h.button([h.Class('pill'), h.OnClick(Message.ChoseActLevel({ act }))], [actName(act)])),
              h,
            ),
          ],
        ),
      dieUpgrade: () =>
        h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('Upgrade a die')],
          [
            h.p([h.Class('banner-title')], ['Upgrade a die']),
            buttonRow(
              [
                ...pipe(
                  pool,
                  Array.filter(die => die.size < 12),
                  Array.map(die =>
                    h.button(
                      [h.Class('pill'), h.OnClick(Message.ChoseDieUpgrade({ die: die.id }))],
                      [`Die ${die.id}: ${dieLabel(die.size)} to ${dieLabel(die.size + 2)}`],
                    ),
                  ),
                ),
                h.button([h.Class('pill'), h.OnClick(Message.DeclinedDieUpgrade())], ['Let it go']),
              ],
              h,
            ),
          ],
        ),
      charmSlot: ({ charm }) =>
        h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('Every Charm slot is full')],
          [
            h.p([h.Class('banner-title')], ['Every Charm slot is full']),
            h.p([], [`${charmById(charm).name} is on offer. Choose the stack to replace.`]),
            buttonRow(
              [
                ...Array.map(model.state.charms, (stack, slot) =>
                  h.button(
                    [h.Class('pill'), h.OnClick(Message.ChoseCharmReplaced({ slot }))],
                    [`Replace ${charmById(stack.id).name} x${stack.copies}`],
                  ),
                ),
                h.button([h.Class('pill'), h.OnClick(Message.DeclinedCharm())], ['Let it go']),
              ],
              h,
            ),
          ],
        ),
      heckle: () =>
        h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('A failed Heckle')],
          [
            h.p([h.Class('banner-title')], ['A failed Heckle']),
            h.p([], ['Choose the die that decays.']),
            buttonRow(
              Array.map(pool, die =>
                h.button([h.Class('pill'), h.OnClick(Message.ChoseHeckleDie({ die: die.id }))], [`Die ${die.id}: ${dieLabel(die.size)}`]),
              ),
              h,
            ),
          ],
        ),
      trick: ({ options }) =>
        h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('The Jury offers a Trick')],
          [
            h.p([h.Class('banner-title')], ['The Jury offers a Trick']),
            buttonRow(
              Array.map(options, trick =>
                h.button([h.Class('pill'), h.OnClick(Message.ChoseTrick({ trick }))], [`${trickCatalogue[trick].name}: ${trickCatalogue[trick].description}`]),
              ),
              h,
            ),
          ],
        ),
      trickSlot: ({ trick }) =>
        h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('Both Trick slots are full')],
          [
            h.p([h.Class('banner-title')], ['Both Trick slots are full']),
            h.p([], [`${trickCatalogue[trick].name} arrived. Choose the stack to replace.`]),
            buttonRow(
              [
                ...Array.map(model.state.tricks, (stack, slot) =>
                  stack === null
                    ? h.empty
                    : h.button(
                        [h.Class('pill'), h.OnClick(Message.ChoseTrickReplaced({ slot: slot === 0 ? 0 : 1 }))],
                        [`Replace ${trickCatalogue[stack.id].name} ×${stack.copies}`],
                      ),
                ),
                h.button([h.Class('pill'), h.OnClick(Message.DeclinedTrick())], ['Let it go']),
              ],
              h,
            ),
          ],
        ),
      ovation: ({ canUpgrade }) =>
        h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('Ovation')],
          [
            h.p([h.Class('banner-title')], ['Ovation']),
            h.p([], ['Every request was answered. Choose a prize.']),
            buttonRow(
              [
                h.button([h.Class('pill'), h.OnClick(Message.ChoseOvation({ take: 'bouquets' }))], ['6 bouquets']),
                h.button([h.Class('pill'), h.OnClick(Message.ChoseOvation({ take: 'die' }))], ['A new D6']),
                ...(canUpgrade ? [h.button([h.Class('pill'), h.OnClick(Message.ChoseOvation({ take: 'upgrades' }))], ['Two die upgrades'])] : []),
              ],
              h,
            ),
          ],
        ),
      fullSleeves: ({ item }) =>
        h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('Both Sleeves are full')],
          [
            h.p([h.Class('banner-title')], ['Both Sleeves are full']),
            h.p([], [`${item} arrived. Choose the Sleeve to replace.`]),
            buttonRow(
              [
                ...Array.map(model.state.sleeves, (held, sleeve) =>
                  h.button([h.Class('pill'), h.OnClick(Message.ChoseSleeveReplaced({ sleeve }))], [`Replace ${held ?? 'nothing'}`]),
                ),
                h.button([h.Class('pill'), h.OnClick(Message.LetSleeveItemGo())], ['Let it go']),
              ],
              h,
            ),
          ],
        ),
      fullPool: ({ reward }) =>
        h.div(
          [h.Class('banner'), h.Role('group'), h.AriaLabel('The pool is full')],
          [
            h.p([h.Class('banner-title')], ['The pool is full']),
            h.p([], [reward.kind === 'newDie' ? `A D${reward.size} is on offer. Discard a die to make room.` : 'A die is waiting for a revival. Discard a die to make room.']),
            buttonRow(
              [
                ...Array.map(pool, die =>
                  h.button([h.Class('pill'), h.OnClick(Message.ChoseDiscard({ die: die.id }))], [`Discard die ${die.id} (${dieLabel(die.size)})`]),
                ),
                h.button([h.Class('pill'), h.OnClick(Message.ChoseDecline())], ['Let it go']),
              ],
              h,
            ),
          ],
        ),
    }),
  )
}

const endBand = (title: string, text: string, buttons: ReadonlyArray<Html>, h: HtmlBuilder<Message>): Html =>
  h.div([h.Class('banner'), h.Role('status')], [h.p([h.Class('banner-title')], [title]), h.p([], [text]), buttonRow(buttons, h)])

const newRunButton = (h: HtmlBuilder<Message>): Html => h.button([h.Class('pill'), h.OnClick(Message.ClickedNewRun())], ['New run'])

// Whatever the engine's phase asks of the player once the replay is done, laid over the stage.
const bannerView = (model: Model, h: HtmlBuilder<Message>): Html => {
  const phase = model.state.phase
  return !isIdle(model)
    ? h.empty
    : Match.value(phase).pipe(
        Match.discriminatorsExhaustive('kind')({
          encounter: () => h.empty,
          roundChoice: ({ offers, favour }) => offersBand(offers, favour, h),
          pending: ({ choices }) =>
            pipe(
              Array.head(choices),
              Option.match({ onNone: () => h.empty, onSome: choice => choiceBand(model, choice, h) }),
            ),
          bowChoice: ({ canCurtain, pay, wordOfMouth }) =>
            endBand(
              'The goal is reached',
              `A Bow ends the encounter: ${pay} bouquets for the turns left and ${wordOfMouth} carried by Word of mouth. A Curtain call plays every request left.`,
              [
                h.button([h.Class('pill'), h.OnClick(Message.ClickedBow())], ['Bow']),
                ...(canCurtain ? [h.button([h.Class('pill'), h.OnClick(Message.ClickedCurtainCall())], ['Curtain call'])] : []),
              ],
              h,
            ),
          shop: ({ shop }) =>
            endBand(
              'The shop',
              `You hold ${model.state.bouquets} bouquets.`,
              [
                ...Array.flatMap(shop.wares, (ware, index) =>
                  ware.sold
                    ? []
                    : ware.kind === 'level'
                      ? Array.map(ware.options ?? [], act =>
                          h.button([h.Class('pill'), h.OnClick(Message.ClickedBuy({ ware: index, act }))], [`Level ${actName(act)}: ${warePrice(model.state, shop, ware)}`]),
                        )
                      : [h.button([h.Class('pill'), h.OnClick(Message.ClickedBuy({ ware: index }))], [`${ware.kind} ${ware.id}: ${warePrice(model.state, shop, ware)}`])],
                ),
                h.button([h.Class('pill'), h.OnClick(Message.ClickedRefresh())], [`Refresh: ${refreshCost(model.state, shop)}`]),
                h.button([h.Class('pill'), h.OnClick(Message.ClickedLeaveShop())], ['Leave the shop']),
              ],
              h,
            ),
          cleared: ({ bill }) =>
            endBand(
              'Encounter cleared',
              `The goal of ${model.shown.goal} is reached. Income: ${bill.total} bouquets.`,
              [
                h.button([h.Class('pill'), h.OnClick(Message.ClickedToShop())], ['Enter the shop']),
                h.button([h.Class('pill'), h.OnClick(Message.ClickedSkipShop())], ['Skip the shop']),
              ],
              h,
            ),
          victory: () => endBand('Victory', 'The Academy is cleared.', [newRunButton(h)], h),
          defeat: ({ reason }) =>
            endBand(
              'Defeat',
              reason === 'goalMissed'
                ? `The goal of ${model.shown.goal} was not reached in ${model.shown.turns} turns.`
                : 'The dice pool is empty.',
              [newRunButton(h)],
              h,
            ),
        }),
      )
}

const stageView = (model: Model, h: HtmlBuilder<Message>): Html => {
  const rings = ringColours(model)
  return h.div(
    [h.Class('stage-wrap')],
    [
      Canvas.view(
        {
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          shapes: stageShapes(model, id => Option.fromNullishOr(rings.get(id))),
          className: 'stage',
          onPointerDown: ({ x, y }) => Message.ClickedStage({ x, y }),
          onPointerMove: ({ x, y }) => Message.MovedPointerOverStage({ x, y }),
        },
        h,
      ),
      bannerView(model, h),
    ],
  )
}

const trayView = (model: Model, h: HtmlBuilder<Message>): Html => {
  const canChoose = isIdle(model) && isPerforming(model)
  return h.div(
    [h.Class('tray'), h.Role('group'), h.AriaLabel('Dice')],
    pipe(
      model.dice,
      Array.sort(Order.mapInput(Order.Number, (die: { readonly id: number }) => die.id)),
      Array.map(die =>
        h.keyed('button')(
          `${die.id}`,
          [
            h.Class(Array.contains(model.selected, die.id) ? 'die-button die-selected' : 'die-button'),
            h.AriaPressed(Array.contains(model.selected, die.id) ? 'true' : 'false'),
            h.AriaLabel(hasLanded(model, die) ? `Die ${die.id}, D${die.size}, showing ${die.value}` : `Die ${die.id}, rolling`),
            h.Disabled(!canChoose || !hasLanded(model, die)),
            h.OnClick(Message.ToggledDie({ die: die.id })),
          ],
          [hasLanded(model, die) ? `${die.value}` : '·'],
        ),
      ),
    ),
  )
}

// What the crowd asks of the turn, as dice boxes, when it asks anything.
const requestView = (model: Model, h: HtmlBuilder<Message>): Html =>
  pipe(
    Option.fromNullishOr(currentRequest(model.state.encounter)),
    Option.match({
      onNone: () => h.empty,
      onSome: request =>
        h.p([h.Class('hint'), h.AriaLabel('The crowd asks')], [`The crowd asks (${request.type}): ${diceBoxes(request)}`]),
    }),
  )

const hintView = (model: Model, h: HtmlBuilder<Message>): Html =>
  h.p(
    [h.Class('hint'), h.AriaLive('polite')],
    [
      pipe(
        model.rejection,
        Option.orElse(() =>
          Option.flatMap(model.hovered, id => Array.findFirst(model.dice, die => die.id === id)).pipe(
            Option.map(die => `Die ${die.id}: a D${die.size} showing ${die.value}.`),
          ),
        ),
        Option.getOrElse(() => 'Choose the dice to reroll, or commit the line-up.'),
      ),
    ],
  )

const scoreView = (model: Model, h: HtmlBuilder<Message>): Html => {
  const shownScore = Math.round(model.scoreCounter)
  const fill = model.shown.goal === 0 ? 0 : Math.min(100, (model.scoreCounter / model.shown.goal) * 100)
  return h.section(
    [h.Class('score')],
    [
      h.p([h.Class('score-number')], [h.span([h.Class('label')], ['Score']), `${shownScore}`]),
      h.p([h.Class('goal-number')], [h.span([h.Class('label')], ['Goal']), `${model.shown.goal}`]),
      h.div(
        [
          h.Class('goal-bar'),
          h.Role('progressbar'),
          h.AriaLabel('Progress toward the goal'),
          h.AriaValuemin(0),
          h.AriaValuemax(model.shown.goal),
          h.AriaValuenow(shownScore),
        ],
        [h.div([h.Class('goal-fill'), h.Style({ width: `${fill}%` })])],
      ),
    ],
  )
}

const actRowView = (row: ScoredActRow, index: number, h: HtmlBuilder<Message>): Html =>
  h.keyed('li')(
    `${index}`,
    [h.Class('act-row'), h.Style({ borderLeftColor: ACT_COLOURS[index % ACT_COLOURS.length] ?? '#000' })],
    [
      h.span([h.Class('act-name')], [actName(row.act)]),
      h.span([h.Class('act-dice')], [row.values.join(' ')]),
      h.span([h.Class('act-numbers')], [h.span([h.Class('applause')], [`${row.applause}`]), ' × ', h.span([h.Class('encore')], [`${row.encore}`])]),
    ],
  )

const programmeView = (model: Model, h: HtmlBuilder<Message>): Html => {
  const preview = showsPreview(model)
  const rows = preview ? previewRows(model) : model.cascade.acts
  const lineUp = preview ? previewLineUp(model.state) : undefined
  const ensemble = lineUp === undefined ? Option.getOrElse(model.cascade.ensemble, () => 0) : lineUp.ensemble
  const total = lineUp === undefined ? Option.getOrElse(model.cascade.turnScore, () => 0) : lineUp.score
  return h.section(
    [h.Class('programme')],
    [
      h.p([h.Class('label')], [preview ? 'Line-up if committed now' : 'Scoring']),
      Array.match(rows, {
        onEmpty: () => h.p([h.Class('muted')], ['The dice are rolling.']),
        onNonEmpty: nonEmpty =>
          h.ul([h.Class('acts')], Array.map(nonEmpty, (row, index) => actRowView(row, index, h))),
      }),
      ensemble > 0
        ? h.p(
            [h.Class('programme-total')],
            [
              h.span([h.Class('ensemble')], [`Ensemble × ${ensemble}`]),
              h.span([h.Class('turn-score')], [preview ? `Score ${total}` : total > 0 ? `Turn score ${total}` : '']),
            ],
          )
        : h.empty,
    ],
  )
}

const actionsView = (model: Model, h: HtmlBuilder<Message>): Html => {
  const canAct = isIdle(model) && isPerforming(model)
  const chosen = model.selected.length
  return h.section(
    [h.Class('actions')],
    [
      h.button(
        [h.Class('pill'), h.Disabled(!canAct), h.OnClick(Message.ClickedReroll())],
        [chosen === 0 ? 'Reroll' : `Reroll ${chosen} ${chosen === 1 ? 'die' : 'dice'}`],
      ),
      h.button(
        [h.Class('pill'), h.Disabled(!canAct), h.OnClick(Message.ClickedFit({ toRequest: model.state.encounter.fitted !== true }))],
        [model.state.encounter.fitted === true ? 'Best score' : 'Fit to the request'],
      ),
      ...Array.flatMap(model.state.sleeves, (held, sleeve) =>
        held === null
          ? []
          : [
              h.button(
                [
                  h.Class('pill'),
                  h.Disabled(!canAct),
                  h.OnClick(held === 'claque' ? Message.ClickedUseClaque({ sleeve }) : Message.ClickedUseAlteration({ sleeve })),
                ],
                [held === 'claque' ? 'Claque' : `${held} on ${chosen} ${chosen === 1 ? 'die' : 'dice'}`],
              ),
            ],
      ),
      h.button(
        [h.Class('commit'), h.Disabled(!canAct), h.OnClick(Message.ClickedCommit())],
        ['Commit'],
      ),
    ],
  )
}

export const view = (model: Model, h: HtmlBuilder<Message>): Document => ({
  title: 'Curios',
  body: h.main(
    [h.Class('screen')],
    [
      headerView(model, h),
      stageView(model, h),
      trayView(model, h),
      isPerforming(model) ? requestView(model, h) : h.empty,
      hintView(model, h),
      h.div([h.Class('bottom')], [scoreView(model, h), programmeView(model, h), actionsView(model, h)]),
    ],
  ),
})
