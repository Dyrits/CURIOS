# V10 findings

Recorded 2026-09-27, before the user's first V10 playtest.
The [brief](BRIEF.md) states the questions.

## What changed from V9

Rules (DECISIONS rounds 28 to 31):

- A request asks only for what the pool can make when it is drawn: no more dice than the pool holds, and no value above its highest face. A request stays when the pool later shrinks.
- Requests have exact and open parts. General depth asks open parts (a Pair or more), Qualified adds exact sizes and counts (exactly a Pair, two Pairs), Exact names values (a Pair of 5s, a Straight from 2).
- The High die joins other acts when a die outside every other act shows a value strictly higher than every other die of the roll. It counts toward the Ensemble and has its own level, Mastery and streak. Requests may ask for it, as `[↑]` or `[6↑]`.
- The request mix per encounter (Wish / Heckle / Snub / Scandal) is Matinée 2/2/2/0, Soirée 1/2/2/1, Gala and Jury 0/2/2/2. The Academy takes the Jury's mix. The mix is a tuning control.
- Fulfilled requests pay only their printed bonus.
- A Bow pays 2 bouquets for each turn left and carries Word of mouth, `goal × goal / (4 × score)`, into the next encounter played, through skipped rounds. A Curtain call or a goal reached on the last turn earns neither.
- A Scandal whose effect only touches later turns carries over to the next encounter when the encounter ends on its turn. "The crowd grumbles" costs 2 rerolls next encounter, "Whispers" costs 0.5 Éclat through it, and "Stage fright" hides a die on its first turn.
- Bounties are Matinée 4, Soirée 8, Gala 12 and Jury 12.
- Two Bow Charms join the pool as placeholders. Coquette adds 1 bouquet for each turn left when bowing, and Rave Review doubles Word of mouth.
- The shop holds at most 6 wares: 2 Charms, 1 Alteration, 1 act level from 3, 1 Spectacle and the cycle's Patronage. One ware is the product of the day at half price. A refresh redraws the wares and the product of the day, never the Patronage. Leaving without buying or paying for a refresh pays 1 bouquet per 6 held, at most 6. The shop sells no dice, upgrades or Tricks, and it lists the Charms, Tricks, Alterations and Patronages held.
- Spectacles replace "Immediate". There are six: The Hermit, The Oracle, and four placeholders (The Wheel, +3 rerolls next encounter; The Star, +4 scorings toward the Mastery of your most-scored act; The Lovers, a Parasol and a Safety net; The Magician, every Trick's Strain drops to 0).
- Patronage is one permanent upgrade per cycle at 12 bouquets, on offer until bought or until the Jury. The six placeholders are +1 reroll per encounter, a third Sleeve, a seventh Charm slot, refreshes 1 cheaper, a payout cap of 10 for leaving empty-handed, and one more act to choose from on every act level.
- Clearing a Jury offers 1 of 3 Tricks. A copy of a held Trick stacks: each extra copy adds one step or one target per use, and a use still raises Strain by one step. With both slots full, a new Trick replaces a stack or is let go. The run still starts with Nudge.
- Hot Streak now resets on a lone High die, since the High die can join other acts.

## Interface

- Requests read as dice boxes: `[?][?]` for exactly a Pair, a dashed `[+]` for "or more", arrows between the boxes of a Straight, `|` between parts, numerals for named values, and a black `[↑]` box for a High die. "Two acts" shows two ACT boxes and "at least 4 dice score" shows four dot boxes and a `[+]`.
- Under the current request's dot, centred, sit its dice boxes, then a blue plus with its bonus, then a red minus with its penalty for a Scandal only; a Heckle's and a Snub's fixed penalties are in the tooltip. Its ring turns green when the current line-up or Mastery fulfils it and red when it does not. After the user's first look on 2026-09-27, the turn count, the depth, the verdict and Mastery row, the pointer arrow and the stage's default hint were removed as too much information.
- The stage has no fill and no border above or below. The request takes about 60 pixels less, and the stage, score column and right column start that much higher.
- Nudge shows down and up arrows and a cancel cross just above the chosen die, with no hint text. A stack of 2 adds double arrows.
- The Commit disc shows no question mark.
- On Commit, the acts already in the programme stay and count up from their shown values. The programme is rebuilt only when revealing a hidden die changes the line-up.
- Dice outside the line-up stay visible, dimmed, as in V9.
- The right column fits a third Sleeve, and the Charm line fits a seventh slot.
- The Bow and Curtain call dialog states the Bow's pay and the Word of mouth it would carry. The score column shows Word of mouth when an encounter starts with it, and so does the encounter choice.
- The shop has one line per kind of ware, marks the product of the day with a rose disc, and shows the payout for leaving empty-handed beside the Leave disc. Each ware icon sits on a paper disc, so the line does not run through outlined icons.
- Hovering an Alteration explains the face trait it grants. Hovering the words Parasol and Safety net, wherever they appear, explains them. A Trick shows its next cost as "free" or a bouquet amount.

## Verified

In headless Comet over the DevTools protocol:

- The rules model script is the one the bot runs, extracted from the same file.
- All 19 walkthroughs finished every step without console errors. Six are new: "Bow and Word of mouth" (4 + 10 bouquets and 40 carried, the next encounter starting at 40), "High die joins a Pair", "Exact boxes and the Nudge arrows", "A Jury's Tricks stack" (Nudge ×2), "A Scandal on the last turn" (the next encounter starts with 4 rerolls) and "The shop" (+5 for leaving empty-handed with 34).
- An automated player finished three runs at a goal scale of 0.3 without errors. It saw 15 Bow dialogs, 22 shops, 2 Jury Trick choices, Heckles, Momentum and act levels.
- Screenshots of the title, encounter choice, performance, armed Nudge, Bow dialog, cash-out, shop and settings menu, with both dice settings, showed no overlap. Compound requests on the encounter choice wrapped onto two lines at first; they now stay on one line at a smaller size.
- Sound was not verified; the headless browser has no audio output.

## Balance signal

The [bot](balance-bot.mjs) plays like V9's: first encounter, never skips, rerolls non-scoring dice at random, buys each ware with even odds, and uses a Claque against a failing Heckle, Snub or Scandal. At the goal, "clean" calls the curtain while an Ovation is still possible and bows otherwise. A Jury's Trick joins its stack or an empty slot, or replaces a random slot half the time.

200 runs at the default goals:

| Policy at the goal | clean | always bow | always curtain | V9 clean, for reference |
| --- | --- | --- | --- | --- |
| Runs won | 0 | 1 | 1 | 3 |
| Defeats in rounds 1–5 / at round 6 | 32 / 105 | 30 / 120 | 40 / 112 | 142 / 50 |
| Bouquets from Bows per run | 20 | 35 | 0 | – |
| Spent per run | 52 | 58 | 32 | 28 |
| Ovations per cleared encounter | 13.8% | 0.7% | 14.4% | 7.6% |

Runs won at lower goal scales:

| Goal scale | clean | always bow | always curtain |
| --- | --- | --- | --- |
| 0.7 | 1 | 1 | 2 |
| 0.5 | 14 | 3 | 3 |
| 0.35 | 14 | 4 | 6 |

Every defeat is a missed goal.

- **The first Jury is the wall.** V9's bot mostly died in rounds 1 to 5. V10's reaches round 6 and dies there in 50 to 60% of runs. At lower goal scales the Juries at rounds 6 and 12 take most runs. The Jury's goal multiplier of 2.5 has not changed, while the bot's pool ends runs at 4 dice.
- **The Bow is worth something now.** Always bowing earns 35 bouquets per run and spends 58, the most of any policy. Mixing both, as "clean" does, wins most once goals are lowered (14 of 200 at 0.5, against 3 for either pure policy).
- **Word of mouth is modest.** It averages 13% of the next goal when carried. The largest was 91% of the next goal; the bot did not record which Charms or encounters produced it. It never reached the next goal in these runs.
- **The High die takes over Mastery.** It is scored on most turns now, so it reaches ★ in 96% of runs by round 3 and ★★★ in 45% by round 7 (Pair: 97% and 34%). Its requests then cost nothing, and Mastery answers 14 requests per run against 6 in V9.
- **Leaving the shop empty-handed is not a strategy for this bot.** Never buying collects 19 bouquets per run and wins none; most of those runs end by round 6.
- **Juries rarely hand out Tricks** in bot runs: 0.3 per run, because the bot seldom clears the first Jury.
- **Ovations double** under "clean" (13.8% of cleared encounters against 7.6%). Likely causes, not isolated: Galas and Juries hold no Wish, and Mastery answers High die requests early.

The user won a V9 run easily without fulfilling requests or rerolling, so this bot understates a human. These readings rest on placeholder numbers and a bot that never skips and never builds. They are not proposals.

## Assumptions made for the prototype

- A pool's reach counts Sixth Die's extra die. A request needing more dice than the pool holds is redrawn, at a lower depth after 20 tries, and falls back to a Pair or more.
- "Two acts" needs 3 dice (a Pair and a High die) and "three acts" 5. A Straight "from v" names its lowest value.
- "Two acts" may be a Pair and a High die. "At least 4 dice score" and the act counts still need an act other than a High die, as in V9.
- An exact Pair is not satisfied by a Four of a kind through Double Take.
- A later-turn Scandal carries over whenever the encounter ends on its turn: the last turn, or a Bow on that turn. "The critics" and "Bouquets withdrawn" stay immediate.
- Word of mouth is rounded down, replaces any unspent Word of mouth, and counts in the new encounter's score from the start. It can bring a Bow offer after turn 1.
- A Bow on the seventh turn granted by Another Hand is possible and pays for the one turn left.
- The product of the day is never the Patronage. Its half price rounds down, at least 1.
- A free refresh from a Favour keeps the payout for leaving empty-handed. Selling a Charm keeps it too.
- The Patronage offered after rounds 1 to 5 is cycle 1's, after rounds 6 to 11 cycle 2's, and after rounds 12 to 17 cycle 3's. Each is drawn once among those not yet held.
- "One more act level to choose from" applies to the shop's act level and to the Favour "A word from a critic".
- A stacked Nudge or Whistle offers every step count up to its copies. A stacked Echo takes up to that many targets, and Exchange that many swaps.
- A Jury's Trick is offered after the Bow or the last turn, before the Ovation and the shop.
- Die traits no longer come from any ware; only free play grants them.
- V9's other assumptions stand, apart from those about request pay.

## Placeholders

- Scandal effects.
- The request pool per depth and the printed Mastery of requests naming no act.
- Four Spectacles, all six Patronages, and the Bow Charms Coquette and Rave Review.
- The Jury's bounty of 12, set equal to the Gala's.
- Patronage names.
- The Belle Époque naming pass for Charms.

## Questions for the playtest

- When do you bow, and when do you call the curtain? Does Word of mouth change which performance you pick next?
- Do the dice boxes read at a glance? Are `[?][?]` and `[?][?][+]` clear without the tooltip?
- Does the green or red ring help before you commit?
- Does the stage without a box give the dice enough room?
- Do the Nudge arrows above the die work better than the buttons in the hint?
- Is the shop clearer with six wares? Do you leave empty-handed on purpose?
- Is a Patronage worth 12 bouquets? Which one did you buy first?
- Does the High die feel right as a full act, now that its Mastery comes quickly?
- Does the run still feel as easy as V9 did for you, or does the first Jury bite?

## Playtest feedback

The user's first V10 playtest, 2026-09-27. Rule questions went to DECISIONS round 32.

Rules:

- The game is too easy. The user had far more bouquets than they could spend, and reached the goal on turn 1 or 2 of every encounter, Galas included.
- The bot loses too easily next to a human. The user plays for the requests and maximizes score when no request needs answering.
- The Sixth Die should not take the pool past 8 dice. It should instead offer a copy of a die already held, so it is worth buying.
- Prices should be die values or multiples of 6 where possible.

Interface:

- Charms should be reorderable in the shop too, by dragging.
- A Charm on sale that the player already holds should show that buying it makes a stack.
- "Charms, in slot order" and the empty-area hint are unnecessary.
- The verdict line under the acts ("Misses the Heckle; a Parasol will take it") repeats what the request above already shows. A Parasol that will absorb the miss should instead mark the request symbol at its top right, and Mastery answering the request should mark it with a star. A Claque needs no mark: the player plays it by hand.
- The acts should take one row each, up to 4, with Ensemble and Éclat on the right instead of one row for everything.

The other playtest questions (Bow or Curtain call, dice boxes, rings, Nudge arrows, the shop, Patronages, High die) drew no complaint: "seems quite good".
