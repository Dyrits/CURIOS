// The encounter screen: HTML around a canvas stage, all read from the Model.

import { Array, Match, Option, Order, pipe } from 'effect'
import { Canvas } from 'foldkit'
import type { Document, Html, HtmlBuilder } from 'foldkit/html'

import { charmById, favourCatalogue, previewLineUp, refreshCost, trickCatalogue, warePrice, type Offer, type FavourId, type PendingChoice } from '../engine'
import { Message } from './message'
import type { Model } from './model'
import { hasLanded, isIdle } from './playback'
import { charmsView, commitView, dieTipView, hasEncounter, hintView, isPerforming, performanceLineView, programmeView, runLineView, scoreView, showsPreview, sideView } from './regions'
import { ACT_COLOURS, stageShapes } from './stage-shapes'
import { STAGE_HEIGHT, STAGE_WIDTH } from './stage'
import { actName } from './text'
import { withTip } from './tooltip'

const ringColours = (model: Model): ReadonlyMap<number, string> =>
  showsPreview(model)
    ? new Map(
        Array.flatMap(previewLineUp(model.state).acts, (act, index) =>
          Array.map(act.dice, (die): readonly [number, string] => [die.die, ACT_COLOURS[index % ACT_COLOURS.length] ?? '#000']),
        ),
      )
    : new Map()

const dieLabel = (size: number): string => `D${size}`

// A die in a choice shows the face it shows and what the choice would do to it.
interface ChoiceDie {
  readonly id: number
  readonly size: number
  readonly value: number
}

const upgradeLabel = (die: ChoiceDie): string => `${die.value} · ${dieLabel(die.size)} → ${dieLabel(die.size + 2)}`
const decayLabel = (die: ChoiceDie): string => `${die.value} · ${dieLabel(die.size)} → ${die.size <= 4 ? 'destroyed' : dieLabel(die.size - 2)}`
const discardLabel = (die: ChoiceDie): string => `${die.value} · ${dieLabel(die.size)} → discarded`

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
  const pool: ReadonlyArray<ChoiceDie> = model.state.pool.map(die => ({
    id: die.id,
    size: Array.filter(die.faces, face => face.active).length,
    value: die.faces[die.showing]?.borrowed ?? die.faces[die.showing]?.value ?? 0,
  }))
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
                          [upgradeLabel(die)],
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
                      [upgradeLabel(die)],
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
                h.button([h.Class('pill'), h.OnClick(Message.ChoseHeckleDie({ die: die.id }))], [decayLabel(die)]),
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
                  h.button([h.Class('pill'), h.OnClick(Message.ChoseDiscard({ die: die.id }))], [discardLabel(die)]),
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
          bowChoice: ({ canCurtain, pay, wordOfMouth }) => {
            const { bounty, turn, requests } = model.state.encounter
            const left = Math.max(0, requests.length - turn)
            return h.div(
              [h.Class('banner'), h.Role('group'), h.AriaLabel('The goal is reached')],
              [
                h.p([h.Class('banner-title')], ['The goal is reached']),
                h.div(
                  [h.Class('choice-columns')],
                  [
                    withTip(
                      h,
                      { title: 'Bow', lines: ['Ends the encounter now: the bounty, 2 bouquets for each turn left and Word of mouth. A Bow never earns an Ovation.'] },
                      h.div(
                        [h.Class('choice-card')],
                        [
                          h.p([h.Class('choice-name')], ['Bow']),
                          h.p([], ['The bounty ', h.strong([], [`${bounty}`]), ' and ', h.strong([], [`${pay}`]), ' bouquets for the turns left.']),
                          h.p([], ['Word of mouth ', h.strong([], [`${wordOfMouth}`]), ' carried into your next performance.']),
                          h.button([h.Class('pill'), h.OnClick(Message.ClickedBow())], ['Bow']),
                        ],
                      ),
                    ),
                    withTip(
                      h,
                      { title: 'Curtain call', lines: ['Commits you to every request left, with its risks, and ends with the last request. Only the bounty is paid: no pay for turns left, no Word of mouth.'] },
                      h.div(
                        [h.Class('choice-card')],
                        [
                          h.p([h.Class('choice-name')], ['Curtain call']),
                          canCurtain
                            ? h.p([], [`Play the ${left} ${left === 1 ? 'request' : 'requests'} left, with their risks. The bounty `, h.strong([], [`${bounty}`]), ' only.'])
                            : h.p([h.Class('muted')], ['No request is left to play.']),
                          h.p([], ['An Ovation, if every request is answered.']),
                          h.button([h.Class('pill'), h.Disabled(!canCurtain), h.OnClick(Message.ClickedCurtainCall())], ['Curtain call']),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            )
          },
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
      dieTipView(model, h),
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

export const view = (model: Model, h: HtmlBuilder<Message>): Document => ({
  title: 'Curios',
  body: h.main(
    [h.Class('screen')],
    [
      h.div(
        [h.Class('frame')],
        [
          runLineView(model, h),
          hasEncounter(model) ? performanceLineView(model, h) : h.empty,
          charmsView(model, h),
          stageView(model, h),
          sideView(model, h),
          hasEncounter(model) ? h.div([h.Class('bottom')], [scoreView(model, h), programmeView(model, h)]) : h.empty,
          hasEncounter(model) ? commitView(model, h) : h.empty,
          hintView(model, h),
          trayView(model, h),
        ],
      ),
    ],
  ),
})
