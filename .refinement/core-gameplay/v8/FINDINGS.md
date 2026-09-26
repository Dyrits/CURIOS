# V8 findings

Recorded 2026-09-26, before the user's first playtest.
The [brief](BRIEF.md) states the question.

## What changed from V7

Rules (DECISIONS rounds 15 to 20):

- A fulfilled request pays 2 bouquets plus its bonus. When the goal is reached, each request not yet played pays its 2 bouquets at cash-out.
- Bonuses last for the encounter. Heckles, Snubs and Scandals offer +1 reroll or −1 Strain on a Trick. Wishes offer +2 rerolls, a Parasol, a Safety net, or a free Alteration if a Sleeve is empty. Éclat-this-turn and Mastery progress are gone from bonuses.
- An encounter is clean when every played request is fulfilled or warded. A clean encounter earns an Ovation: 6 bouquets, a new d6, or 2 die upgrades. The cumulative count of six is gone.
- Parasols and Safety nets replace Block and Aegis. Both are run-long counters spent automatically. Soft Landing grants a Safety net, and Patient Hands, Sheltering and Aftercare grant a Parasol, each once per encounter. The Claque sits in a Sleeve and is sold among Alterations. Clicking it answers the turn's request.
- Mastery gives stars at 6, 12 and 24 scorings and no longer adds levels. Each star lets its figure answer one more depth: General, Qualified, Exact. A covered request shows as covered when its turn begins. A scoring that earns the needed star fulfils the request on the spot.
- Requests carry a depth drawn from the cycle's mix. A Matinée leans toward the easier end and a Gala, Jury or the Academy toward the harder. Compounds appear from cycle 2.
- There are ten Favours, drawn without repetition within a cycle. The redraw Favour is left out of cycle 3, which only holds the Academy. The doubling Favour applies the next one twice.
- New Charm: Stage Door, ×(1 + 0.25 per round skipped) Éclat.

Interface (V7 playtest points 1 and 3 to 7):

- Posters show the six requests as coloured type chips in turn order, with full text, depth and bonus on hover. Goal, Overflow goal, bounty and prize stay in full.
- Before commitment, the programme previews the combination dimmed, with its figures and a line saying what happens to the request. The Commit button and the hint no longer carry it. The first build also previewed Ensemble, Éclat and the total; playtest point 3 below removed them.
- The top row has no frames and no empty slots. Charms, Parasol and Safety net tokens, Tricks and Sleeves appear as they are gained.
- The request strip shows the current request in full and the others by type and turn number, with details on hover and a stamp once played.
- Each die size has its own solid: a bone tetrahedron, the ivory cube, a jade octahedron, a lapis trapezohedron and a gilt dodecahedron. Solids other than the cube show numerals, with 6 and 9 underlined.
- Shop wares look different by kind. Charms are playing cards with a rarity band, Alterations are perforated cloakroom tickets, figure levels are star charts, and special offers are velvet medallions.
- The stat boxes show Ovations earned and whether the current performance is still clean. Stars show on the figure rows and in the Figures table.

## Verified

- All 14 walkthroughs ran in headless Comet, again after the playtest fixes, over the DevTools protocol. Results matched their descriptions, with no console errors:
  - the full house still scores 326, and the Charm-order turn scores 2,394;
  - Patient Hands' Parasol shelters the same turn's Heckle, and a held Safety net keeps a Snub's score;
  - Pair at one star answers a Snub for "a Pair" on a roll of 1 3 5 6;
  - Pair at 11 scorings earns its second star by scoring and answers "two Pairs" on the spot;
  - the Claque answers a Heckle for a Straight;
  - finishing on turn 1 pays 10 bouquets for five unplayed requests and opens the Ovation choice;
  - two skips turn a doubling Favour and a d6 Favour into two d6s.
- An automated player clicked through three seeded runs in the browser, including one 18-round victory. The runs covered skips, shops, Claque use and every dialog, with no errors.
- Sound was not verified; the headless browser has no audio output.

## Defect found while building

- The dodecahedron's face normals were first taken from the wrong icosahedron orientation. Every face then held one vertex, and the page script stopped. This was caught by the first headless load and fixed.

## Balance signal

The [bot](balance-bot.mjs) played 200 runs at the model level. Like V7's, it takes the first offered encounter, never skips, rerolls non-scoring dice at random and buys offers at random. Unlike V7's, it takes every Overflow turn, uses a Claque when the roll would miss a Heckle, Snub or Scandal, and picks each reward at random. Its win rate is therefore not comparable with V7's 78 of 200.
Run with `node .refinement/core-gameplay/v8/balance-bot.mjs 200 [bouquets per request]`.

| Bouquets per request | 2 (default) | 1 | 0 |
| --- | --- | --- | --- |
| Runs won of 200 | 110 | 83 | 53 |
| Defeats in rounds 1–5 / at round 6 | 36 / 26 | 59 / 31 | 71 / 52 |
| Spent per shop visit | 8.9 | 8.0 | 5.1 |
| Spent per run | 108 | 82 | 41 |
| Paid for unplayed requests per run | 100 | 39 | 0 |
| Bouquets left at the end | 126 | 45 | 7 |
| Ovations per cleared encounter | 55% | 50% | 45% |

At 2 bouquets per request, a run spends 108 bouquets: 46 on figure levels, 30 on special offers, 27 on Charms and 6 on Alterations.

- **The economy inflates, as feared** (round 17, answer 4). At 2 bouquets per request, unplayed requests alone pay about 100 bouquets a run, as much as the bot spends in every shop combined. The bot buys each offer only half the time, so it leaves bouquets unspent, but the scale holds. At 0 the bot spends almost everything and still wins half as often.
- **Finishing early dominates Ovations** (round 17, answer 7). Of 2,550 cleared encounters, 1,196 (47%) reached the goal on turn 1, and 915 of the 1,393 Ovations (66%) came from them. Encounters with 4 or more played requests earned an Ovation only 15% of the time. The clean-performance rule mostly rewards overkill rather than answering the crowd. The Ovation rate rises from 38% in cycle 1 to 70% in cycle 3, as pools grow faster than goals.
- **Ovations are frequent**: 7 per run against the one d6 per six fulfilled requests of V7.
- **Mastery reaches Pair and Three of a kind, rarely the rest.** The table gives the share of runs earning each star and the median round it came.

| Figure | ★ | ★★ | ★★★ |
| --- | --- | --- | --- |
| Pair | 97%, round 3 | 86%, round 6 | 67%, round 11 |
| Three of a kind | 72%, round 7 | 55%, round 13 | 15%, round 17 |
| Straight of 4 | 40%, round 13 | 11%, round 17 | 0% |
| Straight of 5 | 22%, round 16 | 6%, round 18 | 0% |
| Four of a kind | 38%, round 15 | 6%, round 18 | 0% |
| Straight of 6+, Five and Six of a kind | 5% or less | 0% | 0% |

A request for "a Straight" counts any straight figure's stars, but each straight length is mastered separately. Stars on straights and larger n of a kind therefore come too late to matter. Mastery answered 7.6 of about 29 played requests per run.

These readings rest on provisional numbers and a naive bot. They are not proposals.

The tables above predate the playtest fix to downgrades (DECISIONS round 21). Rerun afterwards at 2 bouquets per request, the bot won 106 runs instead of 110. It spent 103 bouquets per run, collected 95 for unplayed requests, and earned an Ovation in 53% of cleared encounters, 67% of them from turn-1 finishes. The patterns hold.

## Assumptions made for the prototype

- A request part is answered by Mastery through any figure that satisfies it. "A Pair" counts Pair, Three, Four, Five and Six of a kind, and "a Straight" any straight. The best star count among them counts.
- "Two Pairs" and "two Three of a kinds" are counts, so they are Qualified and need two stars on that figure.
- Request pool by depth. General: a Pair, a Three of a kind, a Straight. Qualified: a Straight of 5 or more, a Four of a kind, two Pairs, two figures, at least 4 dice scoring. Exact: a Pair, a Three of a kind or a Straight naming a value, three figures, at least 5 dice scoring. From cycle 2, 30% of requests are compounds that add a Pair or a Three of a kind to a part of the drawn depth.
- The encounter's lean multiplies the cycle weights by 1.5 / 1 / 0.5 for a Matinée, 0.5 / 1 / 1.5 for a Gala or Jury, and 0.3 / 1 / 1.7 for the Academy.
- Wards granted by a turn's scoring can ward that same turn's request, as V7's Block did.
- Aftercare's Parasol comes only after a Heckle actually decays a die.
- "−1 Strain on a Trick" eases the Trick with the most Strain. A Wish's free Alteration is lost when both Sleeves are full.
- The Claque is sold among Alterations for 3 bouquets. The Alteration Favour never offers it.
- A free Charm from a Favour applies to the first Charm bought in the next shop, and survives refreshes.
- Favours needing a choice (Alteration, figure level, die upgrade, Claque) open their dialog at once, before the next bill.
- On the solids, the showing face points up toward the viewer, as on the d6. A real d4 reads at its top vertex instead.
- V7's other assumptions stand: goals, bounties, prices, request type mix per encounter kind, and search behaviour.

## Placeholders

- Scandal effects.
- The concrete request pool per depth (above).
- Overflow-specific Charms, and the Belle Époque naming pass for Charms.

## Playtest feedback, 2026-09-26

The user's first look at V8. The user finds much of the interface ugly and expects a broader rework; that is acceptable for a prototype. The minor fixes below went in the same day.

1. **Encounter choice: icons for requests.** The poster chips named the request type in words. *Fixed*: each chip shows an icon above its turn number: a star for a Wish, a thrown tomato for a Heckle, a raised fan for a Snub, a newspaper for a Scandal. The chip colours and the hover text are unchanged. The request strip above the stage still names types in words.
2. **A decayed d6 should read 1 2 3 4.** The user drops the idea of keeping the highest values. *Fixed*: a downgrade now hides the two highest active faces, so a decayed d6 becomes a d4 [1 2 3 4] with 5 and 6 dormant. An upgrade restores them. Recorded as DECISIONS round 21, with ADR-0001 amended and CONTEXT's Die downgrade updated.
3. **The preview gave the total away.** Showing the combination in the programme is welcome, but showing its total loses the moment of counting on commit. *Fixed*: the preview lists the combination and its figures at base Applause × Encore. Ensemble and Éclat show "–" and the total "?". The glow that marked a goal-reaching roll is gone. The request line stays.
4. **No size label under the dice.** The solid already shows it. *Fixed*: only Sixth Die's extra die keeps a label.
5. **Hovering a die should show all its faces, as in Loaded.** *Fixed*: the tooltip draws every face as a small tile in the die's material, or its trait's. Traits show as coloured dots, the showing face is outlined, dormant faces are faded, and each trait present is explained below.
6. **The Performance box should be an icon.** *Fixed*: a rose while the performance is clean, a wilted rose once it is not, with the explanation on hover.
7. **Nudge should act on the selected die.** *Fixed*: dice already selected, in click order, become the targets of the Trick or Alteration you click next. With a die selected, Nudge goes straight to the direction buttons. Echo and Exchange with two dice selected apply at once, and an Alteration takes up to its maximum.

To rework later: the interface overall, in particular the top row, the request strip and the programme's layout.

## Questions for the playtest

- Does the preview in the programme make the Commit decision easier than V7's hint line?
- Do the request chips on the posters carry enough to choose an encounter, or is hovering a chore?
- Do Mastery stars feel earned, and do covered requests read clearly when a turn begins?
- Is the Claque worth a Sleeve next to an Alteration?
- Should an Ovation need a minimum number of played requests, or should unplayed requests stop paying?
