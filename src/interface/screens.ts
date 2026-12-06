// The screens around the encounter: the title, the round choice, the cleared bill, the shop, the ending, and the run log.
// Each is a pure function of the Model; what the engine's state says is shown, and every rule stays in the engine.

import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import { SortableList, type SortableListAnnouncement, SortableListEvents } from "@effect/ui-kit";
import { Array, Option, pipe, Result } from "effect";

import {
  type BillLine,
  CYCLE_LENGTH,
  charmByIdentifier,
  charmSlotsOf,
  favourCatalogue,
  type Offer,
  PATRONAGES,
  type PatronageIdentifier,
  ROUNDS,
  RULES,
  type RunState,
  refreshCost,
  type Shop,
  SPECTACLES,
  type SpectacleIdentifier,
  sellValue,
  skipPayout,
  trickCatalogue,
  type Ware,
  warePrice,
} from "../engine";
import { bouquetGlyph, COLOURS, parasolGlyph, requestGlyph } from "./glyphs";
import { charmRoundel, iconView, isIconName } from "./icons";
import { Message } from "./message";
import type { Model } from "./model";
import { isIdle } from "./playback";
import { boxesView, requestTip, stars } from "./regions";
import { ALTERATION_TEXT, actName, KIND_NAMES } from "./text";
import { withTip } from "./tooltip";

type H = Html.H<Message>;
type Node = View.Input<Message>;

const KIND_COLOURS: Readonly<Record<string, string>> = {
  matinee: COLOURS.yellow,
  soiree: COLOURS.red,
  gala: COLOURS.blue,
  jury: COLOURS.ink,
  academy: COLOURS.ink,
};

const bouquets = (count: number, h: H, size = 18): Node => h.span.class("with-glyph").children(bouquetGlyph(h, size), h.strong(`${count}`));

const pill = (label: string, message: Message, h: H, options: { readonly disabled?: boolean; readonly className?: string } = {}): Node =>
  h.button
    .class(options.className ?? "pill")
    .disabled(options.disabled === true)
    .on("click", message)
    .children(label);

// ------------------------------------------------------------------ the title and its curtain

// Two panels that part when the run starts and close when it ends.
export const curtainView = (model: Model, h: H): Node => {
  const closed = !model.started || model.state.phase.kind === "defeat";
  return h.div
    .class(closed ? "curtain curtain-closed" : "curtain curtain-open")
    .attr("aria-hidden", "true")
    .children(h.div.class("curtain-panel curtain-left"), h.div.class("curtain-panel curtain-right"));
};

export const titleView = (model: Model, h: H): Node =>
  h.div.class("title-screen").children(
    h.h1.class("title-name").children("Curios"),
    h.p.class("title-line").children("A dice revue in eighteen rounds"),
    h.div.class("title-buttons").children(
      Option.isSome(model.saved) && pill("Continue the run", Message.ClickedContinue(), h, { className: "big-pill" }),
      pill(Option.isSome(model.saved) ? "Start a new run" : "Raise the curtain", Message.ClickedRaiseCurtain(), h, {
        className: Option.isSome(model.saved) ? "big-pill big-pill-ghost" : "big-pill",
      }),
    ),
    h.p.class("title-seed").children(`Seed ${model.state.seed}`),
    h.div.class("title-art").children(h.div.class("art-yellow"), h.div.class("art-blue"), h.div.class("art-red"), h.div.class("art-triangle")),
  );

// ------------------------------------------------------------------ the round choice

const withArticle = (name: string): string => (name.startsWith("The ") ? name : `the ${name}`);

const offerRow = (model: Model, offer: Offer, index: number, h: H): Node => {
  const name = KIND_NAMES[offer.kind] ?? offer.kind;
  const colour = KIND_COLOURS[offer.kind] ?? COLOURS.ink;
  const rule = offer.rule === undefined ? undefined : RULES[offer.rule];
  return h.section
    .key(`${index}`)
    .class("offer-row")
    .attr("aria-label", name)
    .children(
      h.div
        .class("offer-disc")
        .style({ background: colour, color: offer.kind === "matinee" ? COLOURS.ink : COLOURS.paper })
        .children(name),
      h.div
        .class("offer-facts")
        .children(
          h.span("Goal ", h.strong.class("offer-goal").children(offer.goal.toLocaleString("en-US"))),
          h.span.class("offer-bounty").children("Bounty ", bouquets(offer.bounty, h, 16)),
          rule !== undefined && h.span.class("offer-rule").children(`${rule.name}: ${rule.description}`),
        ),
      h.div.class("offer-line").children(
        h.div.class("offer-rail"),
        ...Array.map(offer.requests, (request, at) =>
          h.div
            .key(`${at}`)
            .class("offer-request")
            .children(
              withTip(
                h,
                requestTip(request, at + 1),
                h.div.class("offer-request-body").children(requestGlyph(h, request.type, 24), boxesView(request, h), stars(request, h)),
                "",
                index === 0 ? "below" : "above",
              ),
            ),
        ),
      ),
      h.button
        .class("perform")
        .disabled(!isIdle(model))
        .on("click", Message.ClickedOffer({ index }))
        .children(h.strong("Perform"), " ", h.span(withArticle(name))),
    );
};

export const roundChoiceView = (model: Model, h: H): Node => {
  const { phase, round, cycle } = model.state;
  if (phase.kind !== "roundChoice") return null;
  const rule = RULES[cycle.rule];
  const isJury = phase.offers.length === 1 && (phase.offers[0]?.kind === "jury" || phase.offers[0]?.kind === "academy");
  const count = phase.offers.length;
  return h.div.class("round-choice").children(
    h.h2
      .class("screen-title")
      .children(
        isJury ? `Round ${round}: ${cycle.jury === "academy" ? "the Academy" : "the Jury"}` : `Round ${round}: ${count === 3 ? "three" : "two"} performances`,
      ),
    h.p
      .class("screen-sub")
      .children(
        `Cycle ${cycle.number} ends at round ${cycle.juryRound} with ${cycle.jury === "academy" ? "the Academy" : "the Jury"}: ${rule.name}, ${rule.description.charAt(0).toLowerCase()}${rule.description.slice(1)}`,
      ),
    h.p.class("round-legend").children("Requests read as dice boxes; a dashed [+] means “or more”. Under each: the Mastery it prints."),
    h.div.class("offers").children(...Array.map(phase.offers, (offer, index) => offerRow(model, offer, index, h))),
    phase.favour !== undefined &&
      h.section
        .class("favour-row")
        .attr("aria-label", "Skip the round")
        .children(
          h.span.class("favour-disc").children("Skip"),
          h.p
            .class("favour-text")
            .children(
              h.strong(`Favour: ${favourCatalogue[phase.favour].name}. `),
              favourCatalogue[phase.favour].description,
              h.span.class("muted").children(" Skipping forgoes the bounty and the shop."),
            ),
          h.button
            .class("perform perform-skip")
            .disabled(!isIdle(model))
            .on("click", Message.ClickedSkipRound())
            .children(h.strong("Skip"), h.span("for the Favour")),
        ),
  );
};

// ------------------------------------------------------------------ the cleared bill

const billLabel = (line: BillLine, state: RunState): string => {
  switch (line.source) {
    case "bounty":
      return `Bounty for ${withArticle(KIND_NAMES[state.encounter.kind] ?? state.encounter.kind)}`;
    case "bow":
      return "Bow, for the turns left";
    case "ovation":
      return "Ovation";
    case "momentum":
      return "Momentum";
    case "charm":
      return line.charm === undefined ? "A Charm" : charmByIdentifier(line.charm).name;
    case "skipShop":
      return "Skipping the shop";
    case "spectacle":
      return "A Spectacle";
    case "sale":
      return "A sale";
  }
};

export const clearedView = (model: Model, h: H): Node => {
  const { phase } = model.state;
  if (phase.kind !== "cleared") return null;
  const { bill } = phase;
  const payout = skipPayout(model.state);
  const word = model.state.encounter.bowed === true ? "The curtain falls early: a Bow." : "The performance is won.";
  return h.div.class("cleared").children(
    h.h2.class("screen-title").children("Encounter cleared"),
    h.p
      .class("screen-sub")
      .children(`${word} ${model.state.encounter.score.toLocaleString("en-US")} against a goal of ${model.state.encounter.goal.toLocaleString("en-US")}.`),
    h.table
      .class("bill")
      .attr("aria-label", "The bill")
      .children(
        h.tbody(
          ...Array.map(bill.lines, (line, index) =>
            h.tr.key(`${index}`).children(h.td(billLabel(line, model.state)), h.td.class("bill-amount").children(bouquets(line.bouquets, h, 16))),
          ),
          h.tr.class("bill-total").children(h.td("Total"), h.td.class("bill-amount").children(bouquets(bill.total, h, 18))),
        ),
      ),
    h.p.class("bill-held").children("You hold ", bouquets(model.state.bouquets, h, 18), "."),
    h.div.class("cleared-buttons").children(
      withTip(
        h,
        { title: "Enter the shop", lines: ["Six wares at most, one of them at half price. Leaving a shop you have seen pays nothing."] },
        pill("Enter the shop", Message.ClickedToShop(), h, { className: "big-pill" }),
        "",
        "above",
      ),
      withTip(
        h,
        {
          title: "Skip the shop",
          lines: [`Goes straight to the next round and pays 2 bouquets per full 6 held, at most 12: ${payout} now.`, "A decision made before looking."],
          keywords: ["Bouquets"],
        },
        h.button
          .class("big-pill big-pill-ghost")
          .disabled(!isIdle(model))
          .on("click", Message.ClickedSkipShop())
          .children("Skip the shop ", h.span.class("payout").children(`+${payout}`)),
        "",
        "above",
      ),
    ),
  );
};

// ------------------------------------------------------------------ the shop

interface WareText {
  readonly kind: string;
  readonly name: string;
  readonly description: string;
}

const wareText = (ware: Ware): WareText => {
  switch (ware.kind) {
    case "charm": {
      const charm = charmByIdentifier(ware.id);
      return { kind: `Charm, ${charm.rarity}`, name: charm.name, description: charm.description };
    }
    case "alteration":
      return {
        kind: "Alteration",
        name: ALTERATION_TEXT[ware.id as keyof typeof ALTERATION_TEXT].name,
        description: ALTERATION_TEXT[ware.id as keyof typeof ALTERATION_TEXT].description,
      };
    case "level":
      return { kind: "Act level", name: "An act level", description: `Reveals ${ware.options?.length ?? 3} acts and raises one by a level.` };
    case "spectacle":
      return { kind: "Spectacle", name: SPECTACLES[ware.id as SpectacleIdentifier].name, description: SPECTACLES[ware.id as SpectacleIdentifier].description };
    case "patronage":
      return { kind: "Patronage", name: PATRONAGES[ware.id as PatronageIdentifier].name, description: PATRONAGES[ware.id as PatronageIdentifier].description };
  }
};

const isShopBusy = (model: Model): boolean => !isIdle(model) || Option.isSome(model.shopChoice);

const buyButtons = (model: Model, shop: Shop, ware: Ware, index: number, price: number, h: H): ReadonlyArray<Node> => {
  const { state } = model;
  const busy = isShopBusy(model);
  const affordable = state.bouquets >= price && !busy;
  if (ware.kind === "level") {
    return Array.map(ware.options ?? [], (act) =>
      h.button
        .key(act)
        .class("buy buy-small")
        .disabled(!affordable)
        .on("click", Message.ClickedBuy({ ware: index, act }))
        .children(actName(act)),
    );
  }
  const slots = charmSlotsOf(state);
  const needsSlot = ware.kind === "charm" && !state.charms.some((stack) => stack.id === ware.id) && state.charms.length >= slots;
  const message = needsSlot
    ? Message.WantedShopChoice({ ware: index, need: "replaceCharm" })
    : ware.kind === "spectacle" && ware.id === "twins"
      ? Message.WantedShopChoice({ ware: index, need: "copyDie" })
      : Message.ClickedBuy({ ware: index });
  return [
    h.button
      .class("buy")
      .disabled(!affordable || (ware.kind === "alteration" && !state.sleeves.includes(null)))
      .on("click", message)
      .children(needsSlot || (ware.kind === "spectacle" && ware.id === "twins") ? "Choose…" : "Buy"),
    ...(shop.reserved === index || state.charms.some((stack) => stack.id === "nestEgg")
      ? ware.kind === "patronage"
        ? []
        : [
            h.button
              .class("reserve")
              .disabled(busy)
              .on("click", Message.ClickedReserve({ ware: index }))
              .children(shop.reserved === index ? "Unreserve" : "Reserve"),
          ]
      : []),
  ];
};

// The picture of a ware: a Charm's roundel, an Alteration's diamond, and one glyph each for the rest.
const wareGlyph = (ware: Ware, h: H): Node => {
  switch (ware.kind) {
    case "charm":
      return charmRoundel(h, ware.id, charmByIdentifier(ware.id).rarity, 54, charmByIdentifier(ware.id).name);
    case "alteration":
      return isIconName(ware.id) ? iconView(h, ware.id, 40, wareText(ware).name) : null;
    case "level":
      return iconView(h, "level", 40, "An act level");
    case "spectacle":
      return isIconName(ware.id) ? iconView(h, ware.id, 40, wareText(ware).name) : null;
    case "patronage":
      return iconView(h, "patronage", 42, "Patronage");
  }
};

const wareView = (model: Model, shop: Shop, ware: Ware, index: number, h: H): Node => {
  const { state } = model;
  const text = wareText(ware);
  const price = warePrice(state, shop, ware);
  const held = ware.kind === "charm" ? state.charms.find((stack) => stack.id === ware.id) : undefined;
  const list = held === undefined ? ware.price : ware.price * (held.copies + 1);
  const struck = ware.daily || (ware.kind === "charm" && shop.freeCharms > 0);
  const reserved = shop.reserved === index;
  const tip = {
    title: text.name,
    lines: [
      text.kind,
      text.description,
      ...(held === undefined ? [] : [`You hold ${held.copies}: buying makes a stack of ${held.copies + 1}.`]),
      ...(ware.daily ? ["The product of the day, at half price."] : []),
    ],
  };
  return h.article
    .key(`${index}`)
    .class(`ware ware-${ware.kind}${ware.sold ? " ware-sold" : ""}`)
    .attr("aria-label", text.name)
    .children(
      withTip(
        h,
        tip,
        h.span
          .class(`ware-glyph${reserved ? " ware-reserved" : ""}`)
          .children(wareGlyph(ware, h), held !== undefined && !ware.sold && h.span.class("stack-badge").children(`×${held.copies + 1}`)),
        "",
        "above",
      ),
      h.div
        .class("ware-body")
        .children(
          withTip(
            h,
            tip,
            h.h3
              .class("ware-name")
              .children(
                h.span.class(ware.daily && !ware.sold ? "ware-daily" : "").children(text.name),
                ware.sold
                  ? h.span.class("ware-price").children("Sold")
                  : h.span
                      .class("ware-price")
                      .children(struck && list !== price && h.s.class("ware-was").children(`${list}`), price === 0 && struck ? "free" : bouquets(price, h, 15)),
              ),
            "",
            "above",
          ),
          h.p.class("ware-text").children(text.description),
          ware.kind === "patronage" && !ware.sold && h.p.class("ware-note").children("Stays until bought or the Jury."),
          !ware.sold &&
            h.div.class("ware-buy").children(...buyButtons(model, shop, ware, index, price, h), reserved && h.span.class("ware-note").children("reserved")),
        ),
    );
};

// One line of the shop for each kind of ware, in this order, as on a staff.
const SHOP_ROWS: ReadonlyArray<{ readonly kind: Ware["kind"]; readonly label: string }> = [
  { kind: "charm", label: "Charms" },
  { kind: "alteration", label: "Alteration" },
  { kind: "level", label: "Act level" },
  { kind: "spectacle", label: "Spectacle" },
  { kind: "patronage", label: "Patronage" },
];

// What a purchase still needs: the Charm stack to replace, or the die to copy and the die to discard.
const choiceBand = (model: Model, h: H): Node =>
  pipe(
    model.shopChoice,
    Option.match({
      onNone: () => null,
      onSome: (choice) => {
        const title =
          choice.need === "replaceCharm"
            ? "Replace which Charm? Its copies are lost."
            : choice.need === "copyDie"
              ? "Copy which die?"
              : "The pool is full: discard which die for the copy?";
        const options =
          choice.need === "replaceCharm"
            ? Array.map(model.state.charms, (stack, slot) =>
                h.button
                  .key(`${slot}`)
                  .class("pill")
                  .on("click", Message.ClickedBuy({ ware: choice.ware, replaceCharm: slot }))
                  .children(`${charmByIdentifier(stack.id).name}${stack.copies > 1 ? ` ×${stack.copies}` : ""}`),
              )
            : Array.map(model.state.pool, (die) => {
                const size = Array.filter(die.faces, (face) => face.active).length;
                const value = die.faces[die.showing]?.borrowed ?? die.faces[die.showing]?.value ?? 0;
                const full = model.state.pool.length >= model.state.tuning.poolLimit;
                const onClick =
                  choice.need === "copyDie"
                    ? full
                      ? Message.WantedShopChoice({ ware: choice.ware, need: "discardDie", copy: die.id })
                      : Message.ClickedBuy({ ware: choice.ware, copy: die.id })
                    : Message.ClickedBuy({ ware: choice.ware, copy: choice.copy ?? 0, discard: die.id });
                return h.button.key(`${die.id}`).class("pill").on("click", onClick).children(`D${size} showing ${value}`);
              });
        return h.div
          .class("shop-choice")
          .attrs({ role: "group", "aria-label": title })
          .children(
            h.p.class("shop-choice-title").children(title),
            h.div.class("band-buttons").children(...options, h.button.class("pill").on("click", Message.DroppedShopChoice()).children("Cancel")),
          );
      },
    }),
  );

// Turns a SortableList announcement into plain words for the live region.
const charmMoveStatus = (announcement: SortableListAnnouncement | undefined): string => {
  if (announcement === undefined) return "";
  const name = charmByIdentifier(announcement.id).name;
  switch (announcement._tag) {
    case "PickedUp":
      return `Picked up ${name}, position ${announcement.position} of ${announcement.count}. Use left and right arrows to move, Space or Enter to drop, Escape to cancel.`;
    case "Moved":
      return `${name}, position ${announcement.position} of ${announcement.count}.`;
    case "Dropped":
      return `Dropped ${name} at position ${announcement.position} of ${announcement.count}.`;
    case "Cancelled":
      return `Cancelled moving ${name}, returned to position ${announcement.position} of ${announcement.count}.`;
  }
};

// The Charms the player holds, reordered by dragging: their order is the order they trigger in.
const heldCharms = (model: Model, h: H): Node => {
  const { state } = model;
  const slots = charmSlotsOf(state);
  return h.section
    .class("held")
    .attr("aria-label", "Your Charms")
    .children(
      h.p
        .class("held-title")
        .children(`Your Charms (${state.charms.length} of ${slots})`, h.span.class("muted").children(" — drag to reorder, they trigger left to right")),
      SortableList(h, {
        props: {
          items: Array.map(state.charms, (stack) => stack.id),
          disabled: isShopBusy(model),
          orientation: "horizontal",
        },
        onEmit: SortableListEvents.match({
          Reordered: ({ from, to }) => Message.MovedCharm({ from, to }),
        }),
        view: (sortableList) =>
          h.div.children(
            sortableList.list(
              h.div
                .class("held-charms")
                .attr("aria-label", "Your Charms")
                .children(
                  ...Array.makeBy(slots, (slot) => {
                    const stack = state.charms[slot];
                    if (stack === undefined)
                      return h.div
                        .key(`empty-${slot}`)
                        .class("held-charm held-empty")
                        .children(h.span.class("held-hole"), h.span.class("sr-only").children("empty"));
                    const charm = charmByIdentifier(stack.id);
                    return sortableList.item({
                      id: stack.id,
                      element: h.div
                        .key(stack.id)
                        .class("held-charm")
                        .children(
                          withTip(
                            h,
                            {
                              title: `${charm.name}${stack.copies > 1 ? ` ×${stack.copies}` : ""}`,
                              lines: [
                                charm.description,
                                `${charm.rarity}, base price ${charm.price}.`,
                                `Sells for half a copy's price, each: ${sellValue(state, stack.id, stack.copies)}.`,
                              ],
                            },
                            sortableList.handle({
                              id: stack.id,
                              element: h.button
                                .class("held-art")
                                .attr("aria-label", `Reorder ${charm.name}`)
                                .children(
                                  charmRoundel(h, charm.id, charm.rarity, 40, charm.name),
                                  stack.copies > 1 && h.span.class("stack-badge").children(`×${stack.copies}`),
                                ),
                            }),
                            "",
                            "above",
                          ),
                          h.button
                            .class("sell")
                            .disabled(isShopBusy(model))
                            .on("click", Message.ClickedSell({ slot }))
                            .children(`Sell ${sellValue(state, stack.id, stack.copies)}`),
                        ),
                    });
                  }),
                ),
            ),
            sortableList.status(h.span.class("sr-only")).children(charmMoveStatus(sortableList.announcement)),
          ),
      }),
    );
};

// What the player holds besides Charms, in a column beside the lines of the shop.
const holdings = (model: Model, h: H): Node => {
  const { state } = model;
  return h.section
    .class("holdings")
    .attr("aria-label", "What you hold")
    .children(
      h.p.class("held-title").children("Tricks"),
      ...Array.map(state.tricks, (stack, slot) =>
        stack === null
          ? h.p.key(`trick-${slot}`).class("muted holding").children("Empty Trick slot")
          : h.p
              .key(`trick-${slot}`)
              .class("holding")
              .children(
                iconView(h, stack.id, 18, trickCatalogue[stack.id].name),
                `${trickCatalogue[stack.id].name}${stack.copies > 1 ? ` ×${stack.copies}` : ""}, Strain ${stack.strain}`,
              ),
      ),
      h.p.class("held-title").children("Sleeves"),
      ...Array.map(state.sleeves, (item, slot) =>
        item === null
          ? h.p.key(`sleeve-${slot}`).class("muted holding").children("Empty Sleeve")
          : h.p
              .key(`sleeve-${slot}`)
              .class("holding")
              .children(iconView(h, item, 18, item), item === "claque" ? "Claque" : ALTERATION_TEXT[item].name),
      ),
      h.p.class("holding").children(parasolGlyph(h, 20), `${state.parasols} ${state.parasols === 1 ? "Parasol" : "Parasols"}`),
      state.patronages.length > 0 && h.p.class("held-title").children("Patronages"),
      ...Array.map(state.patronages, (id) =>
        h.p
          .key(id)
          .class("holding")
          .children(iconView(h, "patronage", 18, "Patronage"), PATRONAGES[id].name),
      ),
    );
};

const shopRow = (model: Model, shop: Shop, row: (typeof SHOP_ROWS)[number], h: H): Node => {
  const wares = Array.filterMap(shop.wares, (ware, index) =>
    ware.kind === row.kind ? Result.succeed(wareView(model, shop, ware, index, h)) : Result.fail(undefined),
  );
  return h.div
    .key(row.kind)
    .class(`shop-row shop-row-${row.kind}`)
    .children(
      h.p.class("row-label").children(row.label),
      h.div.class("row-line").children(
        ...Array.match(wares, {
          onEmpty: () => [h.p.class("row-empty muted").children(row.kind === "patronage" ? "Nothing this cycle: bought, or none left" : "Nothing this visit")],
          onNonEmpty: (nonEmpty) => nonEmpty,
        }),
      ),
    );
};

export const shopView = (model: Model, h: H): Node => {
  const { phase, round } = model.state;
  if (phase.kind !== "shop") return null;
  const { shop } = phase;
  const cost = refreshCost(model.state, shop);
  const next = round + 1;
  const perks = [
    shop.freeCharms > 0 ? `${shop.freeCharms === 1 ? "one Charm is" : `${shop.freeCharms} Charms are`} free` : "",
    shop.freeRefresh ? "refreshes are free" : "",
  ].filter((text) => text !== "");
  return h.div.class("shop").children(
    h.div.class("shop-head").children(
      h.div(
        h.h2.class("screen-title").children("The shop"),
        h.p.class("screen-sub").children(`Between round ${round} and round ${next}${perks.length === 0 ? "" : `. A Favour applies: ${perks.join(" and ")}`}.`),
      ),
      h.p
        .class("shop-held")
        .children(
          bouquetGlyph(h, 40),
          h.span.class("shop-held-count").children(`${model.state.bouquets}`),
          h.span.class("shop-held-label").children("bouquets to spend"),
        ),
      withTip(
        h,
        { title: "Refresh", lines: [`New wares and a new product of the day for ${cost} bouquets. The Patronage stays.`], keywords: ["Bouquets"] },
        h.button
          .class("disc disc-red")
          .attr("aria-label", cost === 0 ? "Refresh, free" : `Refresh ${cost}`)
          .disabled(isShopBusy(model) || model.state.bouquets < cost)
          .on("click", Message.ClickedRefresh())
          .children(h.span("Refresh"), h.small(cost === 0 ? "free" : `${cost} bouquets`)),
        "refresh-tip",
        "below",
      ),
    ),
    h.div.class("shop-board").children(...Array.map(SHOP_ROWS, (row) => shopRow(model, shop, row, h))),
    h.div.class("shop-aside").children(heldCharms(model, h), holdings(model, h)),
    choiceBand(model, h),
    h.button
      .class("disc disc-black disc-leave")
      .attr("aria-label", "Leave the shop")
      .disabled(isShopBusy(model))
      .on("click", Message.ClickedLeaveShop())
      .children(h.span("Leave the shop"), h.small(next % CYCLE_LENGTH === 0 ? (next === ROUNDS ? "the Academy" : "the Jury sits") : `for round ${next}`)),
  );
};

// ------------------------------------------------------------------ the ending

export const endView = (model: Model, h: H): Node => {
  const { phase } = model.state;
  if (phase.kind !== "defeat" && phase.kind !== "victory") return null;
  const won = phase.kind === "victory";
  const { encounter, round } = model.state;
  const why =
    phase.kind === "defeat"
      ? phase.reason === "goalMissed"
        ? `The goal of ${encounter.goal.toLocaleString("en-US")} was not reached in ${encounter.turns} turns, with ${encounter.score.toLocaleString("en-US")}.`
        : "The dice pool is empty: no die is left to roll."
      : "The Academy applauds.";
  return h.div
    .class("ending")
    .attr("role", "status")
    .children(
      h.h2.class("ending-title").children(won ? "Victory" : "Defeat"),
      h.p.class("ending-why").children(why),
      h.p
        .class("ending-facts")
        .children(
          `Round ${round} of 18 · ${model.state.pool.length} ${model.state.pool.length === 1 ? "die" : "dice"} · ${model.state.charms.length} ${model.state.charms.length === 1 ? "Charm" : "Charms"}`,
        ),
      pill("New run", Message.ClickedNewRun(), h, { className: "big-pill" }),
    );
};

// ------------------------------------------------------------------ the settings

const SETTING_TEXT: ReadonlyArray<{
  readonly setting: "sortDice" | "flatDice" | "muted" | "reducedMotion";
  readonly label: string;
  readonly on: string;
  readonly off: string;
}> = [
  { setting: "sortDice", label: "Sort the dice", on: "into one row for each act, half a second after they settle", off: "they stay where they land" },
  { setting: "flatDice", label: "Dice as", on: "flat coloured shapes", off: "solids" },
  { setting: "muted", label: "Sound", on: "muted", off: "on" },
  { setting: "reducedMotion", label: "Motion", on: "reduced: everything happens at once", off: "full" },
];

export const settingsView = (model: Model, h: H): Node =>
  model.settingsOpen &&
  h.aside
    .class("settings")
    .attrs({ role: "group", "aria-label": "Settings" })
    .children(
      h.p.class("held-title").children("Settings"),
      ...Array.map(SETTING_TEXT, ({ setting, label, on, off }) =>
        h.button
          .key(setting)
          .class("setting")
          .attr("aria-pressed", model.settings[setting] ? "true" : "false")
          .on("click", Message.ToggledSetting({ setting }))
          .children(h.span.class("setting-label").children(label), h.span.class("setting-value").children(model.settings[setting] ? on : off)),
      ),
    );

// ------------------------------------------------------------------ the run log

export const logView = (model: Model, h: H): Node =>
  model.logOpen &&
  h.aside
    .class("log")
    .attrs({ role: "log", "aria-label": "The run log" })
    .children(
      h.p.class("held-title").children("The run log"),
      h.ol
        .class("log-lines")
        .children(...Array.map(Array.takeRight(model.log, 60), (line, index) => h.li.key(`${model.log.length - 60 + index}-${line}`).children(line))),
    );
