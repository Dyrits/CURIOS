// The encounter screen: HTML around a canvas stage, all read from the Model.

import { Head, type View } from "@effect/ui";
import { Canvas, Html } from "@effect/ui/html";
import { Array, Match, Option, Order, pipe } from "effect";

import { charmByIdentifier, type PendingChoice, previewLineUp, ransomOffer, type SleeveItem, trickCatalogue } from "../engine";
import { Message } from "./message";
import { Model } from "./model";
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
import { Flags, init, subscriptions, update } from "./update";
import { canvasSize, frameScale } from "./viewport";

type H = Html.H<Message>;
type Node = View.Input<Message>;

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
const dieChoice = (h: H, die: ChoiceDie, label: string, message: Message): Node =>
  withTip(
    h,
    {
      title: `Die ${die.id}: a ${dieLabel(die.size)} showing ${die.value}`,
      lines: [`Faces: ${die.faces.join(" ")}.`, "Each time it scores, its value times its power is added to its act’s Applause."],
      keywords: ["Applause"],
    },
    h.button.class("pill").on("click", message).children(label),
    "",
    "above",
  );

// An Alteration or a Claque by its name, with what it does on hover.
const sleeveItemChoice = (h: H, item: SleeveItem, label: string, message: Message): Node => {
  const text = item === "claque" ? { name: "Claque", description: "Makes the turn’s request count as fulfilled, whatever the roll." } : ALTERATION_TEXT[item];
  return withTip(h, { title: text.name, lines: [text.description] }, h.button.class("pill").on("click", message).children(label), "", "above");
};

const itemName = (item: SleeveItem | null): string => (item === null ? "nothing" : item === "claque" ? "Claque" : ALTERATION_TEXT[item].name);

const upgradeLabel = (die: ChoiceDie): string => `${die.value} · ${dieLabel(die.size)} → ${dieLabel(die.size + 2)}`;
const decayLabel = (die: ChoiceDie): string => `${die.value} · ${dieLabel(die.size)} → ${die.size <= 4 ? "destroyed" : dieLabel(die.size - 2)}`;
const discardLabel = (die: ChoiceDie): string => `${die.value} · ${dieLabel(die.size)} → discarded`;

const buttonRow = (buttons: ReadonlyArray<Node>, h: H): Node => h.div.class("band-buttons").children(...buttons);

const choiceBand = (model: Model, choice: PendingChoice, h: H): Node => {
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
        h.div
          .class("banner banner-reward")
          .attrs({ role: "group", "aria-label": "Momentum" })
          .children(
            h.p.class("banner-title").children("Momentum"),
            h.p("Every die scored. Upgrade a die, or bring a removed die back."),
            buttonRow(
              [
                ...(canUpgrade
                  ? pipe(
                      pool,
                      Array.filter((die) => die.size < 12),
                      Array.map((die) => dieChoice(h, die, upgradeLabel(die), Message.ChoseUpgrade({ die: die.id }))),
                    )
                  : []),
                ...(canRevive ? [h.button.class("pill").on("click", Message.ChoseRevive()).children("Revive a removed die")] : []),
              ],
              h,
            ),
          ),
      alteration: ({ options }) => {
        const { sleeves } = model.state;
        const full = !Array.contains(sleeves, null);
        return h.div
          .class("banner")
          .attrs({ role: "group", "aria-label": "An Alteration" })
          .children(
            h.p.class("banner-title").children("An Alteration"),
            h.p(full ? "Every Sleeve is full. Choose the one to replace." : "Take an Alteration into a Sleeve."),
            buttonRow(
              [
                ...Array.flatMap(
                  options,
                  (take): ReadonlyArray<Node> =>
                    full
                      ? Array.map(sleeves, (held, sleeve) =>
                          h.span
                            .key(`${take}-${sleeve}`)
                            .children(
                              sleeveItemChoice(h, take, `${itemName(take)}, replacing ${itemName(held)}`, Message.ChoseAlterationReplacing({ take, sleeve })),
                            ),
                        )
                      : [sleeveItemChoice(h, take, itemName(take), Message.ChoseAlteration({ take }))],
                ),
                h.button.class("pill").on("click", Message.DeclinedAlteration()).children("Let it go"),
              ],
              h,
            ),
          );
      },
      actLevel: ({ options }) =>
        h.div
          .class("banner")
          .attrs({ role: "group", "aria-label": "Raise an act" })
          .children(
            h.p.class("banner-title").children("Raise an act"),
            buttonRow(
              Array.map(options, (act) => h.button.class("pill").on("click", Message.ChoseActLevel({ act })).children(actName(act))),
              h,
            ),
          ),
      dieUpgrade: () =>
        h.div
          .class("banner")
          .attrs({ role: "group", "aria-label": "Upgrade a die" })
          .children(
            h.p.class("banner-title").children("Upgrade a die"),
            buttonRow(
              [
                ...pipe(
                  pool,
                  Array.filter((die) => die.size < 12),
                  Array.map((die) => dieChoice(h, die, upgradeLabel(die), Message.ChoseDieUpgrade({ die: die.id }))),
                ),
                h.button.class("pill").on("click", Message.DeclinedDieUpgrade()).children("Let it go"),
              ],
              h,
            ),
          ),
      charmSlot: ({ charm }) =>
        h.div
          .class("banner")
          .attrs({ role: "group", "aria-label": "Every Charm slot is full" })
          .children(
            h.p.class("banner-title").children("Every Charm slot is full"),
            h.p(`${charmByIdentifier(charm).name} is on offer. Choose the stack to replace.`),
            buttonRow(
              [
                ...Array.map(model.state.charms, (stack, slot) =>
                  withTip(
                    h,
                    {
                      title: `${charmByIdentifier(stack.id).name} ×${stack.copies}`,
                      lines: [charmByIdentifier(stack.id).description, `Replacing it loses ${stack.copies} ${stack.copies === 1 ? "copy" : "copies"}.`],
                    },
                    h.button
                      .class("pill")
                      .on("click", Message.ChoseCharmReplaced({ slot }))
                      .children(`Replace ${charmByIdentifier(stack.id).name} ×${stack.copies}`),
                    "",
                    "above",
                  ),
                ),
                h.button.class("pill").on("click", Message.DeclinedCharm()).children("Let it go"),
              ],
              h,
            ),
          ),
      heckle: () =>
        h.div
          .class("banner banner-penalty")
          .attrs({ role: "group", "aria-label": "A failed Heckle" })
          .children(
            h.p.class("banner-title").children("A failed Heckle"),
            h.p("Choose the die that decays."),
            buttonRow(
              [
                ...Array.map(pool, (die) => dieChoice(h, die, decayLabel(die), Message.ChoseHeckleDie({ die: die.id }))),
                ...Option.match(Option.fromNullishOr(ransomOffer(model.state)), {
                  onNone: () => [],
                  onSome: ({ charm, bouquets }) => [
                    withTip(
                      h,
                      { title: charmByIdentifier(charm).name, lines: [charmByIdentifier(charm).description], keywords: ["Bouquets"] },
                      h.button
                        .class("pill")
                        .on("click", Message.PaidRansom())
                        .children(`${charmByIdentifier(charm).name}: pay ${bouquets} bouquets instead`),
                      "",
                      "above",
                    ),
                  ],
                }),
              ],
              h,
            ),
          ),
      trick: ({ options }) =>
        h.div
          .class("banner")
          .attrs({ role: "group", "aria-label": "The Jury offers a Trick" })
          .children(
            h.p.class("banner-title").children("The Jury offers a Trick"),
            buttonRow(
              Array.map(options, (trick) =>
                h.button
                  .class("pill")
                  .on("click", Message.ChoseTrick({ trick }))
                  .children(`${trickCatalogue[trick].name}: ${trickCatalogue[trick].description}`),
              ),
              h,
            ),
          ),
      trickSlot: ({ trick }) =>
        h.div
          .class("banner")
          .attrs({ role: "group", "aria-label": "Both Trick slots are full" })
          .children(
            h.p.class("banner-title").children("Both Trick slots are full"),
            h.p(`${trickCatalogue[trick].name} arrived. Choose the stack to replace.`),
            buttonRow(
              [
                ...Array.map(model.state.tricks, (stack, slot) =>
                  stack === null
                    ? null
                    : h.button
                        .class("pill")
                        .on("click", Message.ChoseTrickReplaced({ slot: slot === 0 ? 0 : 1 }))
                        .children(`Replace ${trickCatalogue[stack.id].name} ×${stack.copies}`),
                ),
                h.button.class("pill").on("click", Message.DeclinedTrick()).children("Let it go"),
              ],
              h,
            ),
          ),
      ovation: ({ canUpgrade }) =>
        h.div
          .class("banner banner-reward")
          .attrs({ role: "group", "aria-label": "Ovation" })
          .children(
            h.p.class("banner-title").children("Ovation"),
            h.p("Every request was answered. Choose a prize."),
            buttonRow(
              [
                h.button
                  .class("pill")
                  .on("click", Message.ChoseOvation({ take: "bouquets" }))
                  .children("6 bouquets"),
                h.button
                  .class("pill")
                  .on("click", Message.ChoseOvation({ take: "die" }))
                  .children("A new D6"),
                ...(canUpgrade
                  ? [
                      h.button
                        .class("pill")
                        .on("click", Message.ChoseOvation({ take: "upgrades" }))
                        .children("Two die upgrades"),
                    ]
                  : []),
              ],
              h,
            ),
          ),
      fullSleeves: ({ item }) =>
        h.div
          .class("banner")
          .attrs({ role: "group", "aria-label": "Both Sleeves are full" })
          .children(
            h.p.class("banner-title").children("Both Sleeves are full"),
            h.p(`${itemName(item)} arrived. Choose the Sleeve to replace.`),
            buttonRow(
              [
                ...Array.map(model.state.sleeves, (held, sleeve) =>
                  held === null
                    ? h.span.key(`${sleeve}`)
                    : h.span.key(`${sleeve}`).children(sleeveItemChoice(h, held, `Replace ${itemName(held)}`, Message.ChoseSleeveReplaced({ sleeve }))),
                ),
                h.button.class("pill").on("click", Message.LetSleeveItemGo()).children("Let it go"),
              ],
              h,
            ),
          ),
      fullPool: ({ reward }) =>
        h.div
          .class("banner")
          .attrs({ role: "group", "aria-label": "The pool is full" })
          .children(
            h.p.class("banner-title").children("The pool is full"),
            h.p(
              reward.kind === "newDie"
                ? `A D${reward.size} is on offer. Discard a die to make room.`
                : "A die is waiting for a revival. Discard a die to make room.",
            ),
            buttonRow(
              [
                ...Array.map(pool, (die) => dieChoice(h, die, discardLabel(die), Message.ChoseDiscard({ die: die.id }))),
                h.button.class("pill").on("click", Message.ChoseDecline()).children("Let it go"),
              ],
              h,
            ),
          ),
    }),
  );
};

// Whatever the engine's phase asks of the player once the replay is done, laid over the stage.
const bannerView = (model: Model, h: H): Node => {
  const phase = model.state.phase;
  return !isIdle(model)
    ? null
    : Match.value(phase).pipe(
        Match.discriminatorsExhaustive("kind")({
          encounter: () => null,
          roundChoice: () => null,
          pending: ({ choices }) => pipe(Array.head(choices), Option.match({ onNone: () => null, onSome: (choice) => choiceBand(model, choice, h) })),
          bowChoice: ({ canCurtain, pay, wordOfMouth }) => {
            const { bounty, turn, requests } = model.state.encounter;
            const left = Math.max(0, requests.length - turn);
            return h.div
              .class("banner")
              .attrs({ role: "group", "aria-label": "The goal is reached" })
              .children(
                h.p.class("banner-title").children("The goal is reached"),
                h.div.class("choice-columns").children(
                  withTip(
                    h,
                    {
                      title: "Bow",
                      lines: ["Ends the encounter now: the bounty, 2 bouquets for each turn left and Word of mouth. A Bow never earns an Ovation."],
                    },
                    h.div
                      .class("choice-card")
                      .children(
                        h.p.class("choice-name").children("Bow"),
                        h.p("The bounty ", h.strong(`${bounty}`), " and ", h.strong(`${pay}`), " bouquets for the turns left."),
                        h.p("Word of mouth ", h.strong(`${wordOfMouth}`), " carried into your next performance."),
                        h.button.class("pill").on("click", Message.ClickedBow()).children("Bow"),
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
                    h.div
                      .class("choice-card")
                      .children(
                        h.p.class("choice-name").children("Curtain call"),
                        canCurtain
                          ? h.p(`Play the ${left} ${left === 1 ? "request" : "requests"} left, with their risks. The bounty `, h.strong(`${bounty}`), " only.")
                          : h.p.class("muted").children("No request is left to play."),
                        h.p("An Ovation, if every request is answered."),
                        h.button.class("pill").disabled(!canCurtain).on("click", Message.ClickedCurtainCall()).children("Curtain call"),
                      ),
                  ),
                ),
              );
          },
          shop: () => null,
          cleared: () => null,
          victory: () => null,
          defeat: () => null,
        }),
      );
};

// The stage is drawn at the resolution the window shows it at, so it stays sharp when the frame is scaled up; its shapes and the pointer stay in the stage's own units.
const stageView = (model: Model, h: H): Node => {
  const rings = ringColours(model);
  const size = canvasSize(model.viewport, STAGE_WIDTH, STAGE_HEIGHT);
  const toStageX = (x: number): number => (x * STAGE_WIDTH) / size.width;
  const toStageY = (y: number): number => (y * STAGE_HEIGHT) / size.height;
  return h.div
    .class("stage-wrap")
    .on("pointerleave", Message.LeftStage())
    .children(
      Canvas.view(h, {
        width: size.width,
        height: size.height,
        shapes: [
          Canvas.Group({
            scale: { x: size.width / STAGE_WIDTH, y: size.height / STAGE_HEIGHT },
            shapes: stageShapes(model, (id) => Option.fromNullishOr(rings.get(id))),
          }),
        ],
        onPointerDown: ({ x, y }) => Message.ClickedStage({ x: toStageX(x), y: toStageY(y) }),
        onPointerMove: ({ x, y }) => Message.MovedPointerOverStage({ x: toStageX(x), y: toStageY(y) }),
      }).class("stage"),
      dieTipView(model, h),
      armedView(model, h),
      bannerView(model, h),
    );
};

const trayView = (model: Model, h: H): Node => {
  const canChoose = isIdle(model) && isPerforming(model);
  return h.div
    .class("tray")
    .attrs({ role: "group", "aria-label": "Dice" })
    .children(
      ...pipe(
        model.dice,
        Array.sort(Order.mapInput(Order.Number, (die: { readonly id: number }) => die.id)),
        Array.map((die) =>
          h.button
            .key(`${die.id}`)
            .class(Array.contains(model.selected, die.id) ? "die-button die-selected" : "die-button")
            .attrs({
              "aria-pressed": Array.contains(model.selected, die.id) ? "true" : "false",
              "aria-label": hasLanded(model, die)
                ? `Die ${die.id}, D${die.size}, showing ${Array.contains(model.state.encounter.hidden, die.id) ? "hidden" : die.value}`
                : `Die ${die.id}, rolling`,
            })
            .disabled(!canChoose || !hasLanded(model, die))
            .on("click", Message.ToggledDie({ die: die.id }))
            .children(hasLanded(model, die) ? (Array.contains(model.state.encounter.hidden, die.id) ? "?" : `${die.value}`) : "·"),
        ),
      ),
    );
};

// The encounter's own frame: the stage with its regions, for the phases that happen on it.
const encounterFrame = (model: Model, h: H): ReadonlyArray<Node> => [
  hasEncounter(model) && performanceLineView(model, h),
  charmsView(model, h),
  stageView(model, h),
  sideView(model, h),
  hasEncounter(model) && h.div.class("bottom").children(scoreView(model, h), programmeView(model, h)),
  hasEncounter(model) && commitView(model, h),
  hintView(model, h),
  trayView(model, h),
];

// Each phase of the run has its screen; the encounter's phases share the stage.
const body = (model: Model, h: H): ReadonlyArray<Node> =>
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

export const view = (h: H, model: Model) =>
  h.main.class("screen").children(
    h.div
      .class(isShaking(model) ? "frame shaking" : "frame")
      .style({ transform: `scale(${frameScale(model.viewport)})` })
      .children(model.started && runLineView(model, h), ...body(model, h), logView(model, h), settingsView(model, h), curtainView(model, h)),
  );

// The Curios root component, wired to Effect UI's Html runtime.
export const App = Html.component({
  name: "Curios",
  props: Flags,
  model: Model,
  message: Message,
}).make({
  init: ({ props }) => init(props),
  update: ($, message) => {
    const next = update($.model, message);
    return next.commands !== undefined && next.commands.length > 0 ? $.set(next.model).run(...next.commands) : $.set(next.model);
  },
  subscriptions,
  head: () => [Head.title("Curios")],
  view,
});
