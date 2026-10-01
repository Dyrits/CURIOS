// The screens around the encounter: the title, the round choice, the cleared bill, the shop, the ending, and the run log.
// Each is a pure function of the Model; what the engine's state says is shown, and every rule stays in the engine.

import { DragAndDrop } from "@foldkit/ui";
import { Array, Option, pipe, Result } from "effect";
import type { Html, HtmlBuilder } from "foldkit/html";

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

type H = HtmlBuilder<Message>;

const KIND_COLOURS: Readonly<Record<string, string>> = {
  matinee: COLOURS.yellow,
  soiree: COLOURS.red,
  gala: COLOURS.blue,
  jury: COLOURS.ink,
  academy: COLOURS.ink,
};

const bouquets = (count: number, h: H, size = 18): Html => h.span([h.Class("with-glyph")], [bouquetGlyph(h, size), h.strong([], [`${count}`])]);

const pill = (label: string, message: Message, h: H, options: { readonly disabled?: boolean; readonly className?: string } = {}): Html =>
  h.button([h.Class(options.className ?? "pill"), h.Disabled(options.disabled === true), h.OnClick(message)], [label]);

// ------------------------------------------------------------------ the title and its curtain

// Two panels that part when the run starts and close when it ends.
export const curtainView = (model: Model, h: H): Html => {
  const closed = !model.started || model.state.phase.kind === "defeat";
  return h.div(
    [h.Class(closed ? "curtain curtain-closed" : "curtain curtain-open"), h.AriaHidden(true)],
    [h.div([h.Class("curtain-panel curtain-left")]), h.div([h.Class("curtain-panel curtain-right")])],
  );
};

export const titleView = (model: Model, h: H): Html =>
  h.div(
    [h.Class("title-screen")],
    [
      h.h1([h.Class("title-name")], ["Curios"]),
      h.p([h.Class("title-line")], ["A dice revue in eighteen rounds"]),
      h.div(
        [h.Class("title-buttons")],
        [
          ...(Option.isSome(model.saved) ? [pill("Continue the run", Message.ClickedContinue(), h, { className: "big-pill" })] : []),
          pill(Option.isSome(model.saved) ? "Start a new run" : "Raise the curtain", Message.ClickedRaiseCurtain(), h, {
            className: Option.isSome(model.saved) ? "big-pill big-pill-ghost" : "big-pill",
          }),
        ],
      ),
      h.p([h.Class("title-seed")], [`Seed ${model.state.seed}`]),
      h.div(
        [h.Class("title-art")],
        [h.div([h.Class("art-yellow")]), h.div([h.Class("art-blue")]), h.div([h.Class("art-red")]), h.div([h.Class("art-triangle")])],
      ),
    ],
  );

// ------------------------------------------------------------------ the round choice

const offerRow = (model: Model, offer: Offer, index: number, h: H): Html => {
  const name = KIND_NAMES[offer.kind] ?? offer.kind;
  const colour = KIND_COLOURS[offer.kind] ?? COLOURS.ink;
  const rule = offer.rule === undefined ? undefined : RULES[offer.rule];
  return h.keyed("section")(
    `${index}`,
    [h.Class("offer-row"), h.AriaLabel(name)],
    [
      h.div([h.Class("offer-disc"), h.Style({ background: colour, color: offer.kind === "matinee" ? COLOURS.ink : COLOURS.paper })], [name]),
      h.div(
        [h.Class("offer-facts")],
        [
          h.span([], ["Goal ", h.strong([h.Class("offer-goal")], [offer.goal.toLocaleString("en-US")])]),
          h.span([h.Class("offer-bounty")], ["Bounty ", bouquets(offer.bounty, h, 16)]),
          ...(rule === undefined ? [] : [h.span([h.Class("offer-rule")], [`${rule.name}: ${rule.description}`])]),
        ],
      ),
      h.div(
        [h.Class("offer-line")],
        [
          h.div([h.Class("offer-rail")]),
          ...Array.map(offer.requests, (request, at) =>
            h.keyed("div")(
              `${at}`,
              [h.Class("offer-request")],
              [
                withTip(
                  h,
                  requestTip(request, at + 1),
                  h.div([h.Class("offer-request-body")], [requestGlyph(h, request.type, 24), boxesView(request, h), stars(request, h)]),
                  "",
                  index === 0 ? "below" : "above",
                ),
              ],
            ),
          ),
        ],
      ),
      h.button(
        [h.Class("perform"), h.Disabled(!isIdle(model)), h.OnClick(Message.ClickedOffer({ index }))],
        [h.strong([], ["Perform"]), h.span([], [`the ${name}`])],
      ),
    ],
  );
};

export const roundChoiceView = (model: Model, h: H): Html => {
  const { phase, round, cycle } = model.state;
  if (phase.kind !== "roundChoice") return h.empty;
  const rule = RULES[cycle.rule];
  const isJury = phase.offers.length === 1 && (phase.offers[0]?.kind === "jury" || phase.offers[0]?.kind === "academy");
  const count = phase.offers.length;
  return h.div(
    [h.Class("round-choice")],
    [
      h.h2(
        [h.Class("screen-title")],
        [isJury ? `Round ${round}: ${cycle.jury === "academy" ? "the Academy" : "the Jury"}` : `Round ${round}: ${count === 3 ? "three" : "two"} performances`],
      ),
      h.p(
        [h.Class("screen-sub")],
        [
          `Cycle ${cycle.number} ends at round ${cycle.juryRound} with ${cycle.jury === "academy" ? "the Academy" : "the Jury"}: ${rule.name}, ${rule.description.charAt(0).toLowerCase()}${rule.description.slice(1)}`,
        ],
      ),
      h.p([h.Class("round-legend")], ["Requests read as dice boxes; a dashed [+] means “or more”. Under each: the Mastery it prints."]),
      h.div(
        [h.Class("offers")],
        Array.map(phase.offers, (offer, index) => offerRow(model, offer, index, h)),
      ),
      ...(phase.favour === undefined
        ? []
        : [
            h.section(
              [h.Class("favour-row"), h.AriaLabel("Skip the round")],
              [
                h.span([h.Class("favour-disc")], ["Skip"]),
                h.p(
                  [h.Class("favour-text")],
                  [
                    h.strong([], [`Favour: ${favourCatalogue[phase.favour].name}. `]),
                    favourCatalogue[phase.favour].description,
                    h.span([h.Class("muted")], [" Skipping forgoes the bounty and the shop."]),
                  ],
                ),
                h.button(
                  [h.Class("perform perform-skip"), h.Disabled(!isIdle(model)), h.OnClick(Message.ClickedSkipRound())],
                  [h.strong([], ["Skip"]), h.span([], ["for the Favour"])],
                ),
              ],
            ),
          ]),
    ],
  );
};

// ------------------------------------------------------------------ the cleared bill

const billLabel = (line: BillLine, state: RunState): string => {
  switch (line.source) {
    case "bounty":
      return `Bounty for the ${KIND_NAMES[state.encounter.kind] ?? state.encounter.kind}`;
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

export const clearedView = (model: Model, h: H): Html => {
  const { phase } = model.state;
  if (phase.kind !== "cleared") return h.empty;
  const { bill } = phase;
  const payout = skipPayout(model.state);
  const word = model.state.encounter.bowed === true ? "The curtain falls early: a Bow." : "The performance is won.";
  return h.div(
    [h.Class("cleared")],
    [
      h.h2([h.Class("screen-title")], ["Encounter cleared"]),
      h.p(
        [h.Class("screen-sub")],
        [`${word} ${model.state.encounter.score.toLocaleString("en-US")} against a goal of ${model.state.encounter.goal.toLocaleString("en-US")}.`],
      ),
      h.table(
        [h.Class("bill"), h.AriaLabel("The bill")],
        [
          h.tbody(
            [],
            [
              ...Array.map(bill.lines, (line, index) =>
                h.keyed("tr")(`${index}`, [], [h.td([], [billLabel(line, model.state)]), h.td([h.Class("bill-amount")], [bouquets(line.bouquets, h, 16)])]),
              ),
              h.tr([h.Class("bill-total")], [h.td([], ["Total"]), h.td([h.Class("bill-amount")], [bouquets(bill.total, h, 18)])]),
            ],
          ),
        ],
      ),
      h.p([h.Class("bill-held")], ["You hold ", bouquets(model.state.bouquets, h, 18), "."]),
      h.div(
        [h.Class("cleared-buttons")],
        [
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
            h.button(
              [h.Class("big-pill big-pill-ghost"), h.Disabled(!isIdle(model)), h.OnClick(Message.ClickedSkipShop())],
              ["Skip the shop ", h.span([h.Class("payout")], [`+${payout}`])],
            ),
            "",
            "above",
          ),
        ],
      ),
    ],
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

const buyButtons = (model: Model, shop: Shop, ware: Ware, index: number, price: number, h: H): ReadonlyArray<Html> => {
  const { state } = model;
  const affordable = state.bouquets >= price && isIdle(model);
  if (ware.kind === "level") {
    return Array.map(ware.options ?? [], (act) =>
      h.keyed("button")(act, [h.Class("buy buy-small"), h.Disabled(!affordable), h.OnClick(Message.ClickedBuy({ ware: index, act }))], [actName(act)]),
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
    h.button(
      [h.Class("buy"), h.Disabled(!affordable || (ware.kind === "alteration" && !state.sleeves.includes(null))), h.OnClick(message)],
      [needsSlot || (ware.kind === "spectacle" && ware.id === "twins") ? "Choose…" : "Buy"],
    ),
    ...(shop.reserved === index || state.charms.some((stack) => stack.id === "nestEgg")
      ? ware.kind === "patronage"
        ? []
        : [h.button([h.Class("reserve"), h.OnClick(Message.ClickedReserve({ ware: index }))], [shop.reserved === index ? "Unreserve" : "Reserve"])]
      : []),
  ];
};

// The picture of a ware: a Charm's roundel, an Alteration's diamond, and one glyph each for the rest.
const wareGlyph = (ware: Ware, h: H): Html => {
  switch (ware.kind) {
    case "charm":
      return charmRoundel(h, ware.id, charmByIdentifier(ware.id).rarity, 54, charmByIdentifier(ware.id).name);
    case "alteration":
      return isIconName(ware.id) ? iconView(h, ware.id, 40, wareText(ware).name) : h.empty;
    case "level":
      return iconView(h, "level", 40, "An act level");
    case "spectacle":
      return isIconName(ware.id) ? iconView(h, ware.id, 40, wareText(ware).name) : h.empty;
    case "patronage":
      return iconView(h, "patronage", 42, "Patronage");
  }
};

const wareView = (model: Model, shop: Shop, ware: Ware, index: number, h: H): Html => {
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
  return h.keyed("article")(
    `${index}`,
    [h.Class(`ware ware-${ware.kind}${ware.sold ? " ware-sold" : ""}`), h.AriaLabel(text.name)],
    [
      withTip(
        h,
        tip,
        h.span(
          [h.Class(`ware-glyph${reserved ? " ware-reserved" : ""}`)],
          [wareGlyph(ware, h), ...(held === undefined || ware.sold ? [] : [h.span([h.Class("stack-badge")], [`×${held.copies + 1}`])])],
        ),
        "",
        "above",
      ),
      h.div(
        [h.Class("ware-body")],
        [
          withTip(
            h,
            tip,
            h.h3(
              [h.Class("ware-name")],
              [
                h.span([h.Class(ware.daily && !ware.sold ? "ware-daily" : "")], [text.name]),
                ware.sold
                  ? h.span([h.Class("ware-price")], ["Sold"])
                  : h.span(
                      [h.Class("ware-price")],
                      [...(struck && list !== price ? [h.s([h.Class("ware-was")], [`${list}`])] : []), price === 0 && struck ? "free" : bouquets(price, h, 15)],
                    ),
              ],
            ),
            "",
            "above",
          ),
          h.p([h.Class("ware-text")], [text.description]),
          ...(ware.kind === "patronage" && !ware.sold ? [h.p([h.Class("ware-note")], ["Stays until bought or the Jury."])] : []),
          ...(ware.sold
            ? []
            : [
                h.div(
                  [h.Class("ware-buy")],
                  [...buyButtons(model, shop, ware, index, price, h), ...(reserved ? [h.span([h.Class("ware-note")], ["reserved"])] : [])],
                ),
              ]),
        ],
      ),
    ],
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
const choiceBand = (model: Model, h: H): Html =>
  pipe(
    model.shopChoice,
    Option.match({
      onNone: () => h.empty,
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
                h.keyed("button")(
                  `${slot}`,
                  [h.Class("pill"), h.OnClick(Message.ClickedBuy({ ware: choice.ware, replaceCharm: slot }))],
                  [`${charmByIdentifier(stack.id).name}${stack.copies > 1 ? ` ×${stack.copies}` : ""}`],
                ),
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
                return h.keyed("button")(`${die.id}`, [h.Class("pill"), h.OnClick(onClick)], [`D${size} showing ${value}`]);
              });
        return h.div(
          [h.Class("shop-choice"), h.Role("group"), h.AriaLabel(title)],
          [
            h.p([h.Class("shop-choice-title")], [title]),
            h.div([h.Class("band-buttons")], [...options, h.button([h.Class("pill"), h.OnClick(Message.DroppedShopChoice())], ["Cancel"])]),
          ],
        );
      },
    }),
  );

// The Charms the player holds, reordered by dragging: their order is the order they trigger in.
const heldCharms = (model: Model, h: H): Html => {
  const { state, dragAndDrop } = model;
  const slots = charmSlotsOf(state);
  const ghost = DragAndDrop.ghostStyle(dragAndDrop);
  return h.section(
    [h.Class("held"), h.AriaLabel("Your Charms")],
    [
      h.p(
        [h.Class("held-title")],
        [`Your Charms (${state.charms.length} of ${slots})`, h.span([h.Class("muted")], [" — drag to reorder, they trigger left to right"])],
      ),
      h.div(
        [h.Class("held-charms"), ...DragAndDrop.droppable("charms", "Your Charms")],
        Array.makeBy(slots, (slot) => {
          const stack = state.charms[slot];
          if (stack === undefined)
            return h.keyed("div")(
              `empty-${slot}`,
              [h.Class("held-charm held-empty")],
              [h.span([h.Class("held-hole")], []), h.span([h.Class("sr-only")], ["empty"])],
            );
          const charm = charmByIdentifier(stack.id);
          return h.keyed("div")(
            stack.id,
            [
              h.Class("held-charm"),
              ...DragAndDrop.sortable(stack.id),
              ...DragAndDrop.draggable(
                {
                  model: dragAndDrop,
                  toParentMessage: (message) => Message.GotDragAndDropMessage({ message }),
                  itemId: stack.id,
                  containerId: "charms",
                  index: slot,
                },
                h,
              ),
            ],
            [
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
                h.span(
                  [h.Class("held-art")],
                  [
                    charmRoundel(h, charm.id, charm.rarity, 40, charm.name),
                    ...(stack.copies > 1 ? [h.span([h.Class("stack-badge")], [`×${stack.copies}`])] : []),
                  ],
                ),
                "",
                "above",
              ),
              h.button(
                [h.Class("sell"), h.Disabled(!isIdle(model)), h.OnClick(Message.ClickedSell({ slot }))],
                [`Sell ${sellValue(state, stack.id, stack.copies)}`],
              ),
            ],
          );
        }),
      ),
      ...Option.match(ghost, {
        onNone: () => [],
        onSome: (style) => [h.div([h.Class("ghost"), h.Style(style)], ["Charm"])],
      }),
    ],
  );
};

// What the player holds besides Charms, in a column beside the lines of the shop.
const holdings = (model: Model, h: H): Html => {
  const { state } = model;
  return h.section(
    [h.Class("holdings"), h.AriaLabel("What you hold")],
    [
      h.p([h.Class("held-title")], ["Tricks"]),
      ...Array.map(state.tricks, (stack, slot) =>
        stack === null
          ? h.keyed("p")(`${slot}`, [h.Class("muted holding")], ["Empty Trick slot"])
          : h.keyed("p")(
              `${slot}`,
              [h.Class("holding")],
              [
                iconView(h, stack.id, 18, trickCatalogue[stack.id].name),
                `${trickCatalogue[stack.id].name}${stack.copies > 1 ? ` ×${stack.copies}` : ""}, Strain ${stack.strain}`,
              ],
            ),
      ),
      h.p([h.Class("held-title")], ["Sleeves"]),
      ...Array.map(state.sleeves, (item, slot) =>
        item === null
          ? h.keyed("p")(`${slot}`, [h.Class("muted holding")], ["Empty Sleeve"])
          : h.keyed("p")(`${slot}`, [h.Class("holding")], [iconView(h, item, 18, item), item === "claque" ? "Claque" : ALTERATION_TEXT[item].name]),
      ),
      h.p([h.Class("holding")], [parasolGlyph(h, 20), `${state.parasols} ${state.parasols === 1 ? "Parasol" : "Parasols"}`]),
      ...(state.patronages.length === 0
        ? []
        : [
            h.p([h.Class("held-title")], ["Patronages"]),
            ...Array.map(state.patronages, (id) => h.keyed("p")(id, [h.Class("holding")], [iconView(h, "patronage", 18, "Patronage"), PATRONAGES[id].name])),
          ]),
    ],
  );
};

const shopRow = (model: Model, shop: Shop, row: (typeof SHOP_ROWS)[number], h: H): Html => {
  const wares = Array.filterMap(shop.wares, (ware, index) =>
    ware.kind === row.kind ? Result.succeed(wareView(model, shop, ware, index, h)) : Result.fail(undefined),
  );
  return h.keyed("div")(
    row.kind,
    [h.Class(`shop-row shop-row-${row.kind}`)],
    [
      h.p([h.Class("row-label")], [row.label]),
      h.div(
        [h.Class("row-line")],
        Array.match(wares, {
          onEmpty: () => [h.p([h.Class("row-empty muted")], [row.kind === "patronage" ? "Nothing this cycle: bought, or none left" : "Nothing this visit"])],
          onNonEmpty: (nonEmpty) => nonEmpty,
        }),
      ),
    ],
  );
};

export const shopView = (model: Model, h: H): Html => {
  const { phase, round } = model.state;
  if (phase.kind !== "shop") return h.empty;
  const { shop } = phase;
  const cost = refreshCost(model.state, shop);
  const next = round + 1;
  const perks = [
    shop.freeCharms > 0 ? `${shop.freeCharms === 1 ? "one Charm is" : `${shop.freeCharms} Charms are`} free` : "",
    shop.freeRefresh ? "refreshes are free" : "",
  ].filter((text) => text !== "");
  return h.div(
    [h.Class("shop")],
    [
      h.div(
        [h.Class("shop-head")],
        [
          h.div(
            [],
            [
              h.h2([h.Class("screen-title")], ["The shop"]),
              h.p(
                [h.Class("screen-sub")],
                [`Between round ${round} and round ${next}${perks.length === 0 ? "" : `. A Favour applies: ${perks.join(" and ")}`}.`],
              ),
            ],
          ),
          h.p(
            [h.Class("shop-held")],
            [
              bouquetGlyph(h, 40),
              h.span([h.Class("shop-held-count")], [`${model.state.bouquets}`]),
              h.span([h.Class("shop-held-label")], ["bouquets to spend"]),
            ],
          ),
          withTip(
            h,
            { title: "Refresh", lines: [`New wares and a new product of the day for ${cost} bouquets. The Patronage stays.`], keywords: ["Bouquets"] },
            h.button(
              [
                h.Class("disc disc-red"),
                h.AriaLabel(cost === 0 ? "Refresh, free" : `Refresh ${cost}`),
                h.Disabled(!isIdle(model) || model.state.bouquets < cost),
                h.OnClick(Message.ClickedRefresh()),
              ],
              [h.span([], ["Refresh"]), h.small([], [cost === 0 ? "free" : `${cost} bouquets`])],
            ),
            "refresh-tip",
            "below",
          ),
        ],
      ),
      h.div(
        [h.Class("shop-board")],
        Array.map(SHOP_ROWS, (row) => shopRow(model, shop, row, h)),
      ),
      h.div([h.Class("shop-aside")], [heldCharms(model, h), holdings(model, h)]),
      choiceBand(model, h),
      h.button(
        [h.Class("disc disc-black disc-leave"), h.AriaLabel("Leave the shop"), h.Disabled(!isIdle(model)), h.OnClick(Message.ClickedLeaveShop())],
        [h.span([], ["Leave the shop"]), h.small([], [next % CYCLE_LENGTH === 0 ? (next === ROUNDS ? "the Academy" : "the Jury sits") : `for round ${next}`])],
      ),
    ],
  );
};

// ------------------------------------------------------------------ the ending

export const endView = (model: Model, h: H): Html => {
  const { phase } = model.state;
  if (phase.kind !== "defeat" && phase.kind !== "victory") return h.empty;
  const won = phase.kind === "victory";
  const { encounter, round } = model.state;
  const why =
    phase.kind === "defeat"
      ? phase.reason === "goalMissed"
        ? `The goal of ${encounter.goal.toLocaleString("en-US")} was not reached in ${encounter.turns} turns, with ${encounter.score.toLocaleString("en-US")}.`
        : "The dice pool is empty: no die is left to roll."
      : "The Academy applauds.";
  return h.div(
    [h.Class("ending"), h.Role("status")],
    [
      h.h2([h.Class("ending-title")], [won ? "Victory" : "Defeat"]),
      h.p([h.Class("ending-why")], [why]),
      h.p(
        [h.Class("ending-facts")],
        [
          `Round ${round} of 18 · ${model.state.pool.length} ${model.state.pool.length === 1 ? "die" : "dice"} · ${model.state.charms.length} ${model.state.charms.length === 1 ? "Charm" : "Charms"}`,
        ],
      ),
      pill("New run", Message.ClickedNewRun(), h, { className: "big-pill" }),
    ],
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

export const settingsView = (model: Model, h: H): Html =>
  model.settingsOpen
    ? h.aside(
        [h.Class("settings"), h.Role("group"), h.AriaLabel("Settings")],
        [
          h.p([h.Class("held-title")], ["Settings"]),
          ...Array.map(SETTING_TEXT, ({ setting, label, on, off }) =>
            h.keyed("button")(
              setting,
              [h.Class("setting"), h.AriaPressed(model.settings[setting] ? "true" : "false"), h.OnClick(Message.ToggledSetting({ setting }))],
              [h.span([h.Class("setting-label")], [label]), h.span([h.Class("setting-value")], [model.settings[setting] ? on : off])],
            ),
          ),
        ],
      )
    : h.empty;

// ------------------------------------------------------------------ the run log

export const logView = (model: Model, h: H): Html =>
  model.logOpen
    ? h.aside(
        [h.Class("log"), h.Role("log"), h.AriaLabel("The run log")],
        [
          h.p([h.Class("held-title")], ["The run log"]),
          h.ol(
            [h.Class("log-lines")],
            Array.map(Array.takeRight(model.log, 60), (line, index) => h.keyed("li")(`${model.log.length - 60 + index}-${line}`, [], [line])),
          ),
        ],
      )
    : h.empty;
