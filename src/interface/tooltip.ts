// Tooltips: every element that has something to say wraps itself in one.
// The keywords a tooltip names are defined at its bottom, under a rule, so a rule is learned where it is met.

import { Array } from "effect";
import type { Html, HtmlBuilder } from "foldkit/html";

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
export const tipBody = (h: HtmlBuilder<Message>, tip: Tip, className = "tip-body"): Html => {
  const keywords = tip.keywords ?? namedKeywords([tip.title, ...tip.lines]);
  return h.div(
    [h.Class(className), h.Role("tooltip")],
    [
      h.p([h.Class("tip-title")], [tip.title]),
      ...Array.map(tip.lines, (line) => h.p([h.Class("tip-line")], [line])),
      ...(Array.isReadonlyArrayNonEmpty(keywords)
        ? [
            h.dl(
              [h.Class("tip-keywords")],
              Array.flatMap(keywords, (keyword) => [h.dt([], [keyword]), h.dd([], [KEYWORDS[keyword] ?? ""])]),
            ),
          ]
        : []),
    ],
  );
};

// Wraps an element so that hovering or focusing it shows a tooltip beside it.
export const withTip = (h: HtmlBuilder<Message>, tip: Tip, child: Html, className = "", side: "below" | "above" | "left" | "right" = "below"): Html =>
  h.div([h.Class(`tip tip-${side} ${className}`.trim()), h.Tabindex(0)], [child, tipBody(h, tip)]);
