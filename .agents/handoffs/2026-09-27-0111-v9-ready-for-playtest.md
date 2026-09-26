# V9 built, restyled and verified; ready for the user's playtest

Prepared 2026-09-27 01:11 Europe/Paris.

Supersedes: [2026-09-27-0043-v9-restyle-in-flight.md](2026-09-27-0043-v9-restyle-in-flight.md).

## Resume here

V9 is finished and pushed on `main` (`20d87a0`).

- [curios.v9.prototype.html](../../prototypes/curios/curios.v9.prototype.html) plays DECISIONS rounds 22 to 27 in the style of Kandinsky mock-up C, "Point and line". The user confirmed C is their favourite.
- [curios.v9.mockups.prototype.html](../../prototypes/curios/curios.v9.mockups.prototype.html) keeps all three static variants.
- The [brief](../../.refinement/core-gameplay/v9/BRIEF.md) states the questions. The [findings](../../.refinement/core-gameplay/v9/FINDINGS.md) list what changed, the interface, what was verified, the bot's balance signal, the assumptions, the placeholders and the playtest questions.
- The prototypes [README](../../prototypes/curios/README.md) has V9 and mock-up sections.

The restyle subagent stalled before verifying its own work. This session took over its build and checked it:
- the rules model is byte-for-byte unchanged;
- all 14 walkthroughs finish without errors;
- three automated full runs finish without errors;
- the screenshots show no clipping.

After the takeover, performance-line labels wrap to two lines. Shop descriptions still stop after two lines with an ellipsis.

**Next: the user's first V9 playtest.** Collect the feedback into a "Playtest feedback" section of the V9 findings, as V7's and V8's were. Then grill any rule questions into DECISIONS round 28 onward.

The main open design question: **what replaces the Overflow prizes as a source of growth.** The bot won 3 runs of 200 at V8's goals, against V8's 106. Removing only the Overflow prizes from V8 drops it to 22. More bounty barely helps, and lower goals help only partly. The defaults stay at V8's goals and bounties, and the goal scale is in the notebook's Tuning tab if the playtest feels starved.

## Facts a fresh agent would not guess

- The headless tools live in `/tmp/v9/` and do not survive a reboot. Rewrite them if needed from these descriptions:
  - `cdp.mjs` launches Comet headless and opens pages with `PUT /json/new?<encodeURIComponent(file url)>`. Without the encoding, the query parameters after the first `&` are lost.
  - `walks.mjs <abs html> [index]` runs the walkthroughs through the test hook `window.CuriosNotebook.walk(i)` and `.scenarios()`.
  - `runs.mjs <abs html> <runs> <goal scale>` is an automated player. Use a goal scale of 0.3, or it loses in the first rounds.
  - `shots.mjs <abs html> <tag>` screenshots every screen with both dice settings into `/tmp/v9/shots/`.
- The bot runs as `node .refinement/core-gameplay/v9/balance-bot.mjs [runs] [bouquets per request or -] [clean|bow|curtain] [bounty bonus] [goal scale]`. Its results are deterministic for a given argument set. It extracts the first `<script>` of the V9 HTML, so the rules model must stay first and DOM-free.
- The page is one file built from parts by a subagent. Those parts are gone, so edit the HTML directly. Some strings contain non-breaking spaces, so exact-match edits must copy them from the file.
- The Charm `icon` fields in the model still hold pictograms. The page no longer displays them; it draws Charm roundels instead.
- Commit directly on `main` and push. Handoffs are versioned in git.

## Suggested skills

- **grilling** with **domain-modeling** for the playtest's rule questions and the Overflow replacement.
- **prototype** for a V9 revision or a V10; **frontend-design** for interface feedback.
- **run** or the tools above to open and check the prototype; **debug** for defects the user reports.
- **unslop** for any writing.
