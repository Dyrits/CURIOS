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
