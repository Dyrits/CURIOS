// The encounter screen: HTML around a canvas stage, all read from the Model.

import { Array, Match, Option, Order, pipe } from "effect";
import { Canvas } from "foldkit";
import type { Document, Html, HtmlBuilder } from "foldkit/html";

import { charmByIdentifier, type PendingChoice, previewLineUp, ransomOffer, type SleeveItem, trickCatalogue } from "../engine";
import { Message } from "./message";
import type { Model } from "./model";
import { hasLanded, isIdle, seenState } from "./playback";
import {
  armedView,
  charmsView,
  commitView,
  dieTipView,
  hasEncounter,
  hintView,
  isPerforming,
  performanceLineView,
  programmeView,
  runLineView,
  scoreView,
  showsPreview,
  sideView,
} from "./regions";
import { clearedView, curtainView, endView, logView, roundChoiceView, settingsView, shopView, titleView } from "./screens";
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage";
import { ACT_COLOURS, stageShapes } from "./stage-shapes";
import { ALTERATION_TEXT, actName } from "./text";
import { withTip } from "./tooltip";
import { canvasSize, frameScale } from "./viewport";

const ringColours = (model: Model): ReadonlyMap<number, string> =>
  showsPreview(model)
    ? new Map(
        Array.flatMap(Option.match(Option.fromNullishOr(seenState(model)), { onNone: () => [], onSome: (seen) => previewLineUp(seen).acts }), (act, index) =>
          Array.map(act.dice, (die): readonly [number, string] => [die.die, ACT_COLOURS[index % ACT_COLOURS.length] ?? "#000"]),
        ),
      )
    : new Map();

const dieLabel = (size: number): string => `D${size}`;

// A die in a choice shows the face it shows and what the choice would do to it.
interface ChoiceDie {
  readonly id: number;
  readonly size: number;
  readonly value: number;
  // The values of its active faces, which its tooltip lists.
  readonly faces: ReadonlyArray<number>;
}

// A button in a choice for a die, which says on hover what the die is and what its faces are.
const dieChoice = (h: HtmlBuilder<Message>, die: ChoiceDie, label: string, message: Message): Html =>
  withTip(
    h,
    {
      title: `Die ${die.id}: a ${dieLabel(die.size)} showing ${die.value}`,
      lines: [`Faces: ${die.faces.join(" ")}.`, "Each time it scores, its value times its power is added to its act’s Applause."],
      keywords: ["Applause"],
    },
    h.button([h.Class("pill"), h.OnClick(message)], [label]),
    "",
    "above",
  );

// An Alteration or a Claque by its name, with what it does on hover.
const sleeveItemChoice = (h: HtmlBuilder<Message>, item: SleeveItem, label: string, message: Message): Html => {
  const text = item === "claque" ? { name: "Claque", description: "Makes the turn’s request count as fulfilled, whatever the roll." } : ALTERATION_TEXT[item];
  return withTip(h, { title: text.name, lines: [text.description] }, h.button([h.Class("pill"), h.OnClick(message)], [label]), "", "above");
};

const itemName = (item: SleeveItem | null): string => (item === null ? "nothing" : item === "claque" ? "Claque" : ALTERATION_TEXT[item].name);

const upgradeLabel = (die: ChoiceDie): string => `${die.value} · ${dieLabel(die.size)} → ${dieLabel(die.size + 2)}`;
const decayLabel = (die: ChoiceDie): string => `${die.value} · ${dieLabel(die.size)} → ${die.size <= 4 ? "destroyed" : dieLabel(die.size - 2)}`;
const discardLabel = (die: ChoiceDie): string => `${die.value} · ${dieLabel(die.size)} → discarded`;

const buttonRow = (buttons: ReadonlyArray<Html>, h: HtmlBuilder<Message>): Html => h.div([h.Class("band-buttons")], buttons);

const choiceBand = (model: Model, choice: PendingChoice, h: HtmlBuilder<Message>): Html => {
  const pool: ReadonlyArray<ChoiceDie> = model.state.pool.map((die) => ({
    id: die.id,
    size: Array.filter(die.faces, (face) => face.active).length,
    value: die.faces[die.showing]?.borrowed ?? die.faces[die.showing]?.value ?? 0,
    faces: Array.map(
      Array.filter(die.faces, (face) => face.active),
      (face) => face.value,
    ),
  }));
  return Match.value(choice).pipe(
    Match.discriminatorsExhaustive("type")({
      momentum: ({ canUpgrade, canRevive }) =>
        h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("Momentum")],
          [
            h.p([h.Class("banner-title")], ["Momentum"]),
            h.p([], ["Every die scored. Upgrade a die, or bring a removed die back."]),
            buttonRow(
              [
                ...(canUpgrade
                  ? pipe(
                      pool,
                      Array.filter((die) => die.size < 12),
                      Array.map((die) => dieChoice(h, die, upgradeLabel(die), Message.ChoseUpgrade({ die: die.id }))),
                    )
                  : []),
                ...(canRevive ? [h.button([h.Class("pill"), h.OnClick(Message.ChoseRevive())], ["Revive a removed die"])] : []),
              ],
              h,
            ),
          ],
        ),
      alteration: ({ options }) => {
        const { sleeves } = model.state;
        const full = !Array.contains(sleeves, null);
        return h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("An Alteration")],
          [
            h.p([h.Class("banner-title")], ["An Alteration"]),
            h.p([], [full ? "Every Sleeve is full. Choose the one to replace." : "Take an Alteration into a Sleeve."]),
            buttonRow(
              [
                ...Array.flatMap(options, (take) =>
                  full
                    ? Array.map(sleeves, (held, sleeve) =>
                        h.keyed("span")(
                          `${take}-${sleeve}`,
                          [],
                          [sleeveItemChoice(h, take, `${itemName(take)}, replacing ${itemName(held)}`, Message.ChoseAlterationReplacing({ take, sleeve }))],
                        ),
                      )
                    : [sleeveItemChoice(h, take, itemName(take), Message.ChoseAlteration({ take }))],
                ),
                h.button([h.Class("pill"), h.OnClick(Message.DeclinedAlteration())], ["Let it go"]),
              ],
              h,
            ),
          ],
        );
      },
      actLevel: ({ options }) =>
        h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("Raise an act")],
          [
            h.p([h.Class("banner-title")], ["Raise an act"]),
            buttonRow(
              Array.map(options, (act) => h.button([h.Class("pill"), h.OnClick(Message.ChoseActLevel({ act }))], [actName(act)])),
              h,
            ),
          ],
        ),
      dieUpgrade: () =>
        h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("Upgrade a die")],
          [
            h.p([h.Class("banner-title")], ["Upgrade a die"]),
            buttonRow(
              [
                ...pipe(
                  pool,
                  Array.filter((die) => die.size < 12),
                  Array.map((die) => dieChoice(h, die, upgradeLabel(die), Message.ChoseDieUpgrade({ die: die.id }))),
                ),
                h.button([h.Class("pill"), h.OnClick(Message.DeclinedDieUpgrade())], ["Let it go"]),
              ],
              h,
            ),
          ],
        ),
      charmSlot: ({ charm }) =>
        h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("Every Charm slot is full")],
          [
            h.p([h.Class("banner-title")], ["Every Charm slot is full"]),
            h.p([], [`${charmByIdentifier(charm).name} is on offer. Choose the stack to replace.`]),
            buttonRow(
              [
                ...Array.map(model.state.charms, (stack, slot) =>
                  withTip(
                    h,
                    {
                      title: `${charmByIdentifier(stack.id).name} ×${stack.copies}`,
                      lines: [charmByIdentifier(stack.id).description, `Replacing it loses ${stack.copies} ${stack.copies === 1 ? "copy" : "copies"}.`],
                    },
                    h.button(
                      [h.Class("pill"), h.OnClick(Message.ChoseCharmReplaced({ slot }))],
                      [`Replace ${charmByIdentifier(stack.id).name} ×${stack.copies}`],
                    ),
                    "",
                    "above",
                  ),
                ),
                h.button([h.Class("pill"), h.OnClick(Message.DeclinedCharm())], ["Let it go"]),
              ],
              h,
            ),
          ],
        ),
      heckle: () =>
        h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("A failed Heckle")],
          [
            h.p([h.Class("banner-title")], ["A failed Heckle"]),
            h.p([], ["Choose the die that decays."]),
            buttonRow(
              [
                ...Array.map(pool, (die) => dieChoice(h, die, decayLabel(die), Message.ChoseHeckleDie({ die: die.id }))),
                ...Option.match(Option.fromNullishOr(ransomOffer(model.state)), {
                  onNone: () => [],
                  onSome: ({ charm, bouquets }) => [
                    withTip(
                      h,
                      { title: charmByIdentifier(charm).name, lines: [charmByIdentifier(charm).description], keywords: ["Bouquets"] },
                      h.button([h.Class("pill"), h.OnClick(Message.PaidRansom())], [`${charmByIdentifier(charm).name}: pay ${bouquets} bouquets instead`]),
                      "",
                      "above",
                    ),
                  ],
                }),
              ],
              h,
            ),
          ],
        ),
      trick: ({ options }) =>
        h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("The Jury offers a Trick")],
          [
            h.p([h.Class("banner-title")], ["The Jury offers a Trick"]),
            buttonRow(
              Array.map(options, (trick) =>
                h.button([h.Class("pill"), h.OnClick(Message.ChoseTrick({ trick }))], [`${trickCatalogue[trick].name}: ${trickCatalogue[trick].description}`]),
              ),
              h,
            ),
          ],
        ),
      trickSlot: ({ trick }) =>
        h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("Both Trick slots are full")],
          [
            h.p([h.Class("banner-title")], ["Both Trick slots are full"]),
            h.p([], [`${trickCatalogue[trick].name} arrived. Choose the stack to replace.`]),
            buttonRow(
              [
                ...Array.map(model.state.tricks, (stack, slot) =>
                  stack === null
                    ? h.empty
                    : h.button(
                        [h.Class("pill"), h.OnClick(Message.ChoseTrickReplaced({ slot: slot === 0 ? 0 : 1 }))],
                        [`Replace ${trickCatalogue[stack.id].name} ×${stack.copies}`],
                      ),
                ),
                h.button([h.Class("pill"), h.OnClick(Message.DeclinedTrick())], ["Let it go"]),
              ],
              h,
            ),
          ],
        ),
      ovation: ({ canUpgrade }) =>
        h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("Ovation")],
          [
            h.p([h.Class("banner-title")], ["Ovation"]),
            h.p([], ["Every request was answered. Choose a prize."]),
            buttonRow(
              [
                h.button([h.Class("pill"), h.OnClick(Message.ChoseOvation({ take: "bouquets" }))], ["6 bouquets"]),
                h.button([h.Class("pill"), h.OnClick(Message.ChoseOvation({ take: "die" }))], ["A new D6"]),
                ...(canUpgrade ? [h.button([h.Class("pill"), h.OnClick(Message.ChoseOvation({ take: "upgrades" }))], ["Two die upgrades"])] : []),
              ],
              h,
            ),
          ],
        ),
      fullSleeves: ({ item }) =>
        h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("Both Sleeves are full")],
          [
            h.p([h.Class("banner-title")], ["Both Sleeves are full"]),
            h.p([], [`${itemName(item)} arrived. Choose the Sleeve to replace.`]),
            buttonRow(
              [
                ...Array.map(model.state.sleeves, (held, sleeve) =>
                  held === null
                    ? h.keyed("span")(`${sleeve}`, [], [])
                    : h.keyed("span")(`${sleeve}`, [], [sleeveItemChoice(h, held, `Replace ${itemName(held)}`, Message.ChoseSleeveReplaced({ sleeve }))]),
                ),
                h.button([h.Class("pill"), h.OnClick(Message.LetSleeveItemGo())], ["Let it go"]),
              ],
              h,
            ),
          ],
        ),
      fullPool: ({ reward }) =>
        h.div(
          [h.Class("banner"), h.Role("group"), h.AriaLabel("The pool is full")],
          [
            h.p([h.Class("banner-title")], ["The pool is full"]),
            h.p(
              [],
              [
                reward.kind === "newDie"
                  ? `A D${reward.size} is on offer. Discard a die to make room.`
                  : "A die is waiting for a revival. Discard a die to make room.",
              ],
            ),
            buttonRow(
              [
                ...Array.map(pool, (die) => dieChoice(h, die, discardLabel(die), Message.ChoseDiscard({ die: die.id }))),
                h.button([h.Class("pill"), h.OnClick(Message.ChoseDecline())], ["Let it go"]),
              ],
              h,
            ),
          ],
        ),
    }),
  );
};

// Whatever the engine's phase asks of the player once the replay is done, laid over the stage.
const bannerView = (model: Model, h: HtmlBuilder<Message>): Html => {
  const phase = model.state.phase;
  return !isIdle(model)
    ? h.empty
    : Match.value(phase).pipe(
        Match.discriminatorsExhaustive("kind")({
          encounter: () => h.empty,
          roundChoice: () => h.empty,
          pending: ({ choices }) => pipe(Array.head(choices), Option.match({ onNone: () => h.empty, onSome: (choice) => choiceBand(model, choice, h) })),
          bowChoice: ({ canCurtain, pay, wordOfMouth }) => {
            const { bounty, turn, requests } = model.state.encounter;
            const left = Math.max(0, requests.length - turn);
            return h.div(
              [h.Class("banner"), h.Role("group"), h.AriaLabel("The goal is reached")],
              [
                h.p([h.Class("banner-title")], ["The goal is reached"]),
                h.div(
                  [h.Class("choice-columns")],
                  [
                    withTip(
                      h,
                      {
                        title: "Bow",
                        lines: ["Ends the encounter now: the bounty, 2 bouquets for each turn left and Word of mouth. A Bow never earns an Ovation."],
                      },
                      h.div(
                        [h.Class("choice-card")],
                        [
                          h.p([h.Class("choice-name")], ["Bow"]),
                          h.p([], ["The bounty ", h.strong([], [`${bounty}`]), " and ", h.strong([], [`${pay}`]), " bouquets for the turns left."]),
                          h.p([], ["Word of mouth ", h.strong([], [`${wordOfMouth}`]), " carried into your next performance."]),
                          h.button([h.Class("pill"), h.OnClick(Message.ClickedBow())], ["Bow"]),
                        ],
                      ),
                    ),
                    withTip(
                      h,
                      {
                        title: "Curtain call",
                        lines: [
                          "Commits you to every request left, with its risks, and ends with the last request. Only the bounty is paid: no pay for turns left, no Word of mouth.",
                        ],
                      },
                      h.div(
                        [h.Class("choice-card")],
                        [
                          h.p([h.Class("choice-name")], ["Curtain call"]),
                          canCurtain
                            ? h.p(
                                [],
                                [
                                  `Play the ${left} ${left === 1 ? "request" : "requests"} left, with their risks. The bounty `,
                                  h.strong([], [`${bounty}`]),
                                  " only.",
                                ],
                              )
                            : h.p([h.Class("muted")], ["No request is left to play."]),
                          h.p([], ["An Ovation, if every request is answered."]),
                          h.button([h.Class("pill"), h.Disabled(!canCurtain), h.OnClick(Message.ClickedCurtainCall())], ["Curtain call"]),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            );
          },
          shop: () => h.empty,
          cleared: () => h.empty,
          victory: () => h.empty,
          defeat: () => h.empty,
        }),
      );
};

// The stage is drawn at the resolution the window shows it at, so it stays sharp when the frame is scaled up; its shapes and the pointer stay in the stage's own units.
const stageView = (model: Model, h: HtmlBuilder<Message>): Html => {
  const rings = ringColours(model);
  const size = canvasSize(model.viewport, STAGE_WIDTH, STAGE_HEIGHT);
  const toStageX = (x: number): number => (x * STAGE_WIDTH) / size.width;
  const toStageY = (y: number): number => (y * STAGE_HEIGHT) / size.height;
  return h.div(
    [h.Class("stage-wrap"), h.OnMouseLeave(Message.LeftStage())],
    [
      Canvas.view(
        {
          width: size.width,
          height: size.height,
          shapes: [
            Canvas.Group({
              scale: { x: size.width / STAGE_WIDTH, y: size.height / STAGE_HEIGHT },
              shapes: stageShapes(model, (id) => Option.fromNullishOr(rings.get(id))),
            }),
          ],
          className: "stage",
          onPointerDown: ({ x, y }) => Message.ClickedStage({ x: toStageX(x), y: toStageY(y) }),
          onPointerMove: ({ x, y }) => Message.MovedPointerOverStage({ x: toStageX(x), y: toStageY(y) }),
        },
        h,
      ),
      dieTipView(model, h),
      armedView(model, h),
      bannerView(model, h),
    ],
  );
};

const trayView = (model: Model, h: HtmlBuilder<Message>): Html => {
  const canChoose = isIdle(model) && isPerforming(model);
  return h.div(
    [h.Class("tray"), h.Role("group"), h.AriaLabel("Dice")],
    pipe(
      model.dice,
      Array.sort(Order.mapInput(Order.Number, (die: { readonly id: number }) => die.id)),
      Array.map((die) =>
        h.keyed("button")(
          `${die.id}`,
          [
            h.Class(Array.contains(model.selected, die.id) ? "die-button die-selected" : "die-button"),
            h.AriaPressed(Array.contains(model.selected, die.id) ? "true" : "false"),
            h.AriaLabel(
              hasLanded(model, die)
                ? `Die ${die.id}, D${die.size}, showing ${Array.contains(model.state.encounter.hidden, die.id) ? "hidden" : die.value}`
                : `Die ${die.id}, rolling`,
            ),
            h.Disabled(!canChoose || !hasLanded(model, die)),
            h.OnClick(Message.ToggledDie({ die: die.id })),
          ],
          [hasLanded(model, die) ? (Array.contains(model.state.encounter.hidden, die.id) ? "?" : `${die.value}`) : "·"],
        ),
      ),
    ),
  );
};

// The encounter's own frame: the stage with its regions, for the phases that happen on it.
const encounterFrame = (model: Model, h: HtmlBuilder<Message>): ReadonlyArray<Html> => [
  hasEncounter(model) ? performanceLineView(model, h) : h.empty,
  charmsView(model, h),
  stageView(model, h),
  sideView(model, h),
  hasEncounter(model) ? h.div([h.Class("bottom")], [scoreView(model, h), programmeView(model, h)]) : h.empty,
  hasEncounter(model) ? commitView(model, h) : h.empty,
  hintView(model, h),
  trayView(model, h),
];

// Each phase of the run has its screen; the encounter's phases share the stage.
const body = (model: Model, h: HtmlBuilder<Message>): ReadonlyArray<Html> =>
  !model.started
    ? [titleView(model, h)]
    : Match.value(model.state.phase).pipe(
        Match.discriminatorsExhaustive("kind")({
          roundChoice: () => [roundChoiceView(model, h)],
          encounter: () => encounterFrame(model, h),
          pending: () => encounterFrame(model, h),
          bowChoice: () => encounterFrame(model, h),
          cleared: () => [clearedView(model, h)],
          shop: () => [shopView(model, h)],
          victory: () => [endView(model, h)],
          defeat: () => [endView(model, h)],
        }),
      );

const SHAKE_MS = 320;

const isShaking = (model: Model): boolean =>
  !model.settings.reducedMotion && Option.match(model.shakenAt, { onNone: () => false, onSome: (at) => model.clock - at < SHAKE_MS });

export const view = (model: Model, h: HtmlBuilder<Message>): Document => ({
  title: "Curios",
  body: h.main(
    [h.Class("screen")],
    [
      h.div(
        [h.Class(isShaking(model) ? "frame shaking" : "frame"), h.Style({ transform: `scale(${frameScale(model.viewport)})` })],
        [...(model.started ? [runLineView(model, h)] : []), ...body(model, h), logView(model, h), settingsView(model, h), curtainView(model, h)],
      ),
    ],
  ),
});
