# V11 findings

Recorded 2026-09-27, after the user's live play of V11 that afternoon and before the V11 playtest. Updated the same evening after the playtest: DECISIONS round 33 is applied to V11 in place.
The [brief](BRIEF.md) states the questions.

## What changed from V10

Rules (DECISIONS round 32):

- Goals are three times V10's (goal scale 3, answers 1 and 16). Prices double (price scale 2). The Bow still pays 2 bouquets per turn left.
- Bounties are Matinée 6, Soirée 12, Gala 18 and Jury 24 (round 33, answer 2).
- A new act table: Encore is the number of dice in the act and Applause doubles with each die, from High die 6 / 1 to Eight of a kind 768 / 8 and from Straight of 4 36 / 4 to Straight of 8 576 / 8. Six, Seven and Eight of a kind and Straights of 6, 7 and 8 are separate acts. A level adds the base again (round 33, answers 20 and 21).
- Mastery gives a star every so many scorings, from 16 for a High die to 2 for Eight of a kind (round 33, answer 22).
- The line-up is the arrangement with the highest sum of Applause × Encore, before Ensemble and Éclat, so a straight keeps its top die (round 33, answer 23).
- A scaled price snaps to the nearest of 4, 6, 8, 10, 12, 18, 24, 30 and 36, ties rounding up. The product of the day's half price snaps down to the same set (answer 2).
- The Sixth Die is gone. The Twins, a Spectacle for 24, gives an exact copy of a die the player chooses, with its size, face upgrades and traits (answer 3). The name is a placeholder.
- The pool never holds more than 8 dice, so a line-up has at most 4 acts (answer 4).
- The Ovation's choice comes before the "cleared" screen. A Jury cleared with an Ovation now offers the Ovation first and the Trick after (answer 12). The Trick choice also comes before the "cleared" screen (round 33, answer 19).
- The "cleared" screen offers Skip the shop. It goes straight to the next round and pays 2 bouquets per full 6 held, at most 12. Leaving a shop after seeing it pays nothing (answers 13 and 22; round 33, answers 3 and 4).
- A run starts with 6 bouquets (answer 17).
- The line-up stays the highest-scoring arrangement. When it misses the request and another arrangement answers it, a "Fit the Heckle" button (or the request's type) switches to the best one that does, and "Fit the highest score" switches back, for the turn (answer 23).

## Interface

- The current request's symbol carries a mark at its top right: a star when Mastery answers it, a Parasol or Safety net when one will absorb the miss (answer 5). The verdict line under the acts is gone. Other requests have no labels, only dice boxes and marks, with the words in their tooltips (answer 20).
- A Scandal's penalty sits on its own line under the bonus (answer 11).
- The programme shows one row per act, up to 4, with Ensemble and Éclat in a column on their left (answers 6 and 10). It no longer names the line-up (answer 29). The name stays in the log, the Fit tooltip and the rules, where Repertoire counts line-ups by name.
- A tooltip defines the game's keywords it names at its bottom, under a rule, without underlining them (answer 14; round 33, answer 8).
- Die sizes read D4 to D12 everywhere on screen. A die in a choice shows its showing face and "D6 → D8", "D4 → destroyed" or "D6" beneath; hovering it shows all its faces (answer 25).
- The Charms run down the far left as icons only, in slot order, with names and states in the tooltip (answers 18 and 26). A Charm's effect pops to the right of its icon (answer 28). The shop lets Charms be dragged to reorder them, and a Charm on sale that is already held shows the stack buying it would make, such as `×2` (answer 7).
- The score sits along the bottom left, with the goal bar under it filling left to right. The key to the request stamps is gone (answer 18).
- The stage runs from x 140 and is 890 wide. Sorted rows start at its left edge (answer 21). Floating counts stay inside the stage (answer 24). The Nudge arrows follow the stage when it moves.
- Every choice during play, the Bow or Curtain call included, opens as a band from the top of the Charms column to just above the score and the programme. The score, the programme and the Commit disc stay in view (answers 19 and 27).
- Half a second after a roll settles, the dice slide into one row per act of the previewed line-up, sorted by value. The dice outside it gather in the disc at the top right (answer 15). The gear menu turns it off. Adopted in round 33, answer 5.

## Verified

- The user played V11 live on 2026-09-27 and asked for changes one at a time. Each was checked in a headless Comet screenshot or a single walkthrough before it was pushed.
- After the last change, all 22 walkthroughs ran to their last step in headless Comet with no console errors. Three are new since V10: "The Twins and a stack in the shop", "Four acts and the request marks" and "Fit the request or the score".
- The rules model script is the one the bot runs, extracted from the same file.
- Sound was not verified; the headless browser has no audio output.

## Balance signal

The [bot](balance-bot.mjs) plays like a human (answer 8), as the header of the script describes. While the turn's request is unmet and the pool could build it, the bot keeps the dice that build toward it and rerolls the rest, up to 3 times. Otherwise it keeps its scoring dice and rerolls the others, spending about its share of the rerolls left. It fits a missed Snub always, a Heckle or Scandal unless only the score reaches the goal, and a Wish when that costs at most a fifth of the score. In the shop it buys the ware that raises its mean score most per bouquet over 64 fixed rolls, and it skips the shop when it cannot afford the cheapest Charm. It plays the first encounter offered, never skips a round and never uses a Trick. Its results are a reading, with no target win rate.

200 runs at the defaults (goal scale 3, price scale 2):

| Policy at the goal | clean | always bow | always curtain |
| --- | --- | --- | --- |
| Runs won | 5 | 0 | 1 |
| Defeats in rounds 1–5 / at round 6 | 85 / 62 | 89 / 85 | 112 / 48 |
| Bouquets from Bows per run | 8 | 20 | 0 |
| Spent per run | 37 | 39 | 24 |
| Ovations per cleared encounter | 44.9% | 1.0% | 45.8% |

The "clean" policy at lower goal scales:

| Goal scale | Runs won | Median round reached | Spent per run | Ovations per cleared encounter |
| --- | --- | --- | --- | --- |
| 1 | 66 | 18 | 96 | 37.3% |
| 2 | 18 | 6 | 58 | 44.7% |
| 3 | 5 | 6 | 37 | 44.9% |

Every defeat is a missed goal.

- **The bot is well below the user.** The user called goal scale 2 "still a little easy". The bot wins 18 of 200 runs there. It never uses a Trick, never skips a round and rerolls without regard to its Charms. Treat these numbers as a floor.
- **Answering requests carries the bot.** With request chasing turned off, it wins 2 of 200 runs at goal scale 2 instead of 18, and Ovations fall from 45% to 9% of cleared encounters. Rationing rerolls also helps. Spending them freely wins 9.
- **At goal scale 3, the bot dies early.** 85 of 200 runs end in rounds 1 to 5, against 38 at goal scale 2. The median run reaches the first Jury either way.
- **Bouquets are scarce for the bot.** It spends about 8 per shop visit and ends runs with about 5. In V10 the user had more bouquets than they could spend.
- **Skip the shop never paid the bot.** It skips only below 6 bouquets, where the payout rounds down to 0. The payout starts at 6 bouquets held and reaches its cap at 36, when a human would shop.
- **The bot's pool stays small.** It ends runs with about 5 dice. Ovations add dice, Heckles take the smallest one, and The Twins at 24 almost never pays off in mean score.
- **Mastery still answers many requests**: 16 of the 26 the bot fulfils per run. High die and Pair reach ★★★ in about a third of runs by round 6.
- **Fit comes up about once every two runs.** The bot fitted the request 81 times out of 107.

These readings rest on placeholder numbers and a heuristic bot. They are not proposals.

### After round 33

200 runs at goal scale 3 and price scale 2, with the new bounties and Skip the shop payout. The bot's rules are unchanged.

| Policy at the goal | clean | always bow | always curtain |
| --- | --- | --- | --- |
| Runs won | 17 | 7 | 15 |
| Defeats in rounds 1–5 / at round 6 | 87 / 51 | 80 / 74 | 94 / 53 |
| Bouquets from Bows per run | 9 | 28 | 0 |
| Spent per run | 59 | 61 | 47 |
| Ovations per cleared encounter | 43.8% | 1.3% | 45.7% |

- **The bounties more than triple the bot's wins**: 17 of 200 at goal scale 3, against 5. At goal scale 2 it wins 60, against 18. Spending per run rises from 37 to 59.
- **Early defeats barely move.** 87 runs still end in rounds 1 to 5. The gain shows at and after the first Jury, once the extra bouquets have bought levels and Charms.
- **The bot still never skips the shop.** It skips only when it cannot afford the cheapest Charm, below 6 bouquets, where the payout is 0. Its skip rule was not changed, so the new payout is untested by the bot.

### After the new act table

200 runs at goal scale 3 and price scale 2, after round 33, answers 20 to 23. The bot's rules are unchanged.

| Policy at the goal | clean | always bow | always curtain |
| --- | --- | --- | --- |
| Runs won | 7 | 1 | 7 |
| Requests answered by Mastery per run | 7.8 | 0.9 | 8.8 |
| Ovations per cleared encounter | 33.1% | 0.8% | 35.2% |

- **The run is harder**: 7 wins against 17 with the old table, and 29 against 60 at goal scale 2.
- **Mastery carries far less**: 7.8 requests per run, against 18.7. Pair earns its first star in 55% of runs, at a median of round 4; High die in 65%, at round 5. Straight of 4 reaches a star in 8% of runs, and no act past Straight of 6 reaches one.
- **The big kinds lost Encore**: Four of a kind went from Encore 7 to 4 and Five of a kind from 12 to 5, so they score about half what they did. This, more than Mastery, may explain the lower win rate.
- **The 1 2 3 4 5 6 7 roll the user reported** now plays as a Straight of 7 for 2,415, where the split into Straight of 6 and High die had played for 1,760.

## Assumptions made for the prototype

- The product of the day's half price, when below 8, halves and rounds down.
- Cancelling The Twins at the die choice cancels the purchase.
- `E.extras` stays in the model, but nothing fills it now.
- The Patronage "A savings book" raises the Skip the shop cap by 8, to 20, scaling its old 10 over 6 to the new cap of 12.
- V10's other assumptions stand.

## Placeholders

- The Twins' name.
- Scandal effects.
- The request pool per depth and the printed Mastery of requests naming no act.
- Four Spectacles, all six Patronages, and the Bow Charms Coquette and Rave Review.
- The Belle Époque naming pass for Charms.

## Questions for the V11 playtest

- At goal scale 3, does the run bite? Where does it get hard: the early rounds, the first Jury, or later?
- Do bouquets run short now? Do you skip the shop, and at how many bouquets?
- Sorting the dice after each roll: keep it or drop it?
- The Charms in a column on the left and the score along the bottom: keep it or go back?
- Do the request marks and the act rows say enough without labels and the line-up's name?
- Do the keyword popups help or get in the way?
- When the Fit button appears, which do you choose?
- Is The Twins worth 24?

## Playtest feedback

The user's V11 playtest at goal scale 3, 2026-09-27. Every answer went to DECISIONS round 33.

Rules:

- The difficulty seems alright now.
- Bouquets run a bit short. The bounties rise to 6, 12, 18 and 24.
- The user did not skip the shop. The payout rises to 2 bouquets per full 6 held, at most 12.
- The Twins is worth 24.

Interface:

- Sorting the dice after each roll stays on by default, with the gear menu to turn it off.
- The Charms on the left and the score at the bottom stay.
- The request marks and the act rows say enough without labels.
- The keyword popup beside the tooltip was maybe too much. The definitions move to the bottom of the tooltip, and the underline goes.
- The user has not met the Fit button yet. It stays as it is.

Process:

- The user asked when prototyping ends, since the prototypes were becoming the implementation. One more V11 playtest closes it; the specification and the real implementation follow (round 33, answers 12 to 16).

## Questions for the last playtest

- With the new act table, is the run too hard now? Does Pair play feel too strong once levelled?
- Do the Mastery stars come at a good pace?

- With bounties of 6, 12, 18 and 24, do bouquets still run short, or do they pile up again?
- Do you skip the shop now that it pays 2 per 6? At how many bouquets?
- Do the definitions at the bottom of the tooltip read well, or are some tooltips too long?
- If the Fit button appears, which do you choose?
