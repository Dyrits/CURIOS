// Tooltips: every element that has something to say wraps itself in one.
// The keywords a tooltip names are defined at its bottom, under a rule, so a rule is learned where it is met.

import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import { Array } from "effect";

import type { Message } from "./message";
import { KEYWORDS } from "./text";

interface Tip {
  readonly title: string;
  // Paragraphs of the tooltip.
  readonly lines: ReadonlyArray<string>;
  // The keywords its lines name.
  readonly keywords?: ReadonlyArray<string>;
}

// The keywords a text names, found by looking for them in the tooltip's own words.
const namedKeywords = (texts: ReadonlyArray<string>): ReadonlyArray<string> =>
  Array.filter(Object.keys(KEYWORDS), (keyword) => Array.some(texts, (text) => text.toLowerCase().includes(keyword.toLowerCase())));

// The body of a tooltip: its title, its lines, and the keywords it names defined beneath.
export const tipBody = (h: Html.H<Message>, tip: Tip, className = "tip-body"): View.Input<Message> => {
  const keywords = tip.keywords ?? namedKeywords([tip.title, ...tip.lines]);
  return h.div
    .class(className)
    .attr("role", "tooltip")
    .children(
      h.p.class("tip-title").children(tip.title),
      ...Array.map(tip.lines, (line) => h.p.class("tip-line").children(line)),
      Array.isReadonlyArrayNonEmpty(keywords) &&
        h.dl.class("tip-keywords").children(...Array.flatMap(keywords, (keyword) => [h.dt(keyword), h.dd(KEYWORDS[keyword] ?? "")])),
    );
};

// Wraps an element so that hovering or focusing it shows a tooltip beside it.
export const withTip = (
  h: Html.H<Message>,
  tip: Tip,
  child: View.Input<Message>,
  className = "",
  side: "below" | "above" | "left" | "right" = "below",
): View.Input<Message> => h.div.class(`tip tip-${side} ${className}`.trim()).attr("tabindex", "0").children(child, tipBody(h, tip));
