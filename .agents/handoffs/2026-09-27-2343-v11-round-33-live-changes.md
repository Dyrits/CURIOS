# V11 after the live round 33 changes

Prepared 2026-09-27 23:43 Europe/Paris.

Supersedes: [2026-09-27-2230-v11-round-33-applied-last-playtest.md](2026-09-27-2230-v11-round-33-applied-last-playtest.md). Its open straight question is settled (answer 23), and its "Facts a fresh agent would not guess" still hold. [2026-09-27-1248-v11-build-in-progress.md](2026-09-27-1248-v11-build-in-progress.md) still holds the V11 code map.

## Resume here

The user keeps playing V11 live and reporting one point at a time. Each point becomes an answer in [DECISIONS round 33](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md), now at answer 28, and one commit on `main` (last `8db458b`, pushed). Answers 19 to 28 came in this session: the Jury's Trick before the cleared screen, a new act table and a level that adds the base, per-act Mastery intervals, the line-up chosen by the sum of Applause × Encore, bouquet pops as the icon, stacked Charm prices, the Wild sort, a Strain bonus per Trick, and the Parasol absorbing the Safety net. [v11/FINDINGS.md](../../.refinement/core-gameplay/v11/FINDINGS.md) covers answers up to 23 ("After the new act table"); answers 24 to 28 are not in FINDINGS yet. CONTEXT.md follows answers 20 to 23 and 28.

After each change: run the walkthroughs, `cp` V11 over `index.html` (the user's GitHub Pages copy), add the answer to DECISIONS, commit and push.

## Next

1. **Open question, asked twice and not answered**: Another Hand (+1 regular turn) gives a Curtain call a seventh turn with no request, a free roll for Mastery, streaks and Momentum. Options put to the user: (1) a Curtain call ends once the last request is played (recommended), (2) keep the turn and add "Standing ovation" (finish at twice the goal and the Ovation grants two of its three rewards), (3) another score reward: Encore pay (1 bouquet per half goal beyond it) or Good press (next shop cheaper). Past context: the Overflow, a score prize, was dropped in round 31. The Curtain call logic is `endTurn` and `takeCurtainCall` in the rules script.
2. Selling a stacked Charm still returns half its base price per copy, though copies now cost more (answer 25). The user was told; no decision yet.
3. Add answers 24 to 28 to FINDINGS, and a bot reading if the rules moved.
4. Then the plan of round 33, answers 12 to 16 stands: the last playtest, `/to-specifications`, a Foldkit spike, the real build ([ADR 0003](../../documentation/architecture-decision-record/0003-one-typescript-web-build-wrapped-for-mobile-and-desktop.md)).

## Facts a fresh agent would not guess

- The bot now wins about 3 to 8 of 200 runs at goal scale 3, against 17 before the act table. The big kinds lost most of their Encore (Four 7 → 4, Five 12 → 5); FINDINGS names this as the likely cause. The user has not reacted to it yet.
- Headless checks: `CuriosPage` (with `.S`, `.ui`, `.actions`) and `CuriosNotebook` are the only page globals; `floatText` and `fixture` are not reachable. Click a walkthrough's next step only once `CuriosPage.ui.phase` is `'choose'`, or the click is dropped. `await p.ev('CuriosPage.actions.doCommit()')` hangs; fire it with `void`. Scripts in `/tmp/v10/`: `bq33.mjs` (Gilded pop frames), `wild33.mjs` (a Wild straight), `strain33.mjs` (a per-Trick bonus), `acts33.mjs` (the Acts table), `shop33.mjs`, `fit33.mjs`.
- Walkthrough fixtures accept `parasols`; `nets` is gone. The rules model accepts `S.forcedTricks` for a Jury's three Trick options, like `S.forced` for dice.
- `/tmp/odds.mjs` computes exact single-roll odds of straights and n of a kind for n D6 or D8; its table is in DECISIONS answer 20.
- The user stops a tool call to add a new point. When that happens, check `git status`: an interrupted commit leaves the change uncommitted.

## Suggested skills

- **grilling** for the open Another Hand question and the last playtest's feedback; **domain-modeling** when a term changes (CONTEXT.md).
- **prototype** for V11 changes; **frontend-design** for layout.
- **unslop** for FINDINGS and DECISIONS.
- Later: **foldkit**, **generate-program**, **codebase-design**, **test-driven-development**.
