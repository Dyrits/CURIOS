# V8 built and first-played; work on its findings next

Prepared 2026-09-26 18:50 Europe/Paris.

Supersedes: [2026-09-26-1803-v7-feedback-rules-settled.md](2026-09-26-1803-v7-feedback-rules-settled.md).

## Resume here

V8 exists and the user has played it once.
It applies DECISIONS rounds 15 to 20 and the V7 interface feedback in one file: [curios.v8.prototype.html](../../prototypes/curios/curios.v8.prototype.html).
The previous handoff left open whether to split rules and interface into two files; with no one to ask, this session built one file.
The user's first V8 feedback produced seven minor fixes and one rule change: a decay now hides the highest faces (DECISIONS round 21, ADR-0001 amended, CONTEXT updated).
Everything is committed on `main` and pushed: `069cc0d` (V8) and `b7885e7` (playtest fixes).

**Next session, as the user asked: work on [v8/FINDINGS.md](../../.refinement/core-gameplay/v8/FINDINGS.md).**
The user did not say what "work on" means. Ask before acting. The likely candidates, all already written in that file:

- the balance signals: 2 bouquets per request inflates the economy, turn-1 finishes produce two thirds of Ovations, and Mastery rarely reaches straights or Four of a kind;
- the open questions at its end, especially whether an Ovation needs a minimum of played requests or unplayed requests should stop paying;
- the prototype assumptions, which may need promoting to decisions (the Mastery-to-figure mapping, "two Pairs" as a count, the request pool per depth);
- the interface rework the user flagged as "quite ugly", listed under "To rework later".

Rule decisions belong in [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md) as round 22 onward, with glossary changes in [CONTEXT.md](../../CONTEXT.md).

## Facts a fresh agent would not guess

- The [brief](../../.refinement/core-gameplay/v8/BRIEF.md) describes V8's shape and tuning controls; the findings list what changed, what was verified, the assumptions and the placeholders.
- [balance-bot.mjs](../../.refinement/core-gameplay/v8/balance-bot.mjs) runs the model with Node: `node .refinement/core-gameplay/v8/balance-bot.mjs 200 [bouquets per request]`. It extracts the first `<script>` of the V8 HTML, so the model script must stay first and DOM-free.
- Headless browser checks: Comet over the DevTools protocol, as before. The page must be opened with `PUT /json/new?<file url>`, because Comet's first tab is its own start page. The driver scripts lived in `/tmp/v8/` and will not survive; rewrite them if needed (a launch helper, a loop that clicks each walkthrough's next step, and an automated full-run player).
- The dice renderer builds each solid from vertices and face normals (`buildSolid`, `facesByNormals` in the page script). The d12 needs normals of the form (0, ±φ, ±1); the other orientation gives degenerate faces and stops the page.
- Walkthrough fixtures still need a die that does not score, otherwise Momentum opens a dialog mid-walkthrough.
- Commit directly on `main` and push; handoffs are versioned in git.

## Suggested skills

- **grilling** to settle the balance and rule questions from the findings; **domain-modeling** for any new term, glossary change or ADR amendment.
- **prototype** if the answers lead to a V8 revision or a V9; **frontend-design** for the interface rework.
- **run** to open and check the prototype; **debug** for defects the user reports.
- **unslop** for any writing.
