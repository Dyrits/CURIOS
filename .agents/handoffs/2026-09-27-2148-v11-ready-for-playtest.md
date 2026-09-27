# V11 is ready for its playtest

Prepared 2026-09-27 21:48 Europe/Paris.

Supersedes: [2026-09-27-1824-v11-live-playtest-round-32-done.md](2026-09-27-1824-v11-live-playtest-round-32-done.md). Its four next steps are done. It and [2026-09-27-1248-v11-build-in-progress.md](2026-09-27-1248-v11-build-in-progress.md) still hold the V11 code map (function names, CSS ids, layout constants).

## Resume here

V11 is [curios.v11.prototype.html](../../prototypes/curios/curios.v11.prototype.html), on `main` at commit `c9eb3c7` (pushed). Round 32 of [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md), answers 1 to 29, is its spec. These files describe it:

- [v11/BRIEF.md](../../.refinement/core-gameplay/v11/BRIEF.md): what the playtest should answer, the sources and the controls.
- [v11/FINDINGS.md](../../.refinement/core-gameplay/v11/FINDINGS.md): changes from V10, what was verified, the bot's readings, assumptions, placeholders, and the questions for the playtest.
- [v11/balance-bot.mjs](../../.refinement/core-gameplay/v11/balance-bot.mjs): the method is in its header. Usage: `node .refinement/core-gameplay/v11/balance-bot.mjs [runs] [clean|bow|curtain] [goal scale] [price scale]`.
- The V11 section of [prototypes/curios/README.md](../../prototypes/curios/README.md).

The user has not yet played V11 at goal scale 3, the default.

## Next

1. The user plays V11 and reports feedback. Run **grilling** with **domain-modeling** on it and record each answer in DECISIONS round 33. The "Questions for the playtest" in FINDINGS set the agenda: balance at goal scale 3, how scarce bouquets are, whether Skip the shop gets used, both trials (sorting the dice, the Charms on the left with the score at the bottom), the request marks without labels, the keyword popups, the Fit button, and The Twins' price.
2. Add a "Playtest feedback" section to `v11/FINDINGS.md`, as `v10/FINDINGS.md` has.
3. If round 33 changes the rules, decide with the user whether they go into V11 in place, which is how round 32 was handled live, or into a new V12. Ask; do not assume.

## Facts a fresh agent would not guess

- The bot plays far below the user: 18 of 200 runs won at goal scale 2, the scale the user found "still a little easy", and 5 of 200 at 3. FINDINGS says to read its numbers as a floor. The user said there is no target win rate (answer 8).
- The bot never collects the Skip the shop payout. It skips only when it can't afford the cheapest Charm (under 6 bouquets), and there `floor(bouquets / 6)` is 0. If the user wants the payout to be a real choice, the bot's skip rule and the payout formula are the two places to look.
- Ablations run this session, not saved in the repo: without request chasing the bot won 2 of 200 at goal scale 2, and with unrationed rerolls it won 9. `/tmp/ab.mjs` is a patched copy with `NOCHASE` and `FREE` switches. It may be gone; the patches are two `sed` lines on `balance-bot.mjs`.
- `walks.mjs` needs an absolute file path (`$PWD/prototypes/...`), because it builds a `file://` URL from it. A relative path fails with "Cannot read properties of undefined (reading 'scenarios')". An optional second argument runs a single walkthrough by index.
- The shell here is zsh, which does not word-split `$v`. `env $v` with two variables in `$v` sets only the first.
- The user reports feedback live, with screenshots, one point at a time. Commit and push each change on `main`, and add an answer to DECISIONS for each one.
- The first `<script>` must stay the DOM-free rules model, because the bot extracts it. When editing the HTML with a script, anchor on unique text and assert the match count.
- Headless tools live in `/tmp/v10/` (`cdp.mjs`, `walks.mjs` and others) and may be gone. [2026-09-27-0111-v9-ready-for-playtest.md](2026-09-27-0111-v9-ready-for-playtest.md) explains how to rebuild them.

## Suggested skills

- **grilling** with **domain-modeling** for the V11 playtest feedback (DECISIONS round 33, CONTEXT.md terms).
- **prototype** for any change to V11 or a V12; **frontend-design** for layout.
- **run** or the headless Comet tools to check changes; **debug** for defects.
- **unslop** for findings, briefs and the README.
