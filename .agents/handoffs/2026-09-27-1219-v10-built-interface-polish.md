# V10 built and polished; next is the user's playtest

Prepared 2026-09-27 12:19 Europe/Paris.

Supersedes: [2026-09-27-0242-v10-rules-bow-rewards.md](2026-09-27-0242-v10-rules-bow-rewards.md), whose "build V10" is done.

## Resume here

V10 is built, committed and pushed on `main` (last commit `33cf4e6`). Read these rather than this file for content:

- The prototype: [curios.v10.prototype.html](../../prototypes/curios/curios.v10.prototype.html).
- [V10 brief](../../.refinement/core-gameplay/v10/BRIEF.md) and [V10 findings](../../.refinement/core-gameplay/v10/FINDINGS.md): what changed, interface, checks, bot numbers, assumptions, placeholders and the questions for the playtest.
- [balance-bot.mjs](../../.refinement/core-gameplay/v10/balance-bot.mjs), and the V10 section of [prototypes/curios/README.md](../../prototypes/curios/README.md).
- Rules: rounds 28 to 31 of [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md).

After the build, the user looked at V10 and asked for interface cuts, all done and recorded in the findings' Interface section: the current request shows only its dice boxes, reward and (for Scandals only) penalty, centred under its dot; Nudge shows only its arrows and cross; shop icons sit on a paper disc with more room between wares; Alteration and Parasol / Safety net tooltips explain themselves; a Trick shows "free" or its bouquet cost.

**Next:** wait for the user's V10 playtest feedback. Record it in a "Playtest feedback" section of the V10 findings, then grill rule questions into DECISIONS round 32 onward, as rounds 28 to 31 were done for V9.

## Facts a fresh agent would not guess

- The user prefers less text on the performance screen: each round of feedback removed labels. Default to showing less and putting detail in tooltips.
- The user wrote "hex" for the request whose penalty is shown; it was read as the Scandal (its penalty varies). Not confirmed.
- The bot still wins 0 or 1 of 200 runs; the first Jury is where it dies. The user found V9 easy, so weigh bot numbers accordingly.
- The first `<script>` must stay the DOM-free rules model; the bot extracts it.
- Headless tools live in `/tmp/v10/` (may be gone): `cdp.mjs` drives Comet over DevTools, `walks.mjs <file>` runs all walkthroughs, `runs.mjs <file> 3 0.3` plays automated runs, `shots.mjs <file>` writes screenshots to `/tmp/v10/shots/`. [2026-09-27-0111-v9-ready-for-playtest.md](2026-09-27-0111-v9-ready-for-playtest.md) explains how to rebuild them.
- When splicing the file with scripts, anchor on text that is unique: one splice anchored on a comment that also exists in the rules model duplicated a large block, caught and repaired before commit.
- Commit directly on `main` and push. Handoffs are committed.

## Suggested skills

- **grilling** with **domain-modeling** to turn playtest feedback into DECISIONS rounds and CONTEXT.md updates.
- **prototype** for any V10 fixes or a V11; **frontend-design** for layout changes.
- **run** or the headless Comet tools to check; **debug** for defects.
- **unslop** for any writing.
