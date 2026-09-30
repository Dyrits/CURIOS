# Ticket 19 encounter screen done, 20 next

Prepared 2026-09-30 17:58 Europe/Paris.

Supersedes: [2026-09-30-1744-ticket-18-balance-bot.md](2026-09-30-1744-ticket-18-balance-bot.md).

## Resume here

`/implement` on `main`, tickets in order, boxes checked, a handoff per ticket. Done and checked: 01 to 19. Next: **20** (run screens), then **21** (settings, sound and save), then `/code-review-and-refactor` on the whole run. 935 tests pass, typecheck clean.

Ticket 19 (the interface, `src/interface/`): `regions.ts` (run line, performance line, Charms column, side column with rerolls, wards, Tricks and Sleeves, score, programme, Fit, Commit, hovered-die tooltip), `glyphs.ts` (SVG glyphs), `text.ts` (names, descriptions and keyword definitions), `tooltip.ts` (`withTip`, `tipBody`), `stage.ts` (`arrange`, `shownAt`: dice slide into act rows 500 ms after settling), `view.ts` (bands: choices with die consequences, Bow and Curtain call with what each pays, shop and cleared placeholders), CSS on a fixed 1280 by 720 frame. Notes and limits are at the bottom of ticket 19.

## How to look at it

Headless Chrome drives the running app for screenshots: `npx vite src/interface --port 5199`, then a small CDP script (the one used here was in `/tmp/cdp/shot.mjs`, not committed: it launches Chrome with `--remote-debugging-port`, evaluates JS, and calls `Page.captureScreenshot`). V11's screens are in `prototypes/curios/curios.v11.prototype.html` (click "Raise the curtain", then "Perform"). Foldkit help: https://foldkit.dev/ai/overview, `llms.txt`, pages as Markdown by appending `.md`; Scene tests use `foldkit/scene` (`scene`, `given`, `expect`, `role`, `text`, `click`).

## Ticket 20 notes

- Screens to build: round choice (offers with goal, bounty, six requests by type with full text on hover, the Favour skip, the Jury and its rule), the cleared bill and Skip the shop with its payout, the shop (wares, prices, product of the day in yellow with the full price struck, stack previews, refresh cost, what the player holds, Charms reordered by drag through `moveCharm`), defeat and victory, the curtain, a run log written from events, and a static build that plays a full run. The current round-choice, cleared and shop views are placeholder bands in `view.ts` over the stage.
- The engine gives what the screens need: `RunState.phase` (`roundChoice`, `bowChoice`, `cleared` with `bill`, `shop`, `victory`, `defeat`), `warePrice`, `refreshCost`, `sellValue`. A query for the Skip payout is not public yet; add one rather than recomputing it in the interface.

## Facts a fresh agent would not guess

- Stage by path, never `git add -A`; `.claude/` is ignored. Interface tests use seeds 6 (Momentum first turn), 4 (defeat) and 10 (clear); helpers are in `tests/interface/support.ts`.
- Ticket 08's two "to confirm" inferences remain unconfirmed by the user.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. No `gh`; no draft PR.

## Suggested skills

test-driven-development, codebase-design; the Foldkit skills if installed; code-review-and-refactor at the end; unslop for prose.
