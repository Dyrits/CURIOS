# Curios gameplay prototypes

## v11 — Harder goals, Skip the shop, less text

Open [curios.v11.prototype.html](curios.v11.prototype.html) in a browser by double-clicking it.
It is V10 with the rules and interface settled on the V10 playtest and the user's live play of V11 (DECISIONS round 32), then the V11 playtest (round 33). Goals are three times V10's, prices double and snap to die values or multiples of 6, and a run starts with 6 bouquets. Bounties are 6, 12, 18 and 24. Only Skip the shop, from the cleared screen, pays for not buying: 2 bouquets per full 6 held, at most 12. The Twins copies a die, and the pool stops at 8 dice. A "Fit the request" button switches to a line-up that answers a request the highest score misses.
Requests carry marks instead of labels, the programme shows one row per act, and a tooltip defines the keywords it names at its bottom. The dice sort into rows after each roll, and the Charms run down the left with the score along the bottom.
V11 is the last whole-game prototype: after one more playtest, the specification is written and the real implementation starts (round 33, answer 12).
The notebook holds 22 walkthroughs. A Node balance bot that plays for requests sits next to the findings.
Read the [V11 brief](../../.refinement/core-gameplay/v11/BRIEF.md) and [findings](../../.refinement/core-gameplay/v11/FINDINGS.md).

## v10 — Bow rewards, dice-box requests

Open [curios.v10.prototype.html](curios.v10.prototype.html) in a browser by double-clicking it.
It is V9's revue with the rules settled on the V9 playtest. A Bow pays 2 bouquets per turn left and carries Word of mouth into the next performance. Requests pay only their bonus and ask only for what the pool can make. The High die joins other acts. The shop holds six wares with a product of the day and a Patronage per cycle, and Tricks come from Juries and stack.
Requests read as dice boxes, the current one ringed green or red, and the stage no longer sits in a box. Nudge shows arrows above the die.
The notebook holds 19 walkthroughs. A Node balance bot sits next to the findings.
Read the [V10 brief](../../.refinement/core-gameplay/v10/BRIEF.md) and [findings](../../.refinement/core-gameplay/v10/FINDINGS.md).

## v9 — Bow or Curtain call, in Kandinsky lines

Open [curios.v9.prototype.html](curios.v9.prototype.html) in a browser by double-clicking it.
It is V8's 18-round revue with the rules settled on the V8 findings. Only fulfilled requests pay. The Overflow is gone. Once the goal is reached, you bow or call the curtain and play every remaining turn for an Ovation, which needs all six requests answered. The pool holds 8 dice, and each request prints the Mastery that answers it.
The interface follows mock-up C: a run line and a performance line of dots, dice landing at random, geometric glyphs instead of emojis, and a settings menu that switches dice between solids and flat shapes.
The notebook holds 14 walkthroughs, among them a Bow and a Curtain call. A Node balance bot sits next to the findings.
Read the [V9 brief](../../.refinement/core-gameplay/v9/BRIEF.md) and [findings](../../.refinement/core-gameplay/v9/FINDINGS.md).

## v9 mock-ups — three Kandinsky compositions

Open [curios.v9.mockups.prototype.html](curios.v9.mockups.prototype.html). It is static and has no game logic.
Each variant has a performance screen, its Bow or Curtain call state, a shop and an encounter choice. The grey pill at the bottom switches variant, screen and dice setting. The arrow keys also switch variant, and the address keeps the choice (`?variant=A|B|C&screen=performance|shop|encounter&state=bow&dice=flat`).
V9 adopted variant C.

## v8 — V7 playtest rules and interface

Open [curios.v8.prototype.html](curios.v8.prototype.html) in a browser by double-clicking it.
It is V7's 18-round revue with the rules settled after its first playtest. Requests pay 2 bouquets, even when unplayed, and their bonuses last for the encounter. A clean performance earns an Ovation. Parasols, Safety nets and the Claque ward off requests, Mastery stars answer requests by depth, and skipping grants one of ten Favours.
The interface follows the playtest feedback: requests by type, the preview in the programme, a lighter top row, one solid per die size, and a distinct look for each kind of shop ware.
The notebook holds 14 walkthroughs and the new tuning controls. A Node balance bot sits next to the findings.
Read the [V8 brief](../../.refinement/core-gameplay/v8/BRIEF.md) and [findings](../../.refinement/core-gameplay/v8/FINDINGS.md).

## v7 — Loaded-inspired Belle Époque revue

Open [curios.v7.prototype.html](curios.v7.prototype.html) in a browser by double-clicking it.
It is one offline file with the full 18-round run from the redesign ledger. Each round offers a Matinée, Soirée and Gala, or a Jury with a named rule, and ends in the Academy. Between encounters come shops, Tricks priced by Strain, and Alterations in two Sleeves.
Dice tumble and scores count beat by beat, adapted from Loaded, on a café-concert stage.
The Notebook button opens the question, the live state, free play, ten guided walkthroughs and the provisional tuning.
Read the [V7 brief](../../.refinement/core-gameplay/v7/BRIEF.md) and [findings](../../.refinement/core-gameplay/v7/FINDINGS.md) for sources, assumptions, placeholders and playtest questions.
V5 and V6 describe the superseded opponent model.

## v6 — animated performance

Open [curios.v6.prototype.html](curios.v6.prototype.html) in a browser by double-clicking it.
It is one offline file with no network, fonts, or images: three biomes and a boss, a shop between them, and everything drawn in Canvas, SVG, and CSS.
V6 explores feel rather than catalogue breadth: tumbling 3D d4 to d12 dice, drag-to-Break with magnetic snap, a term-by-term scoring cascade, a liquid score bar, animated opponents, parallax biomes, and synthesized sound.
Scoring follows the confirmed V4 formula with per-turn streaks; a pure seeded model sits in its own script, and Field notes (F) shows the full live state with a seed input and restart.
Add `?seed=word` to the URL for a repeatable run.
Read the [V6 findings](../../.refinement/core-gameplay/v6/FINDINGS.md) for what is playable, the tuning table, assistant assumptions, and verification.
V6 was written fresh and does not reuse earlier prototype code.
The user played it on 2026-09-26 and found it mostly visual; the Loaded-inspired redesign replaces its opponent gameplay, so it stays as a historical experiment, merged from `prototype/animated-v6`.

## v5 — score and intents experiment

Open [curios.v5.prototype.html](curios.v5.prototype.html) in a browser by double-clicking it.
It is one offline file with five regular encounters, a boss, shops, six guided walkthroughs, and adjustable experimental tuning.
V5 explores the settled score and intent model, including single commitment, Break allocation, individual face × power scoring with per-turn streaks, persistent face sets, Clean Break, Double Take, and the choice to stay past the clearing line.
Read the [V5 findings](../../.refinement/core-gameplay/v5/FINDINGS.md) for tested behavior, assumptions, and playtest questions.
The artifact is captured on `prototype/encounter-v5` (since integrated into `main`) and is still a throwaway experiment.

## v4 — playable meadow adventure

Open [curios.v4.prototype.html](curios.v4.prototype.html): five encounters, a boss, opponent-specific Overflow prizes, shops, bank, stackable Charms, and shaped dice with visible power and income. No installation, server, network, or saves. Field notes contains five resettable guided experiments.

Captured on `prototype/adventure-v4`. Read [FINDINGS.md](../../.refinement/core-gameplay/v4/FINDINGS.md) for the current rules, tuning, checks, and remaining concerns. V3 is preserved below as a historical experiment.

## v3 — direct interaction experiment

Open **[curios.v3.prototype.html](curios.v3.prototype.html)** for the historical desktop/portrait interaction experiment: immediate attacks, drag-to-Break, grouped bonuses, growth interruption, and finishing Overflow in an illustrated meadow. No install or server is needed. Use **New encounter** for random free play or the five walkthroughs under **Field notes**.

Captured on `prototype/interaction-v3`. Read [FINDINGS.md](../../.refinement/core-gameplay/v3/FINDINGS.md) for controlled playtest results, explicit assumptions, and the limits of browser verification. This is a scoped one-encounter experiment, not a replacement full-game rules specification.

## v2 — historical core-loop experiment

Open **[curios.v2.prototype.html](curios.v2.prototype.html)** in a browser by double-clicking it. On macOS, from the project root:

```sh
open prototypes/curios/curios.v2.prototype.html
```

No install, server, network, or saved state. Each HTML file is a complete shareable artifact. Every version is captured in this repository's history; the separate nested prototype repository was removed on 2026-09-18.

Choose an opponent, inspect its Attack or Guard intent, then roll. Select dice for rerolls, Tricks, attack combinations, or defensive combinations. Unused dice earn escalating income. Reorder attacks and inspect the full calculation before committing.

Full-pool offense earns Upgrade, Revive, or Recharge before damage. Revived dice roll once and may extend an existing attack. Resolve the turn, then choose a die to exhaust or sacrifice if an attack gets through. Shops offer permanent dice, upgrades, Charms, Echo, and the bank. Two regular opponents lead to the boss.

For repeatable experiments, select one of eight walkthrough tabs and press its numbered steps in order. Step 1 restarts the experiment. Free play remains available between steps. Some steps explicitly replace state with a comparison fixture. Controlled faces and health tuning are below the walkthroughs. For revival, the growth panel also offers an optional controlled face.

The first inline script contains the portable, DOM-free model. The second is the throwaway presentation and scenario fixtures. Random rolls and shop draws are supplied to the model as action data. No test suite or production architecture is included, following the prototype skill.

Read [CURRENT-RULES.md](../../.refinement/core-gameplay/v2/CURRENT-RULES.md) for the consolidated current decisions and explicitly labelled assumptions; [FINDINGS.md](../../.refinement/core-gameplay/v2/FINDINGS.md) for observed behavior and verification; [RETURN-HANDOFF.md](../../.agents/handoffs/2026-09-15-2234-v2-return-handoff.md) for continuation pointers.

Version 1 is preserved unchanged as [curios.v1.prototype.html](curios.v1.prototype.html), with its original [FINDINGS.md](../../.refinement/core-gameplay/v1/FINDINGS.md). Its prediction, locking, d4, single-damage, and one-face-income rules are historical.

Rules, findings, and playtest notes for every version live in [`.refinement/core-gameplay/`](../../.refinement/core-gameplay); only the runnable artifacts stay here.
