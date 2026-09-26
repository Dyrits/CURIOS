# V9 rules built; its Kandinsky restyle is in flight

Prepared 2026-09-27 00:43 Europe/Paris.

Supersedes: [2026-09-26-1850-v8-built-findings-next.md](2026-09-26-1850-v8-built-findings-next.md).

## Resume here

The V8 findings were grilled into DECISIONS rounds 22 to 27 ([DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md)), with the glossary updated in [CONTEXT.md](../../CONTEXT.md): Act, Line-up, Bow, Curtain call, no Overflow, an 8-die pool.
The user then asked to "go for the next steps up to the V9 prototype, findings and bot run if needed".

Done and pushed in `95aff47`:

- [curios.v9.mockups.prototype.html](../../prototypes/curios/curios.v9.mockups.prototype.html) holds three static Kandinsky variants. **The user confirmed they like variant C ("Point and line") best.** The findings record this.
- [curios.v9.prototype.html](../../prototypes/curios/curios.v9.prototype.html) has rounds 22 to 27 in its rules model and page, still wearing V8's look.
- [v9/balance-bot.mjs](../../.refinement/core-gameplay/v9/balance-bot.mjs) plays the V9 model.

Written but not yet committed at the time of this handoff: [v9/BRIEF.md](../../.refinement/core-gameplay/v9/BRIEF.md), [v9/FINDINGS.md](../../.refinement/core-gameplay/v9/FINDINGS.md) (its "Interface" and "Verified" sections are placeholders), the bot's defeat-cause line, and the V9 and mock-up sections at the top of [prototypes/curios/README.md](../../prototypes/curios/README.md). This handoff's commit includes them.

**In flight:** a background subagent is restyling the V9 page after mock-up C. It works in `/tmp/v9/build/`, assembling `curios.v9.prototype.html` from parts (`build.py`, `s0.js` the model, `s1.js` the page, `s2.js` the notebook), and was told to copy the result over the repository file, not to commit, and not to touch README, FINDINGS, BRIEF, DECISIONS or CONTEXT. Its brief: keep the first script (the rules model) byte-for-byte, keep every walkthrough hook, add a settings menu with solid or flat dice, remove every emoji, and verify with the headless scripts below.

**Status at 00:52:** the subagent looks stalled. Its transcript has not moved since 00:41 and its build since 00:33, and it has not copied anything over the repository file. No failure notice arrived; an earlier mock-up agent in this session did stop on a rate limit.

Its build is nearly complete. Its own screenshots show the playable game in variant C for every screen and both dice settings. Two visible flaws: long request names are cut short on the performance line ("Three of a kind + Three of …"), and a Claque description in the shop is clipped. Its walkthrough and full-run checks were not confirmed.

At the user's request, the build as of 00:33 is copied to `prototypes/curios/v9-build-wip/` and committed with this handoff. Open `v9-build-wip/curios.v9.prototype.html` to see it. The other files are parts the agent assembled it from with `build.py`: `s0.js` is the model, `s1.js` the page and `s2.js` the notebook.

## Next steps

1. If the subagent has finished, its report arrives in the session that launched it. In a new session, check instead whether the repository's `curios.v9.prototype.html` differs from `95aff47`. If it does not, the restyle is unfinished: take over from `prototypes/curios/v9-build-wip/` (or `/tmp/v9/build/` if newer; `/tmp` does not survive a reboot), then fix the two clipping flaws above.
2. Verify the restyle yourself:
   - The first `<script>` must be unchanged. Compare it with `git show 95aff47:prototypes/curios/curios.v9.prototype.html`.
   - All 14 walkthroughs must finish with 0 console errors, and the full-run player must complete 3 runs with 0 errors.
   - Screenshot the performance screen (normal and Bow state), the shop and the encounter choice with both dice settings, and look at them for overlap and clipping.
3. Fill FINDINGS' "Interface" and "Verified" sections, check the README's V9 paragraph still matches what was built (it already claims a settings menu for dice), delete `prototypes/curios/v9-build-wip/`, then commit and push on `main`.
4. Hand the V9 playtest questions (end of FINDINGS) to the user. The main open design question: **what replaces the Overflow prizes as a source of growth.** The bot wins 3 of 200 runs against V8's 106, and removing only the Overflow prizes from V8 drops it to 22.

## Facts a fresh agent would not guess

- Headless checks use Comet over the DevTools protocol. The scripts live in `/tmp/v9/` and will not survive a reboot. `cdp.mjs` launches Comet headless and opens a page with `PUT /json/new?<encodeURIComponent(file url)>`: without the encoding, every query parameter after the first `&` is lost. The other scripts:
  - `walks.mjs <abs html> [index]` runs the walkthroughs through the test hook `window.CuriosNotebook.walk(i)` and `.scenarios()`.
  - `runs.mjs <abs html> <runs> <goal scale>` is an automated player; use a goal scale of 0.3 so it gets past the early rounds.
  - `mock.mjs` screenshots the mock-ups.
- The bot takes `[runs] [bouquets per request or -] [clean|bow|curtain] [bounty bonus] [goal scale]`. Its numbers are deterministic for a given argument set.
- The page file contains non-breaking spaces inside strings, so exact-match edits on lines with `' '` placeholders fail unless you copy them from the file.
- Some Charm `icon` fields in the model script are emojis or pictograms. The restyle was told to stop displaying them rather than edit the model.
- Commit directly on `main` and push. Handoffs are versioned in git.

## Suggested skills

- **run** or the scripts above to open and check the prototype; **debug** for defects.
- **frontend-design** if the restyle needs more work; **prototype** for a V9 revision.
- **grilling** with **domain-modeling** for the Overflow-replacement question after the playtest.
- **unslop** for any writing.
