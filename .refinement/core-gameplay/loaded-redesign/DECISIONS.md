# Loaded-inspired redesign: decision ledger

Started 2026-09-26 in a grill-with-documentation session.
Source of inspiration: [Loaded](https://dyrits.github.io/AI-XPERIENCE/pages/loaded.html), a Balatro-like dice game with ordered Jokers, Glyph and Star consumables, and a fixed hand budget per blind.
This ledger supersedes V5 rules only where a decision below says so; everything else in [V5 FINDINGS](../v5/FINDINGS.md) stands until revisited.

## Round 1, 2026-09-26

1. **Scoring ledger: hybrid Chips × Mult.**
   Chips = the hand's base Chips + each scoring die's face × power.
   Mult = the hand's base Mult + 2 per streak step.
   Charms add Chips, Mult, or multiply Mult in their slot order.
   Open: whether progression becomes hand levels, and how All-different's exponential streak survives.
2. **One automatic hand per turn.**
   The whole roll is evaluated and a single hand scores; the player no longer chooses groups.
   Whole-roll hand types such as Three pairs and Six of a kind exist.
   Rerolls become an encounter budget of up to 6, spent on any turn.
3. **Balatro ranking.**
   The highest-ranked hand type present wins, from a fixed visible table.
   The user asked whether a Small straight or Four of a kind wins; Loaded ranks Four of a kind higher (Balatro likewise ranks it above Straight).
   Open: the extended table for larger pools.
4. **Six turns; missing the goal ends the run.**
   An encounter has 6 scoring turns.
   Overflow is one extra turn, offered when the goal is reached but the Overflow goal is not.
   Failing the goal after 6 turns ends the run; separately, an empty dice pool also ends it.
   Dice may decay or be destroyed without ending the run while at least one remains.
5. **Slots.**
   2 Trick slots, 2 consumable slots, and 6 or 12 Charm slots (undecided).
   Trick pricing example from the user: uses cost free, 2, 4, 8, 16, 32 within an encounter; at the next encounter the price drops one step (back to 32, not 64), so using a Trick once per encounter keeps it free.
   Open: confirm this reading and whether "buy an extra trick" means an extra use or a third slot.

## Round 2, 2026-09-26

1. **Strain confirmed.** A Trick use costs 0 at Strain 0, else 2^Strain coins, and raises Strain by one; each new encounter lowers it by one. "Buying an extra trick" means paying for extra uses, not a third slot. The term Trick reset is retired; Momentum loses its Trick-reset option, and Momentum itself awaits review.
2. **6 Charm slots**, one trigger position per stack. Replacing a stack discards it entirely.
3. **Ranking**: High die < Pair < Two pair < Three of a kind < Small straight < Full house < Three pairs < Large straight < Four of a kind < Two triples < Straight of 6 < Five of a kind < Six of a kind, then larger n of a kind. High die scores. All-different is dropped.
4. **Reaching the goal stops the encounter**; one optional Overflow turn follows if the Overflow goal is not yet reached. Pay for unused turns is not yet confirmed.
5. **Combination levels only through consumables.** Automatic progression is dropped.

Also raised by the user: the theme changes. No real opponents; stages like Balatro's blinds; setting to choose among cyberpunk laser, steampunk, or Belle Époque. This puts intents, Threats, Breaks, Nullify, Hex, and escalation under review.

## Round 3, 2026-09-26

1. **Setting: Belle Époque.**
2. **Stage choice, not a fixed sequence.** Each round offers 2 or 3 score goals with different reward levels. A round can be skipped for a reward usable in the next round, with no money. Open: whether a rule-modifying boss stage remains, and run length.
3. **Consumables.** Level consumables (Stars) apply on purchase. Face consumables are valued because they can be used mid-encounter rather than preparing dice beforehand. Utility consumables are kept. The user is unsure whether the families draw from separate pools. The user would still like a progression system alongside Stars and asked for suggestions; this partly reopens round 2's answer 5.
4. **Intents stay.** Every Loaded Joker is imported as a Charm, and V5 Charms stay where still relevant after the rework. Since there is no opponent, the source of intents is open.
5. **Money.** Unused-die income is removed; a face consumable could grant a face a coin effect instead. One bounty per stage. A variety bonus pays 1 coin per distinct combination scored. Pay per unused turn is "maybe". Interest was not explicitly addressed.

## Round 4, 2026-09-26

1. **Run structure.** 18 rounds beat the game: 5 regular rounds then 1 Jury round, repeated 3 times. Regular rounds keep the 2–3 engagement choice and the skip option from round 3.
2. **Intents become expectations.** The crowd asks for something each turn, such as "Do a straight", "I want to see a pair", or later "a three of a kind of 5". Exactly one expectation per turn, fixed per engagement. Types proposed by the user, names open to rework:
   - Spectacle: a bonus if fulfilled, no penalty otherwise.
   - Danger: a die decays if not fulfilled.
   - Nullify: the hand is nullified if not fulfilled.
   - Hex: an engagement-specific effect.
   Fulfilling an expectation gives a bonus, failing one gives a penalty. Fulfilling 6 awards a new die.
3. **Fulfilment is automatic** (answer B). Break allocation, the Break counter, and Clean Break are retired.
4. **Mastery.** Every 6 scorings of a combination adds one level, alongside purchased levels.
5. **Consumables.** Buying a combination upgrade reveals 3 combinations to choose from; it is not a card. Utility items resemble Slay the Spire potions, bought from a clear pool. The user is unsure how face consumables should work.
6. **Money and Charms, undecided.** Ideas: variety and unused-reroll pay could come from Charms, leaving only the round prize as base income. A split of 6 utility Charms and 6 scoring Charms was floated, which would revise round 2's 6 slots.

## Round 5, 2026-09-26

1. **Compound combinations.** A request reads "the combination should include a pair". The roll `5 5 5 2 3 4 6` scores a straight plus a pair, which is its own named combination. Every distinct set of independent groups is a specific combination, with invented names where needed. Because there will be many, Mastery and progression matter alongside bought levels. This supersedes the fixed ranking table of round 2; how the scored set is chosen is open.
2. **Names accepted:** Request, Wish, Heckle, Snub, Scandal.
3. **Every request prints its bonus**, Wishes larger since they carry no penalty.
4. **Six fulfilled requests award a permanent d6.** Counter scope and whether Wishes count were not explicitly confirmed; the glossary provisionally records a run-long count of all fulfilled requests under the proposed name Ovation.
5. **Heckle target:** the player chooses the decaying die. Consumables become Alterations held in two Sleeves, left and right. The shop also sells immediate effects, such as doubling money or a combination level, which are never stored in Sleeves.
6. **One row of 6 Charms**, economy and scoring competing. Base income is the bounty; variety and unused-reroll pay become Charm effects.

Glossary consolidated after this round: opponent-era entries (Opponent, Escalation, Stunned, Vulnerable, Signature pattern, Breaking die, Clearing and Prize line), Value × Force entries (Individual contribution, Powered sum, Force, Floor), All-different, Combination perk, Maximal grouping, Combination ranking, Variety bonus, and the generic Bonus entries were removed or folded into their replacements.

## Round 6, 2026-09-26

1–2. **Scoring the combination, proposed by the user.** Selection must stay automatic; the user asked whether every possible split can be tracked. Proposed formula for a full house made of a pair (A × B) and a three of a kind (C × D): ((A × B) + (C × D)) × E × F, where E is the number of figures in the hand and F a global multiplier starting at 1 and raised by Charms and other effects. Pending confirmation in round 7.
3. **Levels and Mastery live on figures** (option B).
4. **Figure** is the term for the parts; each figure carries its own Chips × Mult scoring.
5. **Ovation** accepted as the name. Run-long scope and Wishes counting remain provisional.
6. **Momentum triggers when every die scores**, offering an upgrade or a revival.

## Round 7, 2026-09-26

1. **Formula confirmed.** Score = (Σ figure Chips × figure Mult) × Ensemble × Éclat. Figure Chips = base Chips + Σ face × power of its dice; figure Mult = base Mult raised by level and streak. The game evaluates every arrangement of the roll into figures and plays the highest-scoring one. Worked example on d6s: full house 5 5 5 2 2 scores (28 + 135) × 2 × 1 = 326; four fives score 560.
2. **Figure rules.** A die belongs to at most one figure; leftover dice score nothing. Same-value dice never split into two same-value figures, though a straight may take one of them.
3. **Charms stay close to Loaded.** Die-triggered and figure-specific Charms act on the figure concerned; hand-wide Charms add to or multiply Éclat in slot order, preserving meaningful order. Loaded's unconditional +Mult Jokers become additive Éclat Charms and its ×Mult Jokers multiplicative ones.
4. **Streak per figure**, +2 Mult per consecutive turn. Names: Éclat for the global multiplier, Ensemble for the figure count.
5. **Ovation** is run-long and every fulfilled request counts, Wishes included.

## Round 8, 2026-09-26

1. **Starting pool of 4 d6s**, at most 12 dice.
2. **Figure table accepted as a starting point** (base Applause / Encore, then per level): High die 5/1 (+10/+1), Pair 10/2 (+15/+1), Three of a kind 30/3 (+20/+2), Straight of 4 35/3 (+25/+2), Straight of 5 50/5 (+30/+3), Four of a kind 60/7 (+30/+3), Straight of 6+ 80/7 (+35/+3), Five of a kind 120/12 (+35/+3), Six of a kind or more 200/16 (+40/+4). Multi-figure combinations need no row.
3. **Jury**: a single unskippable encounter with a named rule adapted from Loaded's boss blinds; the finale is the Academy.
4. **Favour** is the skip reward; skipping also forgoes the bounty and shop.
5. **Face traits merge** Loaded's enhancements with V5's; Glyphs become Alterations used mid-encounter; Hermit and Oracle become immediate shop effects. The user rejected the word Chips: the additive value is **Applause** and the figure multiplier is **Encore** (Mult renamed too).
6. **Catalogue draft requested**: [catalogue.md](catalogue.md).

## Round 9, 2026-09-26: catalogue batch 1

1. **Money gets a new name** (to choose). Third Hand is renamed Another Hand, Rare, 10 coins. Blackjack pays ×21 Éclat. "Final turn" means turn 6 only; Overflow-specific Charms may come separately.
2. **Lead figure** adopted: hand-wide Applause and Encore apply to it.
3. **Weighted Soul** turns a die's lowest active face into its highest after each roll.
4. **Double Take** applies to every even-sized n of a kind, counting it as n ÷ 2 Pairs.
5. **Charm fusion deferred**; removed from the glossary. The user suggested "combination fusion" instead, to be explored.
6. **Figure Charms multiply with Ensemble**, uncapped for the prototype.

## Round 10, 2026-09-26: catalogue batch 2

1. **Money name**: the user asked for original suggestions rather than historical currencies.
2. **Figure fusion** (fusing two figures into a new named figure) was the user's idea, set aside for now because it complicates scoring.
3. **Batch 2 approved**, including Sleight's two free Trick uses per encounter at Strain 0 and the Repertoire Charm.

## Round 11, 2026-09-26: catalogue batches 3 and 4

1. **Currency: Bouquets**, thrown by a pleased crowd.
2. **Batch 3 approved**: Nudge, Echo, Exchange, Whistle; Whistle only affects requests naming values.
3. **Batch 4 approved**; Sprouting and Lucky Seed dropped.

## Round 12, 2026-09-26: catalogue batches 5 to 8

1. **Studious dropped**, duplicating Etched; **Frugal kept** as a paid exception.
2. **Face values range from 1 to 12.**
3. **Immediate shop effects approved**; the Hermit doubles bouquets up to +24.
4. **Jury rules**: rounds 6 and 12 draw at random without repetition, shown from the start of the cycle, with The Eye and The Tide excluded from round 6; round 18 is always the Academy.

The catalogue's eight batches are reviewed.

## Round 13, 2026-09-26

The user played V6 (on the unmerged `origin/prototype/animated-v6`): mostly visual changes, little gameplay change. Since this redesign replaces that gameplay, V6 can be ignored.

1. **All six requests are shown in full** when choosing an encounter, to start with.
2. **Request ramp accepted**: level 1 "include a Pair / a Straight", level 2 "a Three of a kind / two figures", level 3 exact values, level 4 compound requests; cycles 1, 2, 3 use levels 1–2, 2–3, 3–4. Each request prints its bonus (bouquets, +Éclat this turn, +1 reroll, or Mastery progress); Wishes offer larger bonuses.
3. **Matinée, Soirée, Gala**, each with a bounty and an Overflow prize shown in advance; some rounds offer only two.
4. **ADR recorded**: [0002](../../../documentation/architecture-decision-record/0002-crowd-requests-and-a-six-turn-goal-replace-opponents.md).
5. **Next prototype**: inspired mostly by Loaded, especially its dice animation and score counting, more visually impressive while staying simple, with a Belle Époque look.

## Round 14, 2026-09-26: starting setup

1. **Starting kit**: 4 d6s, 4 bouquets, Nudge in one Trick slot, no Charms, empty Sleeves.
2. **Shop per visit**: 2 Charms, 4 Alterations, 2 figure levels (each a choice of 1 among 3), and 1 slot shared by a Trick, a die, a die upgrade, or the Hermit and Oracle effects. A refresh costs 2 bouquets, +1 per refresh within the same shop. The user agreed "more or less" with the shared slot and refresh cost, so both are provisional.
3. **Momentum with nothing to upgrade or revive pays 4 bouquets.**
4. **Goals** are adjustable prototype controls, starting from Loaded's growth curve over 18 rounds with Matinée ×1, Soirée ×1.5, Gala ×2, and Jury ×2.5.

The design tree is covered; the user confirmed moving on to a commit, a handoff, and then the V7 prototype.

## Round 15, 2026-09-26: V7 playtest feedback

Opened after the first V7 playtest ([findings](../v7/FINDINGS.md), "Playtest feedback").

1. **Unplayed turns, open.** The user leans toward request bonuses that only matter within the encounter, so that finishing early loses nothing permanent, but is unsure. Pay for unused turns stays open.
2. **Ovation, open.** Finishing early is hard to balance against a cumulative count. The user suggested rewarding a streak of six fulfilled requests without a failure instead, or another system.
3. **Penalties of unplayed requests, open**; the user asked for a better system.
4. **Favour pool, open**; the user asked how Balatro handles skip rewards.
5. **Favours are drawn at random** for each skippable round, without repetition within a cycle.
6. **Encounter posters show requests by type**, in turn order, with full text and bonus on hover; goal, Overflow goal, bounty and Overflow prize stay in full. This revises round 13, answer 1, and matches the request strip (playtest point 5).

## Round 16, 2026-09-26

Balatro reference given to the user (from the assistant's knowledge, not checked against a source): skipping a Small or Big Blind forgoes its cash and shop for the Tag it shows; Tags stack, and about half of them improve the next shop. Beating a blind early pays $1 per unused hand.

1. **Request bonuses last for the rest of the encounter** (option B), such as rerolls or Aegis, rather than adding to the fulfilling turn's score. The user finds Block weak next to Aegis. Open: whether Block is retired, and whether requests still offer Mastery progress.
2. **Every request pays 2 bouquets when fulfilled**, besides its printed bonus. Each request left unplayed when the goal is reached pays its 2 bouquets too. This settles pay for unused turns (round 2, answer 4).
3. **Ovation becomes a clean performance**: an encounter in which every played request is fulfilled earns an Ovation, which adds a permanent d6. The cumulative count of six is dropped. To be tried as is first.
4. Streak variant not adopted; nothing to decide.
5. **Favour pool, all ten**: a free Alteration (1 of 2), a figure level (1 of 3), +2 rerolls next encounter, a permanent d6, a die upgrade, 1 Aegis, a free Charm offer in the next shop, free refreshes in the next shop, a redraw of the upcoming Jury rule (never the Academy), and a doubled next Favour. Favours stack across consecutive skips and never pay bouquets.
6. **A Charm paying per skipped round** is wanted; its effect is still to set.

## Round 17, 2026-09-26

1. **Requests no longer offer Mastery progress**; Mastery comes from scoring alone. The user proposed Mastery tiers that unlock figure-specific effects, for example a mastered Pair automatically fulfilling requests that involve a Pair. Open: tiers and effects.
2. **Aegis needs another name**; in the user's words it is "just a way to not be affected by a request". Its reshaping continues in answer 5.
3. **Request bonuses**: Heckles, Snubs and Scandals offer +1 reroll or −1 Strain on a Trick; Wishes offer +2 rerolls, one unit of protection, or a free Alteration if a Sleeve is empty. Every fulfilled request also pays 2 bouquets. To be reworked further later.
4. **Economy check**: the 2 bouquets per request and the bounty become tuning controls in the next prototype, and the balance bot runs again to judge them.
5. **Clean performance**: a failed Wish breaks it; a failure absorbed by protection does not. The user proposed splitting protection into kinds: one that stops a die from decaying, one that blocks a Snub, and an Alteration-like item that fulfils a request without the combination. Open: the exact set, including the user's "automatic bonus", and names.
6. **Ovation offers a choice of three**: 6 bouquets, a new d6 (unless the pool holds 12 dice), or 2 die upgrades.
7. **Finishing on turn 1 counts as a clean performance** for now, though the user suspects it is too easy; to watch in playtest.
8. **Stage Door**, Uncommon Charm: ×(1 + 0.25 per round skipped this run) Éclat, after Loaded's Throwback.

## Round 18, 2026-09-26

1. **Three protection kinds replace Block and Aegis**: a Heckle ward, a Snub ward, and an item that fulfils a request without the combination, paying its bouquets and bonus. Scandals get no ward; the fulfil item covers them.
2. **The two wards are counters spent automatically** and last until used; **the fulfil item sits in a Sleeve** and is used before commitment.
3. **Names: Parasol** (Heckle ward), **Safety net** (Snub ward), **Claque** (fulfil item).
4. **Conversions**, each at most once per encounter: Soft Landing grants a Safety net; Patient Hands, Sheltering and Aftercare grant a Parasol. A Wish's protection bonus names its ward; the protection Favour becomes a Claque.
5. **Mastery has three levels only**, shown as stars on the figure. The Signature tier is dropped.
6. **Mastery fulfils requests by depth**: each star lets the figure fulfil harder requests naming it without the roll. Open: the exact mapping and thresholds.
7. **Bought figure levels do not count toward Mastery.**

## Round 19, 2026-09-26

1. **Requests are ranked on three levels**, matching the three stars: General ("include a Pair"), Qualified (a size or a count, such as "a Straight of 5" or "two Pairs") and Exact (named values, such as "a Pair of 5s"). A figure fulfils requests naming it up to its star count. This replaces the four-level ramp of round 13, answer 2; where compound requests go is open.
2. **Star thresholds**: 12/24/36 or 6/12/24 scorings of the figure, to choose.
3. **Stars do not add figure levels** (option B), to keep Mastery from giving too much power. Figure levels come only from the shop and Favours.
4. **Mastery fulfilment counts fully**: bouquets, bonus and clean performance. A request already covered by Mastery shows as complete as soon as its turn begins, and a request is fulfilled if the turn's scoring brings its figure to the needed star.
5. **Nothing is spent** on a request Mastery fulfils; a held Claque stays unusable on that turn.

## Round 20, 2026-09-26

1. **Compound requests take the depth of their hardest part** and appear only from cycle 2; Mastery fulfils one only when each named figure has the stars its part needs.
2. **Requests naming no figure** ("two figures", "at least 4 dice score") stay as a small share at Qualified and Exact depth; only the roll or a Claque fulfils them.
3. **Depth by cycle**: cycle 1 mostly General with some Qualified; cycle 2 mostly Qualified with some General and Exact; cycle 3 mostly Exact with some Qualified. A Gala draws toward its cycle's harder end, a Matinée toward the easier. The mix is a tuning control.
4. **Star thresholds: 6, 12 and 24 scorings** of the figure, as a tuning control.
5. **Depth** names a request's level: General, Qualified, Exact.

The design questions raised by the V7 playtest (point 2 and the Favour list) are covered.

## Round 21, 2026-09-26: V8 playtest

1. **A downgrade hides the highest active faces**, so a decayed d6 reads 1 2 3 4. The user drops the idea of keeping the highest values. This amends ADR-0001, which hid the lowest; faces still go dormant and return on upgrade.

The interface points from the same playtest are in the [V8 findings](../v8/FINDINGS.md), "Playtest feedback".

## Round 22, 2026-09-26: V8 findings

Opened on the [V8 findings](../v8/FINDINGS.md). This session covers the economy and Ovation, Mastery's reach, and the prototype assumptions; the interface rework waits for its own session.

1. **Requests left unplayed no longer pay bouquets.** This reverses round 16, answer 2. Finishing early should bring another advantage, not a monetary one; open.
2. **The Ovation stays**, provided the rest is better balanced.
3. **The player may keep playing after reaching the goal**, taking the remaining requests and their risks, to try for an Ovation. The user suggests this replaces the Overflow turn: staying on stage becomes the way to reach both the Overflow goal and an Ovation. Open: whether the Overflow turn goes.
4. **Figures and the maximum pool size are to be reworked**, possibly with fewer dice at most. This replaces the question of how straights and larger n of a kind earn stars.
5. **A request names the Mastery that covers it directly**: one figure's stars, or a combination of them, printed on the request, independently of its wording. No rule matches request wording to figures anymore.
6. **The prototype's minor assumptions are adopted**: a ward granted by a turn's scoring can ward that turn's request; Aftercare's Parasol comes only after an actual decay; −1 Strain eases the Trick with the most Strain; a Wish's free Alteration is lost when both Sleeves are full; the Claque costs 3 bouquets among Alterations and never comes from the Alteration Favour; a free Charm from a Favour survives refreshes; Favours needing a choice open their dialog at once.
7. **A die reward with a full pool should offer to replace an existing die**, rather than being lost; open: the exact form.

Interface note from the same session: with many dice, one row is too crowded. Dice should sit in rows of six, or land more randomly across the stage.

## Round 23, 2026-09-26

1. **Finishing early brings nothing more** than skipping the remaining requests' risks, for now. This settles round 22, answer 1, open to revision.
2. **Staying on stage is a commitment**: once the goal is reached, the player either stops or chooses to finish the performance, and then plays every remaining turn to the sixth; there is no stopping midway. The user doubts that tiered Overflow goals unlocked by later turns would add enough next to requests, and sees the Ovation as a good goal already; the Overflow's fate is open.
3. **An Ovation needs every request of the encounter played**, each fulfilled or warded. A performance stopped at the goal cannot earn one. This replaces round 16, answer 3, and round 17, answer 7.
4. **Failures keep their full effect after the goal**: a failed Heckle decays a die and a failed Snub zeroes the turn.
5. **The dice pool holds at most 8 dice.** The figures stay as they are for now; mapping every combination of 8 dice may come later.
6. **Depth sets the stars a request's printed Mastery needs**: General ★, Qualified ★★, Exact ★★★, naming one or two figures, such as "Pair ★★ + Three of a kind ★". Requests naming no figure in their wording print a Mastery too.
7. **A die reward with a full pool lets the player discard a die of their choice for the new one, or decline.** This applies to every die reward.
8. **Dice land at random across the stage**, without overlapping, rather than in one row.

## Round 24, 2026-09-26

1. **The Overflow is dropped**: its goal, its prize and its turn. Staying on stage is for the Ovation alone. This settles round 23, answer 2.
2. **Bow** names stopping once the goal is reached; **Curtain call** names choosing to finish, which commits the player to every remaining turn.
3. **The choice is made once**, at the end of the turn that reaches the goal, and cannot be undone. Reaching the goal on turn 6 leaves no choice.
4. **Economy check**: the balance bot reruns with only the pay for unplayed requests removed; bounties rise if spending per shop visit falls well below V8's.
5. The user dislikes the name "figure"; open.
6. The interface is to be discussed in this session after all.

## Round 25, 2026-09-26

1. **Act replaces "figure"**: one scoring group of dice within a combination. Act level and Lead act follow; earlier rounds keep their wording.
2. **"Combination" is to be renamed**; the user asked for a great name. Open.
3. **Interface complaints**: everything sits in boxes; the request cards are bad; the emojis are bad; the shop is "ugly as hell". Turns and rounds should read as a timeline of dots.
4. **Visual direction: try a Kandinsky style**, leaving Belle Époque styling aside for the interface.
5. **The performance screen starts from this sketch**: the stage at the centre with dice landing at random; requests hanging above it, the current one lit and played ones stamped; Charms in the left wing in slot order; Tricks and Sleeves on the right; score and goal at the top; rerolls, Parasols and Safety nets as tokens at the stage edge; the programme rising from the footlights.
6. **Interface work starts with static mock-ups**: two or three variants of the performance screen as throwaway HTML, before V9 integrates one.

## Round 26, 2026-09-26

1. **Line-up replaces "combination"**: the named set of acts a turn scores. Earlier rounds keep their wording.
2. **Kandinsky styles the interface only**; the Belle Époque stays in the setting and the names.
3. **Geometric Kandinsky**: circles, triangles and crossing lines on a cream ground, primary colours with black, composition instead of boxes.
4. **Dice render as solids or as flat shapes, chosen in a settings menu**, so both can be compared. Every die shows numerals, never pips.
5. **Two dot timelines**: a run line of 18 dots in three cycles, each Jury larger, the current round marked; and a performance line of six dots, shaped and coloured by request type, the current one opening into its full text and printed Mastery, played ones stamped. The performance line replaces the request cards and strip.
6. **Geometric SVG glyphs replace the emojis**, for request types, wards and the performance state alike.
7. **The mock-ups cover the performance screen, the shop and the encounter choice.**

## Round 27, 2026-09-26

1. **The Curtain Call Charm becomes Grand Finale**, freeing the name for the term of round 24, answer 2.
2. **"Final turn" stays turn 6.** A Bow never reaches it, so Grand Finale and Last Call reward a Curtain call.
3. **The printed Mastery of requests naming no act is a V9 placeholder**: "two acts" Pair ★★, "at least 4 dice score" Three of a kind ★★, "three acts" Pair ★★★, "at least 5 dice score" Three of a kind ★★★.
4. **Order of work**: a Kandinsky mock-up session covering the performance screen, the shop and the encounter choice, with the dice setting; then V9, combining the chosen mock-up with rounds 22 to 27, with the bot updated and the economy check of round 24, answer 4; the published [backlog specification](../../../backlog/core-gameplay/specification.md) is updated only when this refinement is published. Sixth Die's extra die stays outside the 8-die cap.

The V8 findings are worked through.

## Round 28, 2026-09-27: V9 playtest

Opened on the "Playtest feedback" section of the [V9 findings](../v9/FINDINGS.md). Its interface points are adopted as written there.

1. **A request needs no more dice than the pool holds when the encounter's requests are drawn.** A request that becomes impossible because the pool shrinks during the encounter stays.
2. **High die combines with other acts** when a die outside every other act shows a value strictly higher than every other die of the roll: a Pair of 3s with a 6 scores Pair and High die; a Pair of 6s with a 5 scores no High die. It is a full act, counting toward the Ensemble, with its own level, Mastery and streak, and requests may ask for it. Its base Applause and Encore stay low.
3. **Requests read as dice boxes.** A part is exact (`[?][?]`, a Pair and nothing larger) or open (`[?][?][+]`, a Pair or more); `|` separates parts; a named value replaces the `?` (`[5][5]`); `[↑]` asks for a High die and `[6↑]` for a High die of 6. General depth uses open parts, Qualified adds exact sizes and counts, Exact names values.
4. **A Scandal whose effect only touches later turns carries over to the next encounter** when it falls on the last turn, such as "lose 2 rerolls in the next encounter".
5. **A Bow pays 1 bouquet for each turn left unplayed.** This partly reverses round 22, answer 1, and gives the Bow a reason against the Curtain call.
6. **Skipping the shop pays 1 bouquet for every 6 held, at most 6.** Buying anything or paying for a refresh forgoes it.
7. **Patronage**: a permanent run upgrade after Balatro's vouchers, one offered per cycle, held over in the shop until bought or until the Jury.
8. **The shop holds at most 6 wares**: 2 Charms, 1 Alteration, 1 act level chosen from 3, 1 Spectacle and the cycle's Patronage. One ware at random is the product of the day at half price. A refresh redraws the wares and the product of the day, never the Patronage. The shop shows the Charms, Tricks and Alterations held. Dice, die upgrades and Tricks leave the shop.
9. **Spectacle replaces "Immediate"**: a shop ware applied on purchase rather than kept.
10. **Tricks come from Juries only**: clearing a Jury offers a choice of 1 of 3 Tricks. Tricks stack like Charms: two Nudges nudge up to 2 up or down per use.
11. **The Overflow returns as twice the goal.** Reaching it pays a prize by encounter: two die upgrades at a Matinée, a new d6 at a Soirée, a new d12 at a Gala. The user won a V9 run easily without fulfilling requests or rerolling, on Still Water and Double Date, so V9 is not as starved as the bot found. This partly reverses round 24, answer 1.
12. **Fewer Wishes, more Heckles and Snubs, slightly more Scandals** in every encounter's request mix.

## Round 29, 2026-09-27

1. **The Overflow stays dropped**, reversing round 28, answer 11. Checked at the encounter's end, it would make the Bow useless; as a Bow prize, it would outweigh the Ovation, so nobody would call the curtain; staking it on the Curtain call was considered and set aside. What replaces it as a source of growth stays open.
2. **Request mix (Wish / Heckle / Snub / Scandal)**: Matinée 2/2/2/0, Soirée 1/2/2/1, Gala and Jury 0/2/2/2, as a tuning control.
3. **The run still starts with Nudge.**
4. **A stacked Trick's use raises its Strain by one step**, whatever its copies; each extra copy adds one step or one target: Nudge and Whistle shift by one more, Echo copies onto one more die, Exchange makes one more swap.
5. **A Trick offered with both slots full can replace a stack or be let go**, as with Charms. A copy of a held Trick always stacks.
6. **Six Patronages to start, 12 bouquets each**, as V10 placeholders: +1 reroll per encounter, a third Sleeve, a seventh Charm slot, refreshes cost 1 less, the skip payout cap rises from 6 to 10, and one more act level to choose from.
7. **Six Spectacles**: The Hermit, The Oracle and four placeholders, reviewed in the playtest.
8. **Order of work**: a handoff now; V10 is built in another session on V9's file, with rounds 28 and 29, the V9 interface feedback and the updated bot.

## Round 30, 2026-09-27

Opened on the user's note that bounties of 3, 4 and 5 give too little reason to choose a Gala. Both answers are placeholders for now.

1. **The Overflow returns as twice the goal, checked once at the end of the turn that reaches the goal**, before the Bow or Curtain call choice, or on turn 6 when the goal is reached then. Its prize is won whatever the player chooses next; score made after a Curtain call does not count toward it. Neither choice is favoured by it. This reverses round 29, answer 1, and settles what replaces the Overflow prizes as growth.
2. **Overflow prizes by encounter kind, and wider bounties.** Matinée: two die upgrades, or one level of an act of the player's choice. Soirée: a new d6, or two levels of one act of the player's choice. Gala: a new d12, or a Charm chosen from 3, where a copy of a held Charm joins its stack. Jury: the Gala prize, besides its choice of Tricks. A new die with a full pool goes through the replacement choice. Bounties: Matinée 4, Soirée 6, Gala 8, Jury 10.

## Round 31, 2026-09-27

Opened on the user's new idea for rewarding the Bow. It reverses round 30.

1. **The Overflow is dropped again**, with its prizes. Round 30, answer 1 and the prizes of answer 2 are reversed.
2. **Fulfilled requests no longer pay 2 bouquets**; they pay only the bonus they print.
3. **A Bow pays 2 bouquets for each turn left**, replacing round 28, answer 5.
4. **Word of mouth**: a Bow also carries score into the next encounter played, `goal × goal / (4 × score)`, with the score at the Bow. Bowing just at the goal carries a quarter of the goal; overshooting carries less. With goals rising each round, it always stays below the next goal, so it needs no cap. It is kept through skipped rounds. Only a Bow earns it: a Curtain call or a goal reached on turn 6 carries nothing.
5. **Dice growth comes from the Ovation, Momentum and the two Favours that give it** ("A stagehand joins", "The luthier"); nothing else grants new dice or upgrades. The user finds new dice very powerful.
6. **Bounties: Matinée 4, Soirée 8, Gala 12, Jury 12**, replacing round 30. The user gave 4 / 8 / 12; the Jury was not named and is set equal to the Gala as a placeholder.
7. **Two Bow Charms, as placeholders**: Coquette, +1 bouquet for each turn left when bowing; Rave Review, Word of mouth ×2.

## Round 32, 2026-09-27: V10 playtest

Opened on the "Playtest feedback" section of the [V10 findings](../v10/FINDINGS.md). Its interface points are adopted as written there, with the details below.

1. **Goals and prices double**, as two tuning controls: the goal scale goes to 2 and a new price scale to 2. Bow pay stays at 2 bouquets per turn left; it is the next lever if bouquets still pile up.
2. **Prices are die values or multiples of 6**: a scaled price snaps to the nearest of 4, 6, 8, 10, 12, 18, 24, 30 and 36, ties rounding up. The product of the day's half price snaps down to the same set.
3. **The Sixth Die becomes a Spectacle** priced 24: the player chooses a die of the pool and gains an exact copy, with its size, face upgrades and traits. It is a normal die that can be Heckled. With a full pool it goes through the replacement choice. It is an exception to round 31, answer 5. Its name is a placeholder.
4. **The pool never holds more than 8 dice**, so a line-up has at most 4 acts.
5. **The request symbol carries a mark at its top right**: a star when Mastery answers it, whether held already or earned by this scoring, and a Parasol or Safety net when one will absorb the miss. A Claque or a fulfilled line-up adds no mark; the green or red ring stays. The verdict line under the acts goes.
6. **The acts box shows one row per act**, up to 4, with Ensemble, Éclat and the total in a column on the right.
7. **The shop lets Charms be dragged to reorder them**, and a Charm on sale that is already held shows the stack size buying it would make, such as `×2`.
8. **The bot plays like a human**: it rerolls toward the current request while it can be met, otherwise keeps its scoring dice and rerolls toward the largest act, and buys what raises its score. Its results are a reading, with no target win rate.
9. **Order of work**: V11 is built from V10's file.
10. **Ensemble and Éclat sit in a column on the left of the act rows**, replacing answer 6's right column. The user saw it while V11 was being built: on the right, the column stood too far from short rows, and it holds more fixed content than the act rows, so it reads better first.
11. **A Scandal's penalty sits on its own line below the bonus** under the current request, instead of beside it.
12. **The Ovation's choice comes before the "cleared" screen**, with the replacement choice it may open for a full pool. A Jury's Trick choice still follows that screen, so a Jury cleared with an Ovation now offers the Ovation first, reversing the V10 assumption that the Trick came first.
13. **The "cleared" screen offers Skip the shop** beside To the shop: it goes straight to the next round and pays what leaving the shop empty-handed pays (round 28, answer 6), shown on the disc. Pending choices, such as a Jury's Trick, are made first. Leaving the shop empty-handed stays possible too.
14. **Keywords explain themselves**: any tooltip underlines the game's keywords it names (Applause, Encore, Éclat, Mastery, Heckle, Parasol, Strain, Bow and others) in yellow, and a second popup beside it defines each one, following CONTEXT.md. The tooltip's own subject is not repeated.
15. **Trial, not adopted: sorting the dice after each roll.** Half a second after a roll or reroll settles, the dice slide into one row per act of the previewed line-up, sorted by value, and the dice outside it gather in the stage's disc at the top right. It is on by default in V11 so the playtest can judge it, and the gear menu turns it off (`?sort=off`). The V11 playtest decides whether it stays.
16. **Goals rise to 150% of answer 1's**: the goal scale goes from 2 to 3, three times V10's goals. Prices stay doubled. The user's first V11 play found it more balanced and the economy more challenging, but still a little easy.
17. **A run starts with 6 bouquets**, up from 4.
18. **Trial: the Charms and the score swap places.** The Charms run down the far left in slot order, first at the top, with their names to the right of the icons, and the stage widens by 60 into the space freed. The score sits along the bottom left, with the goal bar just under it filling left to right to the goal. The key explaining request stamps (fulfilled, by Mastery, warded, failed) goes; the stamps explain themselves in their tooltips.
19. **Choice bands cover the middle of the screen**: a choice during play (Heckle, Momentum, a die to place, a Trick) opens as a band from the top of the Charms column to just above the score and the programme, hiding the Charms, the stage and the right column, and leaving the score, the programme and the Commit disc in view.
20. **No label under the other requests**: only their dice boxes stay. "To come", "This turn", "Mastery covers it", "At stake if you stay", "No turn for it" and the played outcomes such as "Fulfilled by the roll" go. The marks on each dot show its state (a ring for fulfilled, a star for Mastery, a cross for failed, a Parasol or Safety net for warded, a dashed ring for at stake), and the tooltip says it in words.
21. **The play area reaches the Charm names**: the stage starts right after them and widens again, sorted rows start at its left edge, and dice may land closer to it.
22. **Only skipping the shop pays**: the payout of round 28, answer 6 comes only from "Skip the shop" on the cleared screen, before the shop is seen. Leaving a shop you have seen pays nothing, and the shop no longer shows a payout. This replaces answer 13's "leaving the shop empty-handed stays possible too".
23. **Fit the request or the score**: the line-up stays the highest-scoring arrangement, the request counted. When it misses the request and another arrangement answers it, the programme shows a button, "Fit the Heckle" (or the request's type), that switches to the best arrangement answering it, and "Fit the highest score" to switch back. The choice lasts for the turn. The user met it as a straight dropped for a Pair and a High die under Charms that favoured the Pair; it had looked like a defect.
24. **Floating counts stay inside the stage**: a count over a die near the top edge is held below it rather than cut off.
25. **Die choices read as a size change**: a die in a choice (Heckle, Momentum, an upgrade, The Twins, a full pool) shows its showing face on the glyph and only "D6 → D8", "D4 → destroyed" or "D6" beneath; hovering it shows all its faces. Die sizes are written with a capital D everywhere on screen: D4, D6, D8, D10, D12.
26. **The Charms column shows icons only**: names and states move to the tooltip, and the stage widens into the space, from just right of the icons to the right column.
27. **The Bow or Curtain call choice opens as a band** like Momentum and the Heckle: full width, from the top of the Charms column to above the score, with its two halves centred.
28. **A Charm's effect pops to the right of its icon**, not above it, in a gap left between the Charms column and the stage; the stage gives back 76 of the width answer 26 gave it.
29. **The line-up's name leaves the programme**: the act rows say it all. Names stay in the rules, where Repertoire counts distinct line-ups by name, in the log and in the "Fit" tooltip.

## Round 33, 2026-09-27: V11 playtest

Opened on the "Questions for the playtest" in the [V11 findings](../v11/FINDINGS.md). The user played V11 at goal scale 3.

1. **Goal scale 3 stays**: the run seems alright now.
2. **Bounties: Matinée 6, Soirée 12, Gala 18, Jury 24**, replacing round 31, answer 6. Bouquets ran a bit short.
3. **Skip the shop pays 2 bouquets per full 6 held**, replacing 1 per 6. It is not 1 per 3: 11 bouquets held pay 2, 12 pay 4. The user had not skipped a shop so far.
4. **Skip the shop pays at most 12**, reached at 36 bouquets held, as the old cap of 6 was.
5. **Sorting the dice after each roll is adopted**: on by default, and the gear menu still turns it off. This closes the trial of round 32, answer 15.
6. **The Charms on the left and the score at the bottom are adopted**, closing the trial of round 32, answer 18, with answers 26 to 28.
7. **The request marks and the act rows say enough** without labels or the line-up's name (round 32, answers 20 and 29).
8. **Keyword definitions move into the tooltip**: the second popup goes, and the definitions follow at the bottom of the tooltip itself. The yellow underline goes too. The user found the second popup too much.
9. **Fit the request or the score stays as it is** (round 32, answer 23). The user has not met the button in play yet.
10. **The Twins stays at 24.**
11. **Round 33 goes into V11 in place**, one change per commit, as round 32 did.
12. **Prototyping ends after one more playtest.** The user plays V11 with round 33 in it and gives a last round of feedback; the specification is then written from these decisions, and the real implementation starts. Prototypes after that answer narrow questions only.
13. **Platforms: web and mobile first, Steam later.** One TypeScript web build, wrapped for iOS and Android with Capacitor and for desktop with Tauri. React Native and Flutter are set aside.
14. **The rules engine is plain TypeScript with no framework**, so the interface choice stays reversible and the balance bot keeps running it.
15. **The interface framework is decided by a spike**: one encounter screen in Foldkit, the canvas stage included, before committing to it.
16. **Code is written for humans and structured for agents**: domain names from CONTEXT.md, strict types, exhaustive handling of every message, deep modules, tests named in the domain's words, tuning as data. Answers 13 to 16 are recorded in [ADR 0003](../../../documentation/architecture-decision-record/0003-one-typescript-web-build-wrapped-for-mobile-and-desktop.md).
17. **Scoring counts carry no unit word**: a count floating over a die or a Charm reads "+8" or "×1.5", not "+8 Encore" or "×1.5 Éclat". The colour says what it adds to (yellow Applause, red Encore, blue Éclat), and every count is the same size. Words stay on counts that are not scores, such as bouquets, wards and "Muted".
18. **The product of the day looks like the other wares**: the rose disc behind its glyph and the "Product of the day." label go. Its name is marked in yellow and its full price stays struck through beside the half price; the tooltip still names it.
19. **A Jury's Trick choice comes before the "cleared" screen**, after the Ovation's choice when both are earned, replacing round 32, answer 12's "a Jury's Trick choice still follows that screen". Every choice an encounter leaves is now made before its bill.
20. **A new act table**: an act's Encore is the number of its dice, and its Applause doubles with each die. Of a kind: High die 6 / 1, Pair 12 / 2, Three 24 / 3, Four 48 / 4, Five 96 / 5, Six 192 / 6, Seven 384 / 7, Eight 768 / 8. Straights: 4 at 36 / 4, 5 at 72 / 5, 6 at 144 / 6, 7 at 288 / 7, 8 at 576 / 8. Six of a kind and Straight of 6 no longer take "or more"; Seven and Eight of a kind and Straights of 7 and 8 are acts of their own, and straights past 6 need faces above 6. Asked whether a Straight of 5 is harder than Five of a kind: on 6 D6, one roll gives a Straight of 5 9.3% of the time and Five of a kind 0.4%, so a long straight outscores a rarer kind under this table. The user adopted it as written, for the bot to measure.
21. **A level adds the act's base again**: a Pair gains +12 Applause and +2 Encore per level, Eight of a kind +768 and +8. It is simple, and hard acts scale well. The risk the user named: Pair play may become too strong.
22. **Mastery gives a star every so many scorings of an act**, up to three, replacing stars at 6, 12 and 24: High die 16, Pair 14, Three 12, Four 10, Five 8, Six 6, Seven 4, Eight 2; Straight of 4 12, of 5 10, of 6 8, of 7 6, of 8 4. A straight shares the interval of the kind one die shorter. A first draft (High die and Pair 12, Three 10) was replaced before it was played.
23. **The line-up is the arrangement with the highest sum of Applause × Encore over its acts**, before Ensemble and Éclat, which apply after. Ties still favour the request, then more dice. A straight so keeps its top die instead of giving it up as a High die for the Ensemble: 1 2 3 4 5 6 7 is a Straight of 7, not a Straight of 6 and a High die. Offering both was judged too complicated. The Fit button's arrangements are compared the same way.
24. **A bouquet count shows the bouquet icon instead of the word**: a Gilded face pops "+1" and the icon, over the die and on a Charm alike, as answer 17 did for scores.
25. **A copy of a held Charm costs more**: its price plus half of it for each copy already held. A Charm priced 8 costs 12 for the second copy and 16 for the third. The product of the day halves that price. Selling still returns half the Charm's price per copy, whatever the copies cost.
26. **A Wild sorts by the value it counts as** in the line-up, not by its printed face: a Wild printed 4 that completes Straight 2–6 as a 6 sits at the end of the row. The user found it sorted by its face, in the middle of a straight.
27. **Each Trick has its own Strain bonus**: a request may pay "−1 Strain" on one Trick the player holds, drawn in that Trick's colour and icon, and it eases that Trick only. Learning a new Trick adds its bonus to the requests. It replaces "−1 Strain on a Trick", which eased the most strained one.
28. **The Safety net is merged into the Parasol**: a Parasol wards one failed Heckle or Snub, and the Safety net is gone. Soft Landing grants a Parasol, The Lovers gives two Parasols, and a Wish's bonus no longer offers a Safety net. A Scandal stays unwarded. The user: "Game works well."
29. **A copy of a held Charm costs its price times the stack it makes**, replacing answer 25: a Charm priced 8 costs 16 for the second copy and 24 for the third. The product of the day halves that price. Selling still returns half the Charm's price per copy, whatever the copies cost. The user named it the last change before the implementation.
30. **Selling a stacked Charm still returns half its price per copy**, whatever the copies cost under answer 29. A stack of three bought for 8, 16 and 24 sells for 12.
31. **A Curtain call ends with the last request**: a turn beyond the requests, such as Another Hand's seventh, is not played once the curtain is called. Another Hand's turn still counts when the goal is not yet reached, and a Bow still pays for it. If the goal falls on the last request's turn with a turn still left, the Bow is the only choice. This closes the question asked twice in this round; "Standing ovation" and another score reward were set aside.
