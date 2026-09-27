# V11 after a day of live playtest: round 32 is done, the bot and the docs are not

Prepared 2026-09-27 18:24 Europe/Paris.

Supersedes: [2026-09-27-1742-v11-playtested-interface-settled.md](2026-09-27-1742-v11-playtested-interface-settled.md), which was edited in place many times. It and [2026-09-27-1248-v11-build-in-progress.md](2026-09-27-1248-v11-build-in-progress.md) still hold the code map (function names, CSS ids, constants). This file replaces their status and next steps.

## Resume here

V11 is [curios.v11.prototype.html](../../prototypes/curios/curios.v11.prototype.html), on `main` (the latest commit touching it). The user played it live all afternoon and asked for changes one at a time. Each one is an answer in round 32 of [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md), answers 1 to 29. That round is the spec for V11. Two later fixes are defects, not in DECISIONS: the Nudge arrows follow the stage, and the programme's text no longer clips descenders.

- **Trials:** answers 15 (sorting the dice after each roll) and 18 (Charms in a left column, the score along the bottom). The next playtest keeps or drops them. Everything else is adopted.
- **Balance:** goal scale 3, price scale 2, 6 starting bouquets (answers 1, 16 and 17). At goal scale 2 the user called it "more balanced, economy more challenging, still a little easy". They have not played at 3 yet.
- **Layout:** the Charms are icons only (`#charmArea` 52 wide), with their effects popping to the right. The programme shows no line-up name, only act rows and the multipliers (answer 29; `#comboName` is hidden but still set). The stage runs from x 140 and is 890 wide (`SW = 890`). The score strip is at the bottom left. Every choice, the Bow included, is a band from y 204, 366 tall.

## Next

1. Run `node /tmp/v10/walks.mjs <v11 file>` (22 walkthroughs). The last full pass came before answer 16. Since then, changes were checked one by one, in screenshots or single walkthroughs.
2. Write the V11 bot in `.refinement/core-gameplay/v11/balance-bot.mjs`, from the V10 bot, per answer 8. It should aim for requests, and maximize score when none needs answering. There is no win-rate target: record its results as a reading only. It must skip the shop from the bill to be paid, because `leaveShop(S, skipped)` pays only when `skipped` (answer 22). It may use `E.ts.fit = 'request'` when `evaluate` returns an `alt` (answer 23).
3. Write `.refinement/core-gameplay/v11/BRIEF.md` and `FINDINGS.md` in the V10 layout. Put the trials and the goal-scale-3 balance among the questions for the playtest. Add a V11 section to [prototypes/curios/README.md](../../prototypes/curios/README.md).
4. Commit on `main`, push, and hand off for the V11 playtest.

## Facts a fresh agent would not guess

- The user reports feedback live, with screenshots, and often interrupts a long tool run to add the next point. Keep each check short, and commit and push after each change. When a run is interrupted, check what it had already written before redoing it: one interrupted command had half-applied and left duplicates.
- Each change gets an answer in DECISIONS round 32 (or round 33 from the next playtest), a line in the handoff and a pushed commit.
- The user wants less text on screen. Details go in tooltips, and keywords are explained beside them (answer 14). Die sizes read D4 to D12 on screen, but code identifiers such as `d10` and the favour key `'d6'` stay lowercase.
- A straight "missing" from a line-up has always been the rule, not a defect: the search keeps the highest score with the request counted. The "Fit the …" button (answer 23) is the answer to it.
- Overlays placed in stage coordinates must read `#stage.offsetLeft` and `offsetTop`, because the stage moved several times.
- Walkthrough scenes keep 4 starting bouquets through `fixture`, because their descriptions count on it.
- Headless tools live in `/tmp/v10/` and may be gone. [2026-09-27-0111-v9-ready-for-playtest.md](2026-09-27-0111-v9-ready-for-playtest.md) explains how to rebuild `cdp.mjs`; this session's scripts are small wrappers around it.
- The first `<script>` must stay the DOM-free rules model, because the bot extracts it. When splicing, anchor on unique text and assert the match count.

## Suggested skills

- **prototype** to finish V11; **frontend-design** for layout.
- **run** or the headless Comet tools to check; **debug** for defects.
- **grilling** with **domain-modeling** for the V11 playtest feedback (DECISIONS round 33 onward, CONTEXT.md terms such as "Skip the shop" and "Fit").
- **unslop** for the brief, the findings and the README.
