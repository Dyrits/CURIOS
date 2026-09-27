# V11 playtested live: the interface is settled, the bot and the docs are not

Prepared 2026-09-27 17:42 Europe/Paris.

Supersedes: [2026-09-27-1248-v11-build-in-progress.md](2026-09-27-1248-v11-build-in-progress.md). Its "What V11 changes" list is still accurate and is not repeated here. Read it for the code map: function names, CSS ids and constants.

## Resume here

V11 is [curios.v11.prototype.html](../../prototypes/curios/curios.v11.prototype.html), on `main` at `fbd4f81`. The user played it during the session and asked for changes one at a time. Each one is recorded as an answer in round 32 of [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md), answers 1 to 28. That round is the spec. The user closed the session with "Perfect" on the last change, the choice band. After that handoff, answer 20 removed the labels under the other requests, and answers 21 and 26 widened the stage: with the Charms as icons only (`#charmArea` 52 wide), it starts at x 140 and is 890 wide (`SW = 890`), leaving a gap where Charm effects pop to the right of their icons (answer 28), sorted rows start at x 50 and landings at 44. Both were checked in screenshots.

Answers 15 (sorting the dice after each roll) and 18 (Charms down the far left, the score along the bottom) are **trials**. The V11 playtest keeps or drops them. The rest are adopted.

The user's verdict on balance: goal scale 2 felt more balanced, with a more challenging economy, but still a little easy. The goal scale is now 3 (answer 16) and a run starts with 6 bouquets (answer 17). The user has not played at those numbers yet.

## Next

1. Run `node /tmp/v10/walks.mjs <v11 file>` (22 walkthroughs). The last full pass was before answers 16 to 28; the layout swap and the band have only been checked in screenshots.
2. Write the V11 bot in `.refinement/core-gameplay/v11/balance-bot.mjs`, from the V10 bot, per round 32, answer 8. There is no win-rate target: record its results as a reading only, at goal scale 3 and price scale 2.
3. Write `.refinement/core-gameplay/v11/BRIEF.md` and `FINDINGS.md` in the V10 layout, with the trials (answers 15 and 18) and the open defect among the playtest questions. Add a V11 section to [prototypes/curios/README.md](../../prototypes/curios/README.md).
4. Commit on `main`, push, and hand off for the V11 playtest.

## The "missing straight" is explained

The line-ups that dropped a straight were the rule working: the search keeps the highest score with the request counted. A missed Snub scores 0, and Charms such as Twin Flame lift a Pair above a straight. It is now answered by round 32, answer 23 (`evaluate` keeps `bestOk` beside `best`, sets `alt`, and `E.ts.fit` holds the turn's choice; `renderFit` in the page shows `#fitBtn`). The walkthrough "Fit the request or the score" shows it. The model's `leaveShop(S, skipped)` pays only when `skipped` (answer 22), so the V11 bot must skip from the bill to be paid.

## Capital D

Answer 25 capitalised die sizes in every visible string with a guarded regex. It caught one identifier, `buildSolid(d10, …)`, which was reverted by hand. When adding text, write D6. When writing code, keep identifiers such as `d10` and the favour key `'d6'` lowercase.

## Layout offsets

The Nudge arrows were placed from the stage's old left edge (x 250) and drifted off the die after the layout moved. They now read `#stage.offsetLeft` and `offsetTop`. Any other overlay placed from stage coordinates should do the same.

## Facts a fresh agent would not guess

- The user reports feedback live, in small steps with screenshots. They interrupted long tool runs twice (a full walkthrough run and a commit) to add feedback, so keep checks short and commit often.
- Each change gets three things: an answer in DECISIONS round 32, a line in the handoff, and a commit pushed on `main`.
- The user wants less text on screen, keywords explained in popups (answer 14) and choices kept in view without hiding the score (answer 19).
- Walkthrough scenes keep 4 starting bouquets through `fixture`, because their descriptions count on it.
- Headless tools live in `/tmp/v10/` and may be gone: `walks.mjs`, `runs.mjs`, `shots.mjs`, plus this session's `v11shots.mjs`, `sortcheck.mjs`, `resort.mjs`, `swap.mjs`, `band.mjs`, `skipcheck.mjs` and `tipcheck3.mjs`. [2026-09-27-0111-v9-ready-for-playtest.md](2026-09-27-0111-v9-ready-for-playtest.md) explains how to rebuild `cdp.mjs`.
- The first `<script>` must stay the DOM-free rules model, because the bot extracts it. When splicing the file, anchor on unique text and assert the match count.

## Suggested skills

- **prototype** to finish V11; **frontend-design** for any further layout work.
- **run** or the headless Comet tools to check it; **debug** for the open defect.
- **grilling** with **domain-modeling** when the V11 playtest feedback arrives (DECISIONS round 33 onward).
- **unslop** for the brief, the findings and the README.
