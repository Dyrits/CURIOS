# V11 has round 33 in it, ready for the last playtest

Prepared 2026-09-27 22:30 Europe/Paris.

Supersedes: [2026-09-27-2148-v11-ready-for-playtest.md](2026-09-27-2148-v11-ready-for-playtest.md). Its steps 1 to 3 are done. It and [2026-09-27-1248-v11-build-in-progress.md](2026-09-27-1248-v11-build-in-progress.md) still hold the V11 code map and the headless tooling notes.

## Resume here

The user playtested V11. Their answers are [DECISIONS round 33](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md), answers 1 to 18, all applied to [curios.v11.prototype.html](../../prototypes/curios/curios.v11.prototype.html) in place and pushed on `main` (last commit `cccbe1d`). `index.html` at the repository root is a byte-for-byte copy of V11 that the user deploys to GitHub Pages. **Overwrite it with `cp` after every V11 change** and commit it with that change.

Other artifacts from this session:

- [v11/FINDINGS.md](../../.refinement/core-gameplay/v11/FINDINGS.md): "Playtest feedback", the bot readings "After round 33", and "Questions for the last playtest".
- [ADR 0003](../../documentation/architecture-decision-record/0003-one-typescript-web-build-wrapped-for-mobile-and-desktop.md): the stack and the code style for the real implementation.

## Next

1. **Open question, asked and not yet answered**: should a straight give up its top die to form a High die? For the roll 1 2 3 4 5 6 7, the line-up is Straight 1–6 plus High die 7 (1,760: Ensemble ×2) rather than a Straight of 7 (959). Any straight whose top die is the roll's highest splits this way, so Straight of 5 and 6+ almost never score as themselves (the bot: Straight of 5 gets its first star in 10% of runs, 6+ in 0%). The options put to the user were: (a) a straight always takes every die that continues its run (recommended; then re-read the bot and likely raise longer straights' base scores), (b) keep the split and let the Fit button offer the long straight, (c) keep the split and raise longer straights' numbers. The cause is `arrangements()` in the rules script, which tries every straight length and adds a High die for a lone top die. Ask the user again before changing anything.
2. The user plays V11 one last time and reports feedback. Run **grilling** and record the answers as DECISIONS round 34, adding it to FINDINGS as before.
3. Then prototyping stops (round 33, answer 12). The user will run `/to-specifications` to write the specification from DECISIONS rounds 1 to 34. That skill was not in this session's skill list, so check it exists. The published [specification](../../backlog/core-gameplay/specification.md) is stale: it dates from 2026-09-18, before the loaded redesign.
4. After the specification: a Foldkit spike on one encounter screen, canvas stage included (ADR 0003), then the real build. The rules engine is plain TypeScript, ported from V11's first `<script>` with tests; the walkthroughs and the balance bot's scenarios are candidate test cases.

## Facts a fresh agent would not guess

- The user asked when prototyping would end, since the prototypes were becoming the implementation. The answer is round 33, answers 12 to 16: one more playtest, then the specification, then the real build. Do not start a V12.
- The user's Q9 answer was conditional on Capacitor and Tauri being usable. It was checked: Foldkit builds with Vite and has a single-page mode that outputs a static `dist/`, which both wrap.
- "A savings book" (the Skip the shop Patronage) now adds 8 to the cap, 20 instead of 12. This was the agent's scaling, not the user's, and is listed as an assumption in FINDINGS.
- The bot still never skips the shop: it skips only below 6 bouquets, where the payout is 0. The new payout of 2 per 6 is untested by it.
- Headless tools are still in `/tmp/v10/`. `shop33.mjs` screenshots the shop, and `tipcheck33.mjs` a tooltip with definitions. `walks.mjs` needs an absolute path; all 22 walkthroughs passed after every change.
- The shell is fish for the user, but the Bash tool runs zsh here.
- `git add -A` is how `index.html` first entered the repo. Check `git status` before committing.

## Suggested skills

- **grilling** with **domain-modeling** for the last playtest's feedback and the open straight question.
- **prototype** for any V11 change; **frontend-design** for layout.
- **foldkit**, **generate-program** and **audit-program** for the Foldkit spike once prototyping ends; **codebase-design** and **test-driven-development** for the rules engine port.
- **unslop** for FINDINGS, DECISIONS and the README.
