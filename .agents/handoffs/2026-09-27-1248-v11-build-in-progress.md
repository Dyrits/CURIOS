# V11 build in progress: the page is done, the bot and the docs are not

Prepared 2026-09-27 12:48 Europe/Paris.

Supersedes: [2026-09-27-1219-v10-built-interface-polish.md](2026-09-27-1219-v10-built-interface-polish.md), whose "wait for the V10 playtest" is done.

## Resume here

The user's V10 playtest is recorded, grilled and committed (`c625cd8`):

- Feedback: the "Playtest feedback" section of the [V10 findings](../../.refinement/core-gameplay/v10/FINDINGS.md).
- Rules: round 32 of [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md). It is the spec for V11.

[curios.v11.prototype.html](../../prototypes/curios/curios.v11.prototype.html) is copied from V10 and has every round 32 change to the page:

- Tuning `goalScale: 3, priceScale: 2`, plus a Price scale control in the Tuning tab. The goal scale was 2, raised to 3 after the user's first V11 play (round 32, answer 16): more balanced, the economy harder, still a little easy.
- Trial layout (round 32, answer 18): `#charmArea` is a far-left column (180 × 360; `CHARM_X` is 24 and `CHARM_Y(i)` a function; cards are a grid with the icon left of the name). `#stage` and `#hint` start at x 190, 840 wide, with `SW = 840`. `#scoreCol` is the bottom-left strip (545 × 148) with a horizontal goal bar at y 100. `stampKey` was removed. Checked in `/tmp/v10/shots/v11-swap.png`; the walkthroughs were not rerun after this layout.
- `#overlay.band` runs from y 204, 366 tall, and stops above the score strip and `#cascade` (round 32, answer 19). Checked on a Heckle in `/tmp/v10/shots/v11-band.png`.
- A run starts with 6 bouquets (round 32, answer 17). `fixture` keeps 4 for walkthrough scenes that set none.
- `priceOf` snaps to `PRICE_STEPS` and `halfPrice` snaps down. `sellValue` uses the scaled price.
- The Sixth Die Charm is removed. The Twins is a Spectacle (base 12, so 24) with `copyDie`, the `copyDieChoice` dialog, then `placeDieChoice` if the pool is full. It has a `twins` icon.
- Request marks via `mark` in `reqDot` (a star for Mastery or a star earned by this scoring, `wardOf(q)` when absorbed). `reqVerdict`, `#reqLine` and its CSS are removed.
- `#cascade` is now a grid: `#mults` (Ensemble, Éclat, `=`) as a column on the left, then the act rows in a column that shrinks only past 4 rows (round 32, answer 10; the user moved it from the right after seeing a screenshot).
- Shop: held Charms drag to reorder (`.heldC`, `data-ci`), and a `×N` `.stackB` badge plus a tooltip line on a held Charm for sale.
- The label "Charms, in slot order" and the empty hint are removed.
- Trial dice sorting (round 32, answer 15, not adopted): `sortAfterRoll` runs after `newTurn` and `doReroll`. After 0.5 s it slides each die with `slideDie` to `sortedSpots()`: act rows from `ui.preview` fig events, and leftovers in the disc at (SW × 0.8, SH × 0.34). `settings.sort` sets it, with a toggle in the gear menu and `?sort=off`. A newer roll, an armed Trick or a phase change cancels it. `refreshPreview` sorts again when `sortedSpots()` differs from `ui.sortedSig`, which covers Tricks and Alterations; this was checked with a Nudge from 4 4 2 1 to 4 3 2 1. It was checked in screenshots (`/tmp/v10/shots/v11-sort-*.png`). Add it to the V11 playtest questions.
- Keyword glossary (round 32, answer 14): `GLOSS` holds the definitions. `showTip` runs `markKeywords` over the tooltip's text nodes, underlining them with `.kw`, and fills `#tip2` beside it. It was checked headless on a Heckle tooltip. Add terms to `GLOSS` as needed.
- `cashOut` runs the Ovation's choice, and any `placeDie` it opens, before showing the bill (round 32, answer 12). The "Curtain call and Ovation" walkthrough was reordered to match.
- The bill has a red "Skip the shop" disc (`data-skipshop`) that runs the pending choices, then `C.leaveShop` and `goRound` (round 32, answer 13). It was checked headless: 34 bouquets became 39, and the page went straight to round 2 without errors.
- Under the current request, a Scandal's penalty sits on its own line below the bonus (round 32, answer 11). It was not rechecked in a screenshot.
- The combo name "Four pairs" is added to the rules model.
- Version strings, notebook "New in V11", placeholders and the assumption on half prices.
- Two new walkthroughs: "The Twins and a stack in the shop" and "Four acts and the request marks".

Updated 2026-09-27 after the user's note on the multipliers column: it moved to the left and was not rechecked in a screenshot.

Checked in headless Comet: all 19 V10-era walkthroughs passed with no errors after the model and shop edits. The two new walkthroughs ran without errors through `/tmp/v10/v11shots.mjs`, and their screenshots looked right (`/tmp/v10/shots/v11-*.png`). After the Ovation move, a full `walks.mjs` pass ran all 21 walkthroughs to their last step with no console errors.

## Next

1. Run `runs.mjs <file> 3 0.3`, and take a screenshot of a Scandal's penalty on its own line. The left multipliers column was seen in `/tmp/v10/shots/v11-gloss.png` and looks right.
2. Write the V11 bot in `.refinement/core-gameplay/v11/balance-bot.mjs`, starting from the V10 bot, following round 32, answer 8. It should reroll toward the current request while it can be met, otherwise keep scoring dice and reroll toward the largest act, and buy what raises its score (×Éclat Charms, levels of its main act), selling the weakest Charm when full. There is no win-rate target: record its results as a reading only, next to the V10 bot's at the new defaults. The bot extracts the first `<script>`, which must stay DOM-free.
3. Write `.refinement/core-gameplay/v11/BRIEF.md` and `FINDINGS.md` in the V10 layout: what changed, interface, verified, balance signal, assumptions, placeholders, questions for the playtest. Add a V11 section to [prototypes/curios/README.md](../../prototypes/curios/README.md).
4. Commit on `main` and push, then hand off for the V11 playtest.

## Open defect

The user saw the page score a High die 4 alone while showing 4, 3, 2 and 1 (the screenshot is in the conversation, not in the repo). The model scores 4 3 2 1 as a Straight of 4, and a Nudge reproduction re-sorts correctly. What they did first is not known yet, so ask. Suspects: the displayed faces drifting from the model's `d.up`, or the sorting trial.

## Facts a fresh agent would not guess

- Assumptions made while building that are not in round 32: the product of the day's half price, when below 8, halves and rounds down. The Twins can be cancelled at the die choice, which cancels the purchase. `E.extras` is kept in the model but nothing fills it now.
- In the shop, the walkthrough panel covers the left end of the Spectacle and Patronage rows. That is expected.
- The user prefers less text on the performance screen. They play for the requests, and maximize score when none needs answering.
- Headless tools live in `/tmp/v10/` (may be gone). [2026-09-27-0111-v9-ready-for-playtest.md](2026-09-27-0111-v9-ready-for-playtest.md) explains how to rebuild them.
- When splicing the file with scripts, anchor on unique text and assert the match count. The edits this session did so, using Python with `count == 1` checks.
- Commit directly on `main` and push. Handoffs are committed.

## Suggested skills

- **prototype** to finish V11; **frontend-design** if the programme or shop layout needs rework.
- **run** or the headless Comet tools to check it; **debug** for defects.
- **grilling** with **domain-modeling** when the V11 playtest feedback arrives (DECISIONS round 33 onward).
- **unslop** for the brief, the findings and the README.
