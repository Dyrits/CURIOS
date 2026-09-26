# V7 findings

Recorded 2026-09-26, before the user's first playtest.
The [brief](BRIEF.md) states the question.

## Verified

- The model reproduces the ledger's worked examples. A full house 5 5 5 2 2 scores 326, and four fives score 560.
- On 2 3 4 5 5 5, the search plays a Straight 2–5 with a Pair of 5s for 374 rather than three 5s for 135.
- Charm order changes the result on the same roll. Loaded Die before Quintessence previews 2,394, and the reverse order previews 1,862.
- Double Take turns four 6s into Ensemble ×2, Twin Flame applies twice, and a request for two Pairs is fulfilled, for 3,864.
- A Heckle decays a d6 to d4 [3 4 5 6] with 1 and 2 dormant, and an upgrade restores the same faces (ADR-0001).
- All ten walkthroughs ran in a headless Chromium (Comet driven over the DevTools protocol) with the expected results and no console errors.
- An automated player clicked through a full 18-round run in the browser, including shops and every dialog, without errors.
- Sound was not verified; the headless browser has no audio output.

## Defects found while building

- Momentum could offer an empty dialog when a Heckle resolved just before it had destroyed the only die it could upgrade. The model now reads Momentum's options when it resolves and pays 4 bouquets when nothing is possible.
- "Clear this encounter now" in free play left a pending Heckle that later opened inside the shop. The button now drops pending choices.

## Balance signal

A naive bot played 200 runs at the model level. It always picked the first offered encounter, rerolled non-scoring dice at random, and bought offers at random.
It won 78 runs. Of the 122 defeats, 40 came in rounds 1 to 5, 62 at the round 6 Jury, and 20 after it, 12 of those at the round 12 Jury.
Difficulty looks front-loaded. The first Jury is the main wall, and later goals rarely stop a run once Ovation and Momentum have grown the pool toward 12 dice.
This is a reading of provisional numbers, not a proposal; the goal curve and the Jury multiplier are tuning controls.

## Assumptions made for the prototype

- "Include a Pair" is met by any set of two or more matching dice, so a Three of a kind counts.
- The search maximises score only. It takes a failed Heckle or Scandal if that scores more; a Snub is avoided naturally, because missing it scores zero.
- Block also absorbs a Snub, and Patient Hands' Block counts on the turn it is granted.
- The Overflow turn carries no request.
- Copies in a Charm stack add their effect again, and multiplying Charms apply once per copy.
- When a straight takes one die of a repeated value, the search tries both the weakest and the strongest die of that value.
- Metronome adds one streak step only while its figure already has a streak.
- The lead figure is the highest Applause × Encore after its dice and before figure Charms.
- Request mix per encounter: a Matinée has 3 Wishes, 2 Heckles and 1 Snub. A Soirée has 2 Wishes, 2 Heckles, 1 Snub and 1 Scandal. A Gala or Jury has 1 Wish, 2 Heckles, 2 Snubs and 1 Scandal.
- Request levels follow the ramp: cycle 1 uses levels 1 and 2, cycle 2 levels 2 and 3, cycle 3 levels 3 and 4. Harder encounters draw more requests from the higher level.
- Bounties are 3, 4, 5 and 6 bouquets for Matinée, Soirée, Gala and Jury. The Overflow goal is 1.5 × the goal.
- Prices are 3 per Alteration, 4 per figure level, 6 per Trick or d6, 7 per die upgrade, 4 for the Hermit and 5 for the Oracle. Selling a Charm stack pays half its price per copy.
- A regular round offers all three encounters about two times in three, otherwise two of them.
- Dice are drawn as cubes whatever their size. Body colour gives the size: bone d4, ivory d6, jade d8, lapis d10, gilt d12. Faces above 6 show numerals.

## Placeholders

These are labelled in the notebook and still need design.

- Scandal effects: lose 2 rerolls, −0.5 Éclat for the rest of the encounter, lose 3 bouquets, one hidden die next turn, or the goal rises by 10%.
- Favours: a free Alteration, +2 rerolls next encounter, or a random figure level.
- The concrete request pool per level.
- Overflow-specific Charms, and the Belle Époque naming pass for Charms.

## Playtest feedback, 2026-09-26

The user's first look at V7. Recorded before any change.

1. **Encounter choice is too crowded.** The posters list all six requests in full, with bonuses, and that is too much to read at once. This revisits DECISIONS round 13, answer 1, which chose to show all six in full "to start with".
2. **Unplayed turns lose their request bonuses.** Some bonuses last only for the encounter, such as rerolls or Éclat this turn. Others last for the run, such as bouquets, Mastery and Ovation progress. Reaching the goal early ends the regular turns, so the run-long bonuses of the remaining requests are lost. The user suggests cashing in the bonuses of turns not played. This touches the open question from DECISIONS round 2, answer 4, about pay for unused turns.
3. **The preview belongs in the programme, as in Loaded.** The pending combination and its figures should appear in the left panel before scoring, rather than on the Commit button and in the hint.
4. **The top row is too heavy.** Outlined empty slots and a border around each section clutter the interface. Charms, Tricks and Sleeves should fill an unmarked space as they are gained.
5. **The request strip is too crowded.** Show the current turn's request in full and the others by their type only, with details on hover.
6. **Dice sizes need their own shapes.** A d8 and above look the same as a d6 apart from colour. Each size should have its own 3D model (d4, d8, d10 and d12), rendered as well as the d6.
7. **The shop does not tell its wares apart.** Charms, Alterations, figure levels and special offers share one card style. Each kind should look different.

The Favour on the skip poster is marked as a placeholder because the Favour list is not designed; DECISIONS round 8 and the handoff give only examples, such as a free Alteration or extra rerolls next encounter.

## Questions for the playtest

- Does the cascade read clearly at normal speed, or does it need the figure rows to stay larger?
- Should the automatic search avoid a Heckle when a slightly lower score would fulfil it?
- Is the first Jury too sharp a step, and do cycles 2 and 3 need steeper goals?
- Do Tricks and Alterations get used, or does the reroll budget make them unnecessary?
- Does an encounter with a Matinée's three Wishes feel too safe to pick anything else?
