# V9 playtested, V10's rules settled; build V10 next

Prepared 2026-09-27 02:42 Europe/Paris.

Supersedes: [2026-09-27-0210-v10-rules-settled.md](2026-09-27-0210-v10-rules-settled.md), which predates round 31.

## Resume here

The user played V9 once. Their feedback is in the "Playtest feedback" section of the [V9 findings](../../.refinement/core-gameplay/v9/FINDINGS.md). It was grilled into [DECISIONS](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md) rounds 28 to 31. The user confirmed the summary of rounds 28 and 29 and answered rounds 30 and 31 directly. [CONTEXT.md](../../CONTEXT.md) was updated for High die, Bow, Word of mouth, Shop, Spectacle, Patronage, Trick, Request and Bouquets.

**Next: build V10** in a new session, on a copy of [curios.v9.prototype.html](../../prototypes/curios/curios.v9.prototype.html) (`prototypes/curios/curios.v10.prototype.html`). Include rounds 28 to 31, every interface point from the V9 playtest feedback, and the balance bot updated into `.refinement/core-gameplay/v10/`. Write a V10 brief and findings like V9's, and add a V10 section to the prototypes README. The user asked for the build to happen in another session; no V10 file exists yet.

## What V10 changes, in short

Read rounds 28 to 31 for the exact wording. Where they conflict, the later round wins. The Overflow went back and forth across rounds 28 to 31 and ends **dropped**: round 31 reverses round 30.

- **Requests** only ask for what the pool can make when they are drawn. They read as dice boxes: `[?][?]` for exactly a Pair, `[?][?][+]` for a Pair or more, `|` between parts, `[5][5]` for named values, `[↑]` or `[6↑]` for a High die. The bonus and penalty show as a symbol with the reward beside it. The current request's circle turns green or red depending on whether the current line-up or Mastery fulfils it.
- **Request mix** (Wish / Heckle / Snub / Scandal): Matinée 2/2/2/0, Soirée 1/2/2/1, Gala and Jury 0/2/2/2. The Academy was not discussed; give it the Jury mix.
- **A Scandal on turn 6** whose effect only touches later turns carries over to the next encounter.
- **High die** joins other acts when it is strictly the highest die of the roll. It is a full act, with Ensemble, level, Mastery and streak, and requests may ask for it.
- **No Overflow.** Fulfilled requests pay only their printed bonus, not 2 bouquets.
- **Bow** pays 2 bouquets for each turn left, plus **Word of mouth**: `goal × goal / (4 × score at the Bow)` added to the score of the next encounter played, kept through skipped rounds. A Curtain call or a turn-6 goal earns neither.
- **Bounties**: Matinée 4, Soirée 8, Gala 12, Jury 12. The Jury's 12 is a placeholder; the user gave only 4 / 8 / 12.
- **Dice growth** comes only from the Ovation, Momentum and the Favours "A stagehand joins" and "The luthier".
- **Bow Charms**, as placeholders: Coquette, +1 bouquet per turn left when bowing; Rave Review, Word of mouth ×2.
- **Shop**: at most 6 wares (2 Charms, 1 Alteration, 1 act level from 3, 1 Spectacle, the cycle's Patronage). One random ware is the product of the day at half price, and a refresh redraws it but never the Patronage. Leaving without buying or refreshing pays 1 bouquet per 6 held, at most 6. There are no dice, upgrades or Tricks in the shop. It shows the Charms, Tricks and Alterations held.
- **Spectacle** replaces "Immediate". There should be 6: The Hermit, The Oracle and four placeholders.
- **Patronage**, after Balatro's vouchers: one per cycle, 12 bouquets, on offer until bought or until the Jury. Six placeholders: +1 reroll per encounter, a third Sleeve, a seventh Charm slot, refreshes 1 cheaper, skip payout cap 10, one more act level to choose from.
- **Tricks** come only from Juries, as a choice of 1 of 3. They stack: one Strain step per use, and one more step or target per copy. With both slots full, the player replaces a stack or lets the Trick go. The run still starts with Nudge.
- **Interface**:
  - The Commit disc shows no question mark (it was the placeholder before the preview).
  - The acts stay in place on Commit and the score counts from them.
  - The stage is transparent with no top or bottom border, and the dice get the space saved.
  - Nudging shows as up and down arrows and a cancel cross above the selected die.
  - Dice outside the line-up stay visible, which the user loves.

## Facts a fresh agent would not guess

- The user won their V9 run easily with Still Water and Double Date, without fulfilling requests or rerolling. The bot's "starved" reading (3 wins in 200) does not match human play. Weigh the V10 bot numbers with that in mind.
- In V9's code, `fulfils` treats a part as "or more"; exact parts are new. Request pools are `REQ_POOL` and `COMPOUND_POOL`, the mix is `TYPE_MIX`, the Scandals are `SCANDALS`, the shop is `genOffer` and `fillShop`, and the bounties and goals are in the tuning defaults (`bounty`, `kindMult`). The starting Trick is set where the state is created (`tricks: [{ id: 'nudge' ... }]`).
- The bot extracts the first `<script>` of the page, so the rules model must stay first and DOM-free. The headless tools in `/tmp/v9/` may be gone. [2026-09-27-0111-v9-ready-for-playtest.md](2026-09-27-0111-v9-ready-for-playtest.md) describes how to rewrite them.
- The bot's default policy "clean" calls the curtain while an Ovation is still possible and bows otherwise. With the Bow now paying 2 bouquets per turn left and Word of mouth, that policy needs rethinking, and a bow-always and curtain-always comparison is worth rerunning.
- V9's page text still says requests pay 2 bouquets and that unplayed turns pay nothing, in the Bow dialog, the request stakes, the walkthroughs and the notebook. All of it needs rewriting for V10.
- Some strings contain non-breaking spaces; exact-match edits must copy them from the file.
- There is no `hand-off` skill installed in this environment; this file was written by hand in the usual format.
- Commit directly on `main` and push.

## Suggested skills

- **prototype** for V10, with **frontend-design** for the request boxes and the lighter stage.
- **run** or headless Comet to check it, and **debug** for defects.
- **grilling** with **domain-modeling** for the next playtest's rule questions.
- **unslop** for any writing.
