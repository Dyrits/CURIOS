# The frame fits the window and the dice are real solids

Prepared 2026-10-01 07:22 Europe/Paris.

Supersedes: [2026-10-01-0052-review-and-refactor.md](2026-10-01-0052-review-and-refactor.md), whose "Next" list still stands apart from what this one did.

## Resume here

The user asked why V11 (`prototypes/curios/curios.v11.prototype.html`) looked better than the real build: it filled the window and its dice were 3D solids. Both gaps are closed in two commits on `main`, not pushed yet unless the commit log says otherwise: `ee61425` (window fit) and `390511c` (solid dice). 1052 tests pass, typecheck clean. The causes were mine: the build was a fixed 1280 × 720 box, and "solids" meant tinted 2D silhouettes with facet lines.

## What changed

- **Window fit** (`src/interface/viewport.ts`): the Model holds `viewport` (width, height, pixel ratio) from a `ResizedWindow` message fed by a `resize` subscription in `update.ts`, and `Flags` carries the initial size. `.screen` is now fixed and centred; `.frame` gets `transform: scale(min(w/1280, h/720))`. The stage canvas is sized to `canvasSize` (scale × pixel ratio, capped at 4) and its shapes sit in a scaling `Canvas.Group`; pointer coordinates are divided back to stage units in `view.ts` (`stageView`). `modelForSeed` and `restoredModel` take a viewport, default `designViewport` (1280 × 720 at ratio 1), so every older test is unchanged.
- **Solid dice**: `src/interface/solids.ts` is pure geometry (the five solids ported from the prototype, rotations, projection with the prototype's tilt and light, and a 2 × 2 singular decomposition). `src/interface/solid-dice.ts` draws a die: each visible facet is two nested `Canvas.Group`s (turn, then stretch, then turn) because Foldkit's canvas has no skew, gradient or clip. Orientation is a pure function of the clock: the landing facet and the tumble axis come from a hash of die id and `thrownAt`, the spin from `angle - fromAngle`, so no Model field was added. `stage-shapes.ts` dispatches on `settings.flatDice`; the flat path is the old drawing, with its tints removed. `shownAt` in `stage.ts` now also returns `height` (the hop), used for shadows. Dice draw back to front by `y`. Selected is a red floor ellipse and a lift, hovered blue, lit yellow and grown 14%.
- `FONT` moved to `glyphs.ts`.

## Facts a fresh agent would not guess

- The prototype shows the front facet and the one *below* it, not the top: its tilt does that, and the port matches it. Do not "fix" it without asking.
- Foldkit's `Canvas.Group` order is translate, rotate, scale; effect 4's `Array.filterMap` takes a `Result`, not an `Option`.
- A headless check works with Chrome: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless=new --remote-debugging-port=…` plus a small CDP script over Node's global `WebSocket` (scratch scripts lived in `/tmp/cdp`, not kept). Vite on port 5199 was already taken by another process, so use another port. localStorage holds a saved run, so clear it between navigations.
- Verified by eye in Chrome: the title and encounter at 1920 × 1080 and 1000 × 900, clicks on a scaled stage select the right die, all five sizes and the trait materials in a throwaway gallery (deleted), tumble, selected, lit, flat mode. **Not verified**: the shop's Charm drag and drop under a scaled frame (Foldkit's `DragAndDrop` reads pointer positions; if the drag preview drifts, divide by the scale), and hover tooltips on dice near the stage edges at odd scales.
- Not mine, left uncommitted: `.gitignore`, `CLAUDE.md` and `documentation/agents/ai-tooling.md` changed on disk during the session. Stage by path, never `git add -A`.

## Open points

- Polish worth a look by the user: solid dice are drawn at half-size 28 (the prototype uses 24); a D4's numerals are small; faces have no gradient (a two-tone mix stands in) and a Wild face is concentric colour bands instead of the prototype's diagonal gradient; steel hatching and the glass highlight were left out.
- Sorted rows and the aside column were laid out for 76 px squares; the solids fit them but a denser layout (the prototype's 88 × 70 floor spacing) is possible.
- Everything under "Next" in the previous handoff still stands: publishing to `backlog/core-gameplay/` on the user's word, the open decisions (ticket 08, scoring-order rulings, V11 versus ledger differences), the deferred Standards items, the wrappers and the mobile layout.

## Suggested skills

`code-review-and-refactor` over the two commits (fixed point `097890d`); `run` for a visual check; `to-tickets` only if the user asks to publish; `unslop` for prose.
