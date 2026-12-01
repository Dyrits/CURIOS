// The regions of the encounter screen at 1280 × 720, each a pure function of the Model.
// The run line and the performance line above the stage, the Charms column beside it, Tricks, Sleeves and wards on its right, the score, programme and Commit below.
// Everything shown is read from the engine's state or from the events the screen has replayed; no rule is recomputed here.

import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import { Array, Option, pipe, Result } from "effect";

import {
  alterationDice,
  answersRequest,
  CYCLE_LENGTH,
  charmByIdentifier,
  charmSlotsOf,
  currentRequest,
  diceBoxes,
  masteryStars,
  previewFit,
  previewLineUp,
  type Request,
  ROUNDS,
  RULES,
  type SleeveItem,
  type TrickStack,
  trickCatalogue,
  trickCost,
} from "../engine";
import { bouquetGlyph, COLOURS, crossMark, gearGlyph, parasolGlyph, requestGlyph, ringMark, roundMarker, starGlyph } from "./glyphs";
import { charmRoundel, iconView } from "./icons";
import { Message } from "./message";
import type { Armed, Model, ScoredActRow } from "./model";
import { isIdle, rampedTotal, seenState, shownDice } from "./playback";
import { ACT_COLOURS } from "./stage-shapes";
import { ALTERATION_TEXT, actName, bonusText, KIND_NAMES, masteryText, needText, penaltyText, REQUEST_NAMES, TRAIT_TEXT } from "./text";
import { tipBody, withTip } from "./tooltip";

type H = Html.H<Message>;
type Node = View.Input<Message>;

// A Charm wiggles for this long when it acts.
const CHARM_WIGGLE_MS = 340;

// How far above a die's centre the Nudge's arrows sit.
const NUDGE_RISE = 68;

const JURY_ROUNDS: ReadonlyArray<number> = Array.makeBy(ROUNDS / CYCLE_LENGTH, (cycle) => (cycle + 1) * CYCLE_LENGTH);

export const isPerforming = (model: Model): boolean => model.state.phase.kind === "encounter";

// Whether the screen is inside an encounter, on a turn under way or replaying one.
export const hasEncounter = (model: Model): boolean => model.state.encounter.turns > 0 && model.state.phase.kind !== "roundChoice";

export const showsPreview = (model: Model): boolean => isPerforming(model) && isIdle(model);

// The line-up the dice would score now, in the same rows the cascade fills once the turn is committed.
const previewRows = (model: Model): ReadonlyArray<ScoredActRow> =>
  Array.map(
    Option.match(Option.fromNullishOr(seenState(model)), { onNone: () => [], onSome: (seen) => previewLineUp(seen).acts }),
    ({ act, dice, applause, encore }) => ({
      act,
      values: Array.map(dice, (die) => die.value),
      applause,
      encore,
    }),
  );

const dice = (boxes: ReadonlyArray<string>, h: H): ReadonlyArray<Node> =>
  Array.map(boxes, (token, index) =>
    h.span
      .key(`${index}`)
      .children(
        token === "|"
          ? h.span.class("box-gap")
          : h.span.class(`box${token.includes("+") ? " box-more" : ""}${token.includes("↑") ? " box-high" : ""}`).children(token.slice(1, -1)),
      ),
  );

// A request as dice boxes: a box per die, [+] dashed for "or more", [↑] black for a High die.
export const boxesView = (request: Pick<Request, "need">, h: H): Node =>
  h.span
    .class("boxes")
    .attr("aria-label", `Dice boxes ${diceBoxes(request)}`)
    .children(...dice(diceBoxes(request).match(/\[[^\]]*\]|\|/g) ?? [], h));

// ------------------------------------------------------------------ the run line

const logButton = (model: Model, h: H): Node =>
  withTip(
    h,
    { title: "The run log", lines: ["Every event of the run in words, written from what the engine told."] },
    h.button
      .class("log-button")
      .attr("aria-pressed", model.logOpen ? "true" : "false")
      .on("click", Message.ToggledLog())
      .children("Log"),
    "",
    "below",
  );

const roundKind = (round: number, current: number): "past" | "current" | "regular" | "jury" | "academy" =>
  round < current ? "past" : round === current ? "current" : round === ROUNDS ? "academy" : Array.contains(JURY_ROUNDS, round) ? "jury" : "regular";

export const runLineView = (model: Model, h: H): Node => {
  const { round, cycle, encounter } = model.state;
  const inEncounter = hasEncounter(model);
  const rule = RULES[cycle.rule];
  const name = inEncounter ? (KIND_NAMES[encounter.kind] ?? encounter.kind) : "choose a performance";
  return h.header.class("run-strip").children(
    withTip(
      h,
      {
        title: `Round ${round} of ${ROUNDS}`,
        lines: [
          "Five regular rounds then a Jury, three times; the last Jury is the Academy.",
          `The Jury of round ${cycle.juryRound} sits under ${rule.name}: ${rule.description}`,
        ],
      },
      h.div.class("run-line").children(
        ...Array.makeBy(ROUNDS, (index) =>
          h.span
            .key(`${index}`)
            .class("run-marker")
            .children(roundMarker(h, roundKind(index + 1, round))),
        ),
      ),
      "run-line-tip",
    ),
    h.div
      .class("run-text")
      .children(
        h.p("Round ", h.strong(`${round}`), ` of ${ROUNDS}, ${name}`),
        h.p
          .class("run-sub")
          .children(
            `${cycle.jury === "academy" ? "The Academy" : `Jury of round ${cycle.juryRound}`}: ${rule.name}, ${rule.description.charAt(0).toLowerCase()}${rule.description.slice(1)}`,
          ),
      ),
    h.div.class("run-tools").children(
      withTip(
        h,
        { title: "Bouquets", lines: [`You hold ${model.state.bouquets} bouquets.`] },
        h.p.class("bouquets").children(bouquetGlyph(h, 26), h.span.class("bouquets-count").children(`${model.state.bouquets}`)),
        "",
        "below",
      ),
      logButton(model, h),
      withTip(
        h,
        { title: "Settings", lines: ["Sorting, dice shapes, sound and reduced motion."] },
        h.button
          .class("gear")
          .attrs({ "aria-label": "Settings", "aria-pressed": model.settingsOpen ? "true" : "false" })
          .on("click", Message.ClickedSettings())
          .children(gearGlyph(h)),
        "",
        "below",
      ),
    ),
  );
};

// ------------------------------------------------------------------ the performance line

// How each played request is marked.
// A ring around the dot when a request was fulfilled, and a badge at its top right: a star for Mastery, a Parasol for a ward, a cross for a failure.
const marksOf = (request: Request, h: H): { readonly ring: ReadonlyArray<Node>; readonly badge: ReadonlyArray<Node> } => {
  if (request.result === "fulfilled") return { ring: [ringMark(h, 58, COLOURS.green)], badge: request.via === "mastery" ? [starGlyph(h, 16)] : [] };
  if (request.result === "warded") return { ring: [], badge: [parasolGlyph(h, 18)] };
  if (request.result === "failed") return { ring: [], badge: [crossMark(h, 18)] };
  return { ring: [], badge: [] };
};

export const requestTip = (request: Request, turn: number) => ({
  title: `${REQUEST_NAMES[request.type]}, turn ${turn}`,
  lines: [
    `The crowd asks you to ${needText(request)}.`,
    `Fulfilled: ${bonusText(request.bonus)}. Failed: ${penaltyText(request)}.`,
    `Printed Mastery: ${masteryText(request) || "none"}.`,
    ...(request.result === undefined
      ? []
      : [
          `${request.result === "fulfilled" ? (request.via === "mastery" ? "Answered by Mastery" : request.via === "claque" ? "Answered by a Claque" : "Fulfilled") : request.result === "warded" ? "Warded by a Parasol" : "Failed"}.`,
        ]),
  ],
});

export const stars = (request: Request, h: H): Node =>
  h.span.class("request-stars").children(
    ...Array.map(request.mastery, (need, index) =>
      h.span
        .key(`${index}`)
        .class("request-mastery")
        .children(
          h.span.class("request-mastery-act").children(actName(need.act).replace(" of a kind", "s").replace("Straight of ", "S")),
          ...Array.makeBy(need.stars, (star) => h.span.key(`${star}`).children(starGlyph(h, 10))),
        ),
    ),
  );

// The six requests along a line, the current one open with its boxes, bonus, penalty and printed Mastery.
export const performanceLineView = (model: Model, h: H): Node => {
  const { encounter } = model.state;
  const shownTurn = model.shown.turn;
  const idle = isIdle(model);
  const seen = seenState(model);
  const met = idle && isPerforming(model) && seen !== undefined ? answersRequest(seen) : undefined;
  return h.section
    .class("performance")
    .attr("aria-label", "The crowd’s six requests")
    .children(
      h.div.class("performance-line"),
      ...Array.map(Array.take(encounter.requests, 6), (request, index) => {
        const turn = index + 1;
        const current = turn === shownTurn && isPerforming(model);
        const played = turn < shownTurn || (turn === shownTurn && !isPerforming(model) && encounter.requests[index]?.result !== undefined && idle);
        const marks = played ? marksOf(request, h) : { ring: [], badge: [] };
        return h.div
          .key(`${index}`)
          .class(`request${current ? " request-current" : ""}`)
          .children(
            withTip(
              h,
              requestTip(request, turn),
              h.div
                .class("request-body")
                .children(
                  h.div
                    .class("request-dot")
                    .children(
                      requestGlyph(h, request.type, current ? 30 : 24),
                      current
                        ? h.span
                            .class("request-ring")
                            .children(ringMark(h, 58, met === undefined ? COLOURS.grey : met ? COLOURS.green : COLOURS.red, met === undefined))
                        : marks.ring.length > 0 && h.span.class("request-ring").children(...marks.ring),
                      marks.badge.length > 0 && h.span.class("request-mark").children(...marks.badge),
                    ),
                  boxesView(request, h),
                  current && h.p.class("request-bonus").children(h.span.class("plus").children("+"), bonusText(request.bonus)),
                  current && h.p.class("request-penalty").children(penaltyText(request)),
                  stars(request, h),
                ),
              "request-tip",
              "below",
            ),
          );
      }),
    );
};

// ------------------------------------------------------------------ the tooltip of a hovered die

// The die under the pointer explains itself: its size and power, the face it shows, its traits and its faces.
export const dieTipView = (model: Model, h: H): Node =>
  pipe(
    model.hovered,
    Option.filter(() => isIdle(model)),
    Option.flatMap((id) =>
      pipe(
        Array.findFirst(model.state.pool, (die) => die.id === id),
        Option.flatMap((die) =>
          Option.map(
            Array.findFirst(shownDice(model), (spot) => spot.id === id),
            (spot) => ({ die, spot }),
          ),
        ),
      ),
    ),
    Option.match({
      onNone: () => null,
      onSome: ({ die, spot }) => {
        const size = Array.filter(die.faces, (face) => face.active).length;
        const face = die.faces[die.showing];
        const traits = [...(face?.traits ?? []), ...die.traits];
        const muted = face !== undefined && (model.state.encounter.mutedValues?.includes(face.value) ?? false);
        const hidden = Array.contains(model.state.encounter.hidden, die.id);
        return h.div
          .class("die-tip")
          .style({ left: `${spot.x + 46}px`, top: `${spot.y - 30}px` })
          .children(
            tipBody(
              h,
              {
                title: `Die ${die.id}: a D${size} showing ${hidden ? "?" : (face?.borrowed ?? face?.value ?? "?")}`,
                lines: [
                  `Power ${Math.max(0, (size - 4) / 2)}: each time it scores, its value times its power is added to its act's Applause.`,
                  `Faces: ${Array.map(
                    Array.filter(die.faces, (f) => f.active),
                    (f) => f.value,
                  ).join(" ")}.`,
                  ...(muted ? ["Muted: it adds nothing and triggers nothing."] : []),
                  ...Array.map(traits, (trait) => `${TRAIT_TEXT[trait]?.name ?? trait}: ${TRAIT_TEXT[trait]?.description ?? ""}`),
                  ...(size === 4 ? ["A D4 that decays is destroyed."] : []),
                ],
                keywords: ["Applause", ...(muted ? ["Muted"] : [])],
              },
              "tip-body tip-open",
            ),
          );
      },
    }),
  );

// ------------------------------------------------------------------ the Charms column

export const charmsView = (model: Model, h: H): Node => {
  const { charms } = model.state;
  const slots = charmSlotsOf(model.state);
  return h.section
    .class("charms")
    .attr("aria-label", "Charms")
    .children(
      ...Array.makeBy(slots, (slot) => {
        const stack = charms[slot];
        return stack === undefined
          ? h.div.key(`${slot}`).class("charm-slot charm-empty").children(h.span.class("charm-disc"))
          : (() => {
              const charm = charmByIdentifier(stack.id);
              const pops = Array.filter(model.charmPops, (pop) => pop.slot === slot);
              const triggered = Array.some(pops, (pop) => model.clock - pop.bornAt < CHARM_WIGGLE_MS);
              return h.div
                .key(`${slot}`)
                .class("charm-slot")
                .children(
                  ...Array.map(pops, (pop) => h.span.key(`pop-${pop.id}`).class(`pop pop-${pop.tone}`).children(pop.text)),
                  withTip(
                    h,
                    {
                      title: `${charm.name}${stack.copies > 1 ? ` ×${stack.copies}` : ""}`,
                      lines: [
                        charm.description,
                        `${charm.rarity}, base price ${charm.price}.`,
                        ...(stack.copies > 1 ? [`${stack.copies} copies stack in this slot.`] : []),
                      ],
                    },
                    h.span
                      .class(`charm-art${triggered ? " charm-trig" : ""}`)
                      .children(
                        charmRoundel(h, charm.id, charm.rarity, 48, charm.name),
                        stack.copies > 1 && h.span.class("charm-copies").children(`×${stack.copies}`),
                      ),
                    "",
                    "right",
                  ),
                );
            })();
      }),
    );
};

// ------------------------------------------------------------------ rerolls, wards, Tricks and Sleeves

const dots = (filled: number, total: number, h: H, colour: string): Node =>
  h.span
    .class("pips")
    .attr("aria-hidden", "true")
    .children(
      ...Array.makeBy(total, (index) =>
        h.span
          .key(`${index}`)
          .class(index < filled ? "pip pip-on" : "pip")
          .style({ background: index < filled ? colour : "transparent", borderColor: colour }),
      ),
    );

const isArmed = (model: Model, kind: "trick" | "alteration", slot: number): boolean =>
  Option.exists(model.armed, (armed) => armed.kind === kind && armed.slot === slot);

const trickView = (stack: TrickStack | null, slot: number, model: Model, h: H): Node => {
  if (stack === null) {
    return h.div.key(`${slot}`).class("trick trick-empty").children(h.span("Empty Trick slot"));
  }
  const trick = trickCatalogue[stack.id];
  const cost = trickCost(stack);
  const canUse = isIdle(model) && isPerforming(model);
  const armed = isArmed(model, "trick", slot);
  return h.div
    .key(`${slot}`)
    .class(`trick${armed ? " trick-armed" : ""}`)
    .children(
      withTip(
        h,
        {
          title: `${trick.name}${stack.copies > 1 ? ` ×${stack.copies}` : ""}`,
          lines: [
            trick.description,
            `Each further copy adds ${trick.perCopy} per use.`,
            `Strain ${stack.strain}: this use costs ${cost === 0 ? "nothing" : `${cost} bouquets`}, then Strain rises by one.`,
          ],
          keywords: ["Strain", "Trick"],
        },
        h.button
          .class("trick-button")
          .disabled(!canUse)
          .attrs({ "aria-pressed": armed ? "true" : "false", "aria-label": `${trick.name}, ${armed ? "armed" : "use it"}` })
          .on("click", Message.ArmedTrick({ slot }))
          .children(
            iconView(h, stack.id, 34, trick.name),
            h.span
              .class("trick-text")
              .children(
                h.span.class("trick-name").children(trick.name, stack.copies > 1 ? ` ×${stack.copies}` : ""),
                h.span.class("trick-strain").children("Strain ", dots(stack.strain, 3, h, COLOURS.ink), ` · ${cost === 0 ? "free" : `${cost} bouquets`}`),
              ),
          ),
        "",
        "left",
      ),
    );
};

const sleeveView = (held: SleeveItem | null, sleeve: number, model: Model, h: H): Node => {
  const side = sleeve === 0 ? "Left" : sleeve === 1 ? "Right" : `Sleeve ${sleeve + 1}`;
  if (held === null) {
    return h.div
      .key(`${sleeve}`)
      .class("sleeve sleeve-empty")
      .children(h.span(`${side} Sleeve, empty`));
  }
  const canUse = isIdle(model) && isPerforming(model);
  const text =
    held === "claque"
      ? { name: "Claque", description: "Makes the turn’s request count as fulfilled, whatever the roll. Unusable when Mastery already covers it." }
      : ALTERATION_TEXT[held];
  const armed = isArmed(model, "alteration", sleeve);
  return h.div
    .key(`${sleeve}`)
    .class(`sleeve${armed ? " sleeve-armed" : ""}`)
    .children(
      withTip(
        h,
        {
          title: text.name,
          lines: [text.description, held === "claque" ? "Used before committing." : "Used before committing: click it, then the dice to use it on."],
        },
        h.button
          .class("sleeve-button")
          .disabled(!canUse)
          .attr("aria-pressed", armed ? "true" : "false")
          .on("click", held === "claque" ? Message.ClickedUseClaque({ sleeve }) : Message.ArmedAlteration({ sleeve }))
          .children(
            iconView(h, held, 26, text.name),
            h.span.class("sleeve-text").children(h.span.class("sleeve-name").children(text.name), h.span.class("sleeve-side").children(`${side} Sleeve`)),
          ),
        "",
        "left",
      ),
    );
};

export const sideView = (model: Model, h: H): Node => {
  const { state, shown } = model;
  const total = Math.max(shown.rerolls, state.tuning.rerolls, shown.rerollsLeft);
  const chosen = model.selected.length;
  const canAct = isIdle(model) && isPerforming(model);
  return h.aside.class("side").children(
    withTip(
      h,
      { title: "Rerolls", lines: ["Rerolls are shared across the encounter’s turns. Choose dice, then reroll them."] },
      h.div
        .class("rerolls")
        .children(dots(shown.rerollsLeft, total, h, COLOURS.red), h.p.class("side-count").children(`${shown.rerollsLeft} of ${total} left`)),
      "",
      "left",
    ),
    h.button
      .class("reroll-disc")
      .disabled(!canAct || chosen === 0)
      .attr("aria-label", chosen === 0 ? "Reroll" : `Reroll ${chosen} dice`)
      .on("click", Message.ClickedReroll())
      .children(h.span("Reroll"), h.span.class("reroll-count").children(chosen === 0 ? "" : `${chosen}`)),
    withTip(
      h,
      { title: "Wards", lines: [`You hold ${state.parasols} ${state.parasols === 1 ? "Parasol" : "Parasols"}. Each wards one failed Heckle or Snub.`] },
      h.p.class("wards").children(parasolGlyph(h, 26), h.span.class("wards-count").children(`${state.parasols}`)),
      "",
      "left",
    ),
    h.div.class("tricks").children(...Array.map(state.tricks, (stack, slot) => trickView(stack, slot, model, h))),
    h.div.class("sleeves").children(...Array.map(state.sleeves, (held, sleeve) => sleeveView(held, sleeve, model, h))),
  );
};

// ------------------------------------------------------------------ score, programme and Commit

export const scoreView = (model: Model, h: H): Node => {
  const shownScore = Math.round(model.scoreCounter);
  const fill = model.shown.goal === 0 ? 0 : Math.min(1, model.scoreCounter / model.shown.goal);
  return h.section.class("score").children(
    h.p.class("score-number").children(`${shownScore.toLocaleString("en-US")}`),
    h.p.class("score-label").children("score"),
    h.div
      .class("goal-bar")
      .attrs({
        role: "progressbar",
        "aria-label": "Progress toward the goal",
        "aria-valuemin": "0",
        "aria-valuemax": `${model.shown.goal}`,
        "aria-valuenow": `${shownScore}`,
      })
      .children(
        h.div.class("goal-line"),
        h.div.class("goal-fill").style({ width: `${fill * 100}%` }),
        h.span.class("goal-knob").style({ left: `${fill * 100}%` }),
      ),
    h.p
      .class("goal-text")
      .children(
        h.span("Goal ", h.strong.class("goal-number").children(`${model.shown.goal.toLocaleString("en-US")}`)),
        h.span
          .class("goal-turn")
          .children(
            "Turn ",
            h.strong(`${model.shown.turn}`),
            ` of ${model.shown.turns} · Bounty `,
            bouquetGlyph(h, 15),
            h.strong(`${model.state.encounter.bounty}`),
          ),
      ),
  );
};

const actRowView = (row: ScoredActRow, index: number, lead: number | undefined, model: Model, h: H): Node =>
  h.li
    .key(`${index}`)
    .class(`act-row${lead === index && lead !== undefined ? " act-lead" : ""}`)
    .style({ borderLeftColor: ACT_COLOURS[index % ACT_COLOURS.length] ?? "#000" })
    .children(
      withTip(
        h,
        {
          title: actName(row.act),
          lines: [
            `Applause ${row.applause} × Encore ${row.encore}.`,
            `Mastery ${masteryStars(model.state, row.act as Parameters<typeof masteryStars>[1])} of 3 stars.`,
          ],
        },
        h.span
          .class("act-line")
          .children(
            h.span.class("act-name").children(actName(row.act)),
            h.span.class("act-dice").children(row.values.join(" ")),
            h.span.class("act-numbers").children(h.span.class("applause").children(`${row.applause}`), " × ", h.span.class("encore").children(`${row.encore}`)),
            h.span
              .class("act-stars")
              .children(
                ...Array.makeBy(3, (star) =>
                  h.span.key(`${star}`).children(starGlyph(h, 10, star < masteryStars(model.state, row.act as Parameters<typeof masteryStars>[1]))),
                ),
              ),
          ),
        "",
        "above",
      ),
    );

export const programmeView = (model: Model, h: H): Node => {
  const preview = showsPreview(model);
  const rows = preview ? previewRows(model) : model.cascade.acts;
  const seen = seenState(model);
  const lineUp = preview && seen !== undefined ? previewLineUp(seen) : undefined;
  const ensemble = lineUp === undefined ? Option.getOrUndefined(model.cascade.ensemble) : lineUp.ensemble;
  const eclat = lineUp === undefined ? Option.getOrUndefined(model.cascade.eclat) : lineUp.eclat;
  const total = lineUp === undefined ? Option.getOrUndefined(model.cascade.turnScore) : lineUp.score;
  const fit = isPerforming(model) && isIdle(model) ? Option.fromNullishOr(seen === undefined ? undefined : previewFit(seen)) : Option.none();
  const lead = lineUp === undefined ? Option.getOrUndefined(model.cascade.lead) : lineUp.lead;
  const request = currentRequest(model.state.encounter);
  return h.section
    .class("programme")
    .attr("aria-label", "The programme")
    .children(
      h.div
        .class("programme-sums")
        .children(
          withTip(
            h,
            { title: "Ensemble", lines: ["The number of acts in the line-up: the sum of the acts is multiplied by it."] },
            h.p.class("sum sum-ensemble").children(h.span.class("sum-sign").children("×"), "Ensemble ", h.strong(ensemble === undefined ? "–" : `${ensemble}`)),
            "",
            "above",
          ),
          withTip(
            h,
            { title: "Éclat", lines: ["The multiplier Charms and traits build over the turn, starting at ×1."] },
            h.p.class("sum sum-eclat").children(h.span.class("sum-sign").children("×"), "Éclat ", h.strong(eclat === undefined ? "–" : `${eclat}`)),
            "",
            "above",
          ),
          h.p.class("sum sum-total").children(h.span.class("sum-sign").children("="), total === undefined ? "" : h.strong(`${total.toLocaleString("en-US")}`)),
        ),
      Array.match(rows, {
        onEmpty: () => h.p.class("muted programme-empty").children(preview ? "No act in these dice." : "The dice are rolling."),
        onNonEmpty: (nonEmpty) =>
          h.ul
            .class(`acts${nonEmpty.length > 4 ? " acts-small" : ""}`)
            .children(...Array.map(nonEmpty, (row, index) => actRowView(row, index, lead, model, h))),
      }),
      Option.match(fit, {
        onNone: () => null,
        onSome: (offer) =>
          withTip(
            h,
            {
              title: offer.toRequest ? "Fit the request" : "Fit the highest score",
              lines: [
                offer.toRequest
                  ? `Switches to the best line-up that answers the request, which scores ${offer.lineUp.score}.`
                  : `Switches back to the line-up that scores most, ${offer.lineUp.score}.`,
              ],
              keywords: ["Fit"],
            },
            h.button
              .class("fit")
              .on("click", Message.ClickedFit({ toRequest: offer.toRequest }))
              .children(offer.toRequest ? `Fit the ${request === undefined ? "request" : REQUEST_NAMES[request.type]}` : "Fit the highest score"),
            "fit-tip",
            "above",
          ),
      }),
    );
};

export const commitView = (model: Model, h: H): Node => {
  const canAct = isIdle(model) && isPerforming(model);
  // While the turn is counted the button carries its running total, and says "this turn" under it.
  const told = Option.getOrUndefined(model.cascade.turnScore);
  const total = told === undefined ? undefined : rampedTotal(told, model.clock - Option.getOrElse(model.cascade.turnScoreAt, () => model.clock));
  const counting = total !== undefined && !canAct;
  return withTip(
    h,
    {
      title: "Commit",
      lines: ["Scores the line-up shown in the programme, resolves the turn’s request, and ends the turn."],
      keywords: ["Act", "Ensemble", "Éclat"],
    },
    h.button
      .class(`commit${counting ? " commit-counting" : ""}`)
      .disabled(!canAct)
      .attr("aria-label", counting ? `${total} this turn` : "Commit the line-up")
      .on("click", Message.ClickedCommit())
      .children(
        ...(counting
          ? [
              h.span
                .class("turn-total")
                .style({ fontSize: `${totalFontSize(total)}px` })
                .children(total.toLocaleString("en-US")),
              h.span.class("turn-total-label").children("this turn"),
            ]
          : ["Commit"]),
      ),
    "commit-tip",
    "left",
  );
};

// A long total shrinks to stay inside the button.
const totalFontSize = (total: number): number => {
  const length = total.toLocaleString("en-US").length;
  return length > 9 ? 17 : length > 7 ? 21 : length > 5 ? 27 : length > 3 ? 33 : 40;
};

// ------------------------------------------------------------------ choosing the dice for a Trick or an Alteration

const arrows = (count: number, glyph: string): string => glyph.repeat(count);

// The line across the top of the stage that says what to click, with the buttons the chosen Trick or Alteration still needs.
const armedHint = (model: Model, armed: Armed, h: H): Option.Option<Node> => {
  const cancel = h.button.class("mini").on("click", Message.Disarmed()).children("Cancel");
  const apply = h.button.class("mini mini-go").on("click", Message.AppliedArmed()).children("Apply");
  const said = (message: string, buttons: ReadonlyArray<Node> = []): Option.Option<Node> =>
    Option.some(
      h.div
        .class("armed-hint")
        .attr("aria-live", "polite")
        .children(h.span(message), ...buttons, cancel),
    );
  if (armed.kind === "alteration") {
    const held = model.state.sleeves[armed.slot];
    if (held === null || held === undefined || held === "claque") return Option.none();
    const { min, max } = alterationDice(held);
    return said(
      `${ALTERATION_TEXT[held].name}: click ${held === "transfer" ? "2 dice (the first receives)" : `up to ${max} ${max > 1 ? "dice" : "die"}`}. ${armed.picks.length} chosen.`,
      armed.picks.length >= min ? [apply] : [],
    );
  }
  const stack = model.state.tricks[armed.slot];
  if (stack === null || stack === undefined) return Option.none();
  const copies = stack.copies;
  switch (stack.id) {
    case "nudge":
      return armed.picks.length > 0 ? Option.none() : said("Nudge: click a die.");
    case "echo":
      return said(
        armed.picks.length === 0
          ? "Echo: click the source die."
          : `Echo: click ${copies > 1 ? `up to ${copies} target dice` : "the target die"}. ${armed.picks.length - 1} chosen.`,
        copies > 1 && armed.picks.length >= 2 ? [apply] : [],
      );
    case "exchange":
      return said(
        `Exchange: click two dice to swap${copies > 1 ? `, up to ${copies} swaps` : ""}. ${armed.picks.length} chosen.`,
        copies > 1 && armed.picks.length >= 2 && armed.picks.length % 2 === 0 ? [apply] : [],
      );
    case "whistle":
      return said("Whistle: shift the values named by this turn’s request.", [
        ...Array.makeBy(copies, (index) => copies - index).map((steps) =>
          h.button
            .key(`down-${steps}`)
            .class("mini mini-go")
            .on("click", Message.ChoseArmedDirection({ direction: "down", steps }))
            .children(`▼ ${steps > 1 ? `${steps} down` : "One down"}`),
        ),
        ...Array.makeBy(copies, (index) => index + 1).map((steps) =>
          h.button
            .key(`up-${steps}`)
            .class("mini mini-go")
            .on("click", Message.ChoseArmedDirection({ direction: "up", steps }))
            .children(`▲ ${steps > 1 ? `${steps} up` : "One up"}`),
        ),
      ]);
  }
};

// A Nudge's arrows and a cross just above the die chosen; a stack of copies adds longer steps.
const nudgeArrows = (model: Model, armed: Armed, h: H): Option.Option<Node> => {
  const stack = armed.kind === "trick" ? model.state.tricks[armed.slot] : undefined;
  const id = armed.picks[0];
  if (stack === null || stack === undefined || stack.id !== "nudge" || id === undefined) return Option.none();
  return pipe(
    Option.all({
      die: Array.findFirst(model.state.pool, (curio) => curio.id === id),
      spot: Array.findFirst(shownDice(model), (shown) => shown.id === id),
    }),
    Option.map(({ die, spot }) => {
      const current = die.faces[die.showing]?.borrowed ?? die.faces[die.showing]?.value ?? 0;
      const values = Array.filterMap(die.faces, (face) => (face.active ? Result.succeed(face.value) : Result.fail(undefined)));
      const can = (up: boolean): boolean => values.some((value) => (up ? value > current : value < current));
      const button = (direction: "up" | "down", steps: number): Node =>
        h.button
          .key(`${direction}-${steps}`)
          .class("nudge-button")
          .disabled(!can(direction === "up"))
          .attr("aria-label", `${direction === "up" ? "Higher" : "Lower"} by ${steps}`)
          .on("click", Message.ChoseArmedDirection({ direction, steps }))
          .children(arrows(steps, direction === "up" ? "▲" : "▼"));
      return h.div
        .class("nudge-arrows")
        .attrs({ role: "group", "aria-label": "Nudge the die" })
        .style({ left: `${spot.x}px`, top: `${spot.y - NUDGE_RISE}px` })
        .children(
          ...Array.makeBy(stack.copies, (index) => button("down", stack.copies - index)),
          ...Array.makeBy(stack.copies, (index) => button("up", index + 1)),
          h.button.key("cancel").class("nudge-button nudge-cancel").attr("aria-label", "Cancel").on("click", Message.Disarmed()).children("✕"),
        );
    }),
  );
};

export const armedView = (model: Model, h: H): Node =>
  pipe(
    model.armed,
    Option.filter(() => isPerforming(model)),
    Option.match({
      onNone: () => null,
      onSome: (armed) =>
        h.div.class("armed").children(
          Option.getOrElse(armedHint(model, armed, h), () => null),
          Option.getOrElse(nudgeArrows(model, armed, h), () => null),
        ),
    }),
  );

// A line under the stage for what a refused action says; a hovered die explains itself in a tooltip.
export const hintView = (model: Model, h: H): Node =>
  h.p
    .class("hint")
    .attr("aria-live", "polite")
    .children(Option.getOrElse(model.rejection, () => ""));
