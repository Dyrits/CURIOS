# V9 findings

Recorded 2026-09-27, before the user's first playtest.
The [brief](BRIEF.md) states the questions.

## What changed from V8

Rules (DECISIONS rounds 22 to 27):

- Only fulfilled requests pay their 2 bouquets. Requests left unplayed pay nothing.
- When the goal falls before the last turn, a dialog offers a Bow or a Curtain call, once. A Bow ends the encounter with its bounty. A Curtain call plays every remaining turn, with its requests and risks.
- The Overflow goal, the Overflow prize and the Overflow turn are gone, and so is the Overflow ratio in the tuning.
- An Ovation needs every request of the encounter fulfilled or warded, so a Bow never earns one. A missed Wish now reads "no Ovation this time".
- The pool holds at most 8 dice. Every die reward (Favour, Ovation, shop, Momentum's Revival) opens a choice when the pool is full: discard a die for the new one, or let it go.
- Each request prints its Mastery, such as "Pair ★★ + Three of a kind ★". Depth sets the stars, and only the named act's stars count.
- Dice land at random across the stage without overlapping.
- The Curtain Call Charm is now Grand Finale. It and Last Call still trigger on turn 6 only.
- The page and the notebook say act and line-up instead of figure and combination.

Interface: see "Interface" below.

## Mock-ups

[curios.v9.mockups.prototype.html](../../../prototypes/curios/curios.v9.mockups.prototype.html) has three variants, each with a performance screen, its Bow or Curtain call state, a shop and an encounter choice, plus the dice setting:

- **A, Several circles**, puts a round stage in the middle, with the performance line as an arc over it and Charms and Tricks as two wings. The request text and the arc overlap, and the bottom row is crowded.
- **B, Composition VIII**, has a black score disc top left, the performance line as a diagonal across the page and the run line down the right edge. The diagonal crosses the request text.
- **C, Point and line**, uses horizontal lines. The run line and the performance line sit at the top with every request labelled, the stage sits in the middle, and Charms and the programme sit along the bottom. The shop has one line per kind of ware, and the encounter choice shows three performances as three lines of requests.

V9 follows C because it was the most legible in screenshots: nothing overlaps, and every request reads without hovering. The assistant chose it first, and the user confirmed on 2026-09-27 that they like C best. The other two variants stay in the file.

## Interface

V9's page follows mock-up C on the playable game:

- A run line of 18 dots runs across the top, with each Jury and the Academy larger and the current round marked. The next Jury rule is named beside it.
- The performance line below it shows the six requests as glyphs, labelled and stamped once played. The current request opens into its text, depth, printed Mastery with the act's scorings so far, and its bonus and penalty. It replaces V8's request cards.
- The score is a large number with a vertical goal bar on the left. The right column holds the rerolls as dots, the Parasols and Safety nets, the Tricks with their Strain and the Sleeves.
- The Charms line up along the bottom left in slot order and still drag to reorder. The programme and the round Commit disc sit on the bottom right.
- The encounter choice, the Bow or Curtain call choice, the shop (one line per kind of ware) and every dialog use the same style. No emoji remains in the page.
- A gear opens the settings menu, with the dice as solids or flat shapes (kept in the address as `?dice=`), sound, the Acts table and the notebook.

A subagent built the restyle and stalled before its own checks. The build was taken over as it stood and checked as below. The only change after that lets labels on the performance line wrap to two lines, because long compound names were cut short. Shop descriptions still stop after two lines with an ellipsis. A third line pushed a Buy button into the next row.

## Verified

After the restyle, in headless Comet:

- The rules model script is byte-for-byte the one the bot runs.
- All 14 walkthroughs finished every step without console errors.
- The automated player finished three runs at a goal scale of 0.3 without errors.
- Screenshots of the title, performance, Bow or Curtain call, cash-out, shop, encounter choice and settings menu, with both dice settings, showed no overlap apart from the wrapped labels noted above.
- Sound was not verified; the headless browser has no audio output.

Before the restyle, with V8's look:

- All 14 walkthroughs ran in headless Comet over the DevTools protocol without console errors. The new "Curtain call and Ovation" walkthrough scores a turn-1 goal, calls the curtain, answers five Wishes, earns the Ovation and replaces a die in a full pool. "Bow after an early finish" bows on turn 1 and earns neither an Ovation nor pay for unplayed requests.
- An automated player clicked through three runs at a goal scale of 0.3. It saw the Bow or Curtain call dialog 14 times, 38 shops, 18 encounter choices, Heckles, Momentum, act levels and a Jury, with no errors. It never earned an Ovation, so the walkthrough is the only check of the Ovation and die placement dialogs.
- The mock-ups rendered all 15 combinations of variant, screen and dice setting without errors.

## Defects found while building

- Choosing Curtain call started the next turn directly, bypassing the pause the walkthroughs rely on, so a random turn was rolled before the scripted one. It now goes through the normal end-of-turn path.
- With one die left under the Fog, that die lands hidden and the preview has nothing to evaluate. The bot crashed on it. V8 had the same case. The bot now skips the preview there; the page was not affected in the checks.

## Balance signal

The [bot](balance-bot.mjs) plays like V8's: first encounter, never skips, rerolls non-scoring dice at random, buys at random, uses a Claque against a failing Heckle, Snub or Scandal. At the goal it calls the curtain while an Ovation is still possible and bows otherwise (policy "clean"). With a full pool it replaces its smallest die if the new one is no smaller.

| Policy at the goal | clean (default) | always bow | always curtain | V8, for reference |
| --- | --- | --- | --- | --- |
| Runs won of 200 | 3 | 0 | 0 | 106 |
| Defeats in rounds 1–5 / at round 6 | 142 / 50 | 145 / 51 | 127 / 54 | 36 / 26 |
| Spent per shop visit / per run | 7.9 / 28 | 7.1 / 22 | 9.3 / 35 | 8.9 / 103 |
| Ovations per cleared encounter | 7.6% | 0.3% | 6.9% | 53% |

Every defeat is a missed goal. None comes from an empty pool.

- **V9 is far harder than V8 for this bot.** The cause is lost growth rather than lost bouquets. Removing only the Overflow prizes from V8 drops it from 106 wins to 22. For a bot that always took the Overflow turn, those prizes (a Charm, a die with a trait or an act level, often) were its main source of power. V8's frequent Ovations added about 2 dice and 4 upgrades a run on top. In V9 the pool ends runs at 3.8 dice on average.
- **Bouquets alone do not fix it.** Adding 3, 6, 10 or 15 bouquets to every bounty wins 2, 6, 4 and 11 runs.
- **Lower goals help only partly.** With the goal scale at 0.7, 0.5 or 0.35, the bot wins 3, 5 and 7 runs, or 8, 15 and 19 with 4 more bouquets per bounty. At 0.3 with 8 or 12 more bouquets it wins 30 and 34, and dies mostly at the Juries. Goals rise about 180 times over the run, and without prizes or Ovations the bot's power does not keep up.
- **Restoring V8's rules inside V9 barely helps.** With pay for unplayed requests and V8's Ovation rule put back, bowing every time, the bot wins 12. The Overflow prizes are the difference.
- **Ovations become rare, as intended.** With the clean policy, 168 of 700 cleared encounters had a Curtain call and 237 played all six requests. 53 of those earned an Ovation, about one in four. Always calling the curtain yields 52 Ovations in 759 encounters.
- **Mastery stays with Pair.** Pair reaches ★ in 90% of runs by round 2 and ★★ in 52%. Three of a kind reaches ★ in 17%, and no other act earns a star in more than 3% of runs. Mastery answered 5.8 requests per run, against 7.6 in V8, partly because only the named act's stars now count.
- **No full pool.** The bot never reached 8 dice, so the replacement choice never came up in bot runs. The walkthrough covers it.

Defaults stay at V8's goals and bounties so the playtest shows the raw effect. The goal scale and bounties are in the Tuning tab.
These readings rest on provisional numbers and a naive bot that never skips and never builds. They are not proposals.

## Assumptions made for the prototype

- The choice at the goal is offered only when turns remain. Reaching the goal on the last turn ends the encounter.
- With Another Hand's seventh turn, the Curtain call plays it too, without a request. An Ovation counts the first six requests.
- With The Needle's three turns, an Ovation counts the three requests played.
- Printed Mastery maps parts to acts: "a Pair" is Pair, "a Three of a kind" is Three of a kind, "a Four of a kind" is Four of a kind, "a Straight" is Straight of 4 and "a Straight of 5 or more" is Straight of 5. Named values keep the act and need ★★★. A compound prints each act at its part's depth, and two parts on the same act print the higher.
- Requests naming no act print the round 27 placeholder: two acts Pair ★★, at least 4 dice Three of a kind ★★, three acts Pair ★★★, at least 5 dice Three of a kind ★★★.
- The Ovation's new d6 is always offered. With a full pool it opens the replacement choice.
- Momentum's Revival is offered with a full pool too, and goes through the same choice.
- A discarded die leaves the run. It does not join the removed dice that Revival can bring back.
- Declining a revived die with a full pool loses that removed die for good.
- The performance indicator shows whether an Ovation is still possible, rather than whether nothing has failed yet.
- V8's other assumptions stand, apart from those about the Overflow and the Mastery mapping.

## Placeholders

- Scandal effects.
- The concrete request pool per depth, and the printed Mastery of requests naming no act.
- Something to replace the Overflow prizes as a source of growth, if the playtest agrees with the bot.
- The Belle Époque naming pass for Charms.

## Questions for the playtest

- Does V9 feel as starved as the bot says, or does a human build enough power from shops and Favours?
- Is the Curtain call a real choice? When do you take it?
- Does the Ovation feel earned now that it needs the whole programme?
- Does variant C read better than V8? Is anything missing from the screen?
- Solids or flat dice?
- What should replace the Overflow prizes: a richer Ovation, prizes on the bounty, cheaper shops, or lower goals?

## Playtest feedback

The user's first V9 playtest, 2026-09-27. Rule questions go to DECISIONS round 28 onward.

Rules:

- Round 1 offered a Straight of 5 as a request, which four dice cannot make.
- High die should combine with other acts, but only when that die shows the highest value of the roll: a Pair of 3s with a 6 scores a High die, a Pair of 6s with a 5 does not. High die should have Mastery, and requests may ask for it.
- The shop should be simpler. Skipping it should pay 1 bouquet for every 5 bouquets held. Tricks should come from Juries only, and dice should be neither bought nor upgraded in the shop. It could offer something like Balatro's vouchers. One random ware per shop is the product of the day, at half price. A shop holds at most 6 wares. It should still show the Charms, Tricks and Alterations the player holds.
- Rename "Immediate" to Special, Spectacle or Event.
- A Scandal that costs 2 rerolls means nothing on the last turn.
- The Curtain call has no real downside, so nobody would bow. A Bow could pay 1 bouquet for each turn left.

Interface:

- The request takes too much of the screen. It should read as dice boxes: `[?][?]` for exactly a Pair, `[?][?][+]` for a Pair or more, `[?]->[?]->[?]->[?]->[+]` for a Straight, with `|` between acts, so `[?][?][+]|[?][?][+]` is two Pairs or more. The bonus and the penalty should be a symbol with the reward beside it.
- The circle around the current request should turn green or red depending on whether the current line-up or Mastery fulfils it.
- The Commit disc shows a question mark, which the user did not understand.
- On Commit, the acts at the bottom disappear and reappear before the score counts. The score should count from what is already shown.
- The user loves that dice outside the line-up stay visible.
- The stage should be transparent on the page's background, with no border above or below, so the dice do not seem to sit in a separate box. The space saved on the request should go to the dice.
- Nudging a die lower or higher should show as a down arrow and an up arrow just above the selected die, with a cancel cross.
