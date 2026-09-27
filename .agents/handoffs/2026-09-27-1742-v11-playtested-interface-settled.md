# V11 playtested live: the interface is settled, the bot and the docs are not

Prepared 2026-09-27 17:42 Europe/Paris.

Supersedes: [2026-09-27-1248-v11-build-in-progress.md](2026-09-27-1248-v11-build-in-progress.md). Its "What V11 changes" list is still accurate and is not repeated here. Read it for the code map: function names, CSS ids and constants.

## Resume here

V11 is [curios.v11.prototype.html](../../prototypes/curios/curios.v11.prototype.html), on `main` at `fbd4f81`. The user played it during the session and asked for changes one at a time. Each one is recorded as an answer in round 32 of [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md), answers 1 to 21. That round is the spec. The user closed the session with "Perfect" on the last change, the choice band. After that handoff, answer 20 removed the labels under the other requests, and answer 21 widened the stage: it starts at x 184 and is 846 wide (`SW = 846`), sorted rows start at x 50 and landings at 44. Both were checked in screenshots.

Answers 15 (sorting the dice after each roll) and 18 (Charms down the far left, the score along the bottom) are **trials**. The V11 playtest keeps or drops them. The rest are adopted.

The user's verdict on balance: goal scale 2 felt more balanced, with a more challenging economy, but still a little easy. The goal scale is now 3 (answer 16) and a run starts with 6 bouquets (answer 17). The user has not played at those numbers yet.

## Next

1. Run `node /tmp/v10/walks.mjs <v11 file>` (21 walkthroughs). The last full pass was before answers 16 to 21; the layout swap and the band have only been checked in screenshots.
2. Write the V11 bot in `.refinement/core-gameplay/v11/balance-bot.mjs`, from the V10 bot, per round 32, answer 8. There is no win-rate target: record its results as a reading only, at goal scale 3 and price scale 2.
3. Write `.refinement/core-gameplay/v11/BRIEF.md` and `FINDINGS.md` in the V10 layout, with the trials (answers 15 and 18) and the open defect among the playtest questions. Add a V11 section to [prototypes/curios/README.md](../../prototypes/curios/README.md).
4. Commit on `main`, push, and hand off for the V11 playtest.

## Open defect

The user once saw a lone High die 4 scored while the dice showed 4, 3, 2 and 1, sorted by the trial. The model scores 4 3 2 1 as a Straight of 4, and a Nudge from 4 4 2 1 re-sorts correctly. What the user did just before was never answered. Suspects: the drawn faces drifting from the model's `d.up`, or the sorting trial. Ask the user if it happens again. Do not guess.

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
