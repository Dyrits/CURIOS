# Curios

Curios is a joyful dice adventure set in the Belle Époque, centered on building line-ups through acquired effects and special dice. An encounter is a performance before a crowd rather than a fight: the player accumulates score over six turns while answering the crowd's requests. The traveler's identity and quest remain open.

## Language

### Dice

**Curio**:
A playable die, giving the game its name. Each Curio retains its own upgrades, traits, and condition.

**Permanent die**:
A Curio retained across encounters with its individual face set, upgrades, and properties. A failed Heckle decays it, or destroys it outright at d4.

**Dice pool**:
The player's collection of Curios, starting at four d6s and holding at most eight dice. It is what the player has in place of a health bar: it erodes by size before it erodes by count.

**Face set**:
The collection of equally likely printed faces on a die. Its size determines whether the die is a d4, d6, d8, d10, or d12; its values need not run consecutively from one, and each lies between 1 and 12.

**Value**:
The numerical value showing on a die's physical face, used both for matching and for its face × power contribution.
Score bonuses do not change that matching value.

**Die power**:
A multiplier on a die's own showing value: 0 for a d4, 1 for a d6, 2 for a d8, 3 for a d10, and 4 for a d12.
A d4 contributes no Applause from its face but may still contribute acquired bonuses.

**Die upgrade**:
An increase in an individual die's face count and power along d4 → d6 → d8 → d10 → d12. Dice in the same pool can have different upgrade levels. If the die previously held a face at the new size, that exact physical face reactivates with its original value and traits; otherwise a new face is created.

**Die downgrade**:
A reduction of an individual die's face count and power by one size step, deactivating its highest-value physical faces automatically, so a decayed d6 reads 1 2 3 4. Deactivated faces are not destroyed; see Face trait. There is no player choice of which faces to keep.
_Avoid_: Decay (use it only for the Heckle penalty that causes a downgrade).

**Removed die**:
A permanent die destroyed when a Heckle downgrades it below d4. It sits outside the dice pool, counting toward nothing, until Revival returns it.

**Revival**:
The return of a removed die to the pool as a d4, through Momentum.

**Die trait**:
A property attached to an entire die, with an active or passive effect. A die can carry up to two whole-die traits, separately from its face traits.

**Face trait**:
A property attached to an individual physical face of a die. Each face can carry up to two face traits. A face deactivated by downgrade keeps its traits dormant rather than losing them; they resume when the face reactivates.

**Special die**:
A die with distinguishing gameplay properties that the player can acquire or improve.

### Turns and scoring

**Turn**:
A play consisting of an initial roll, optional rerolls drawn from the encounter's reroll budget, and the automatic scoring of one line-up. An encounter has six turns.

**Reroll**:
An optional additional roll of selected dice during a turn, keeping the other dice unchanged. Each encounter allows up to six rerolls in total, shared across its turns.

**Commitment**:
The action that ends a turn's rerolls and scores its line-up.

**Cascade**:
The resolution of a committed turn, showing each act's Applause and Encore, then each Charm's effect in slot order, then Ensemble and Éclat.

**Line-up**:
The single named set of acts a turn scores, chosen automatically as the way to arrange the roll into acts with the highest sum of Applause × Encore over its acts, before Ensemble and Éclat, such as Pair, Full house (a three of a kind and a pair), or a straight together with a pair. Common sets carry invented names; others are named after their acts.
_Avoid_: combination, hand type.

**Act**:
One scoring group of dice within a line-up, such as a pair, a three of a kind, or a straight. Each act has its own base Applause and Encore, level, Mastery, and streak. A die belongs to at most one act, and dice of the same value never split into two same-value acts: four fives are a four of a kind, not two pairs, though a straight may take one of them.
_Avoid_: figure, group, component.

**Straight**:
An act of four or more consecutive numerical values.

**Pair**:
An act of two dice with the same numerical value.

**Three of a kind**:
An act of three dice with the same numerical value.
_Avoid_: Brelan (use the English name in project documentation).

**High die**:
An act of one die, outside every other act, showing a value strictly higher than every other die of the roll. A Pair of 3s with a 6 scores a Pair and a High die; a Pair of 6s with a 5 scores no High die. Alone, it is the line-up when no other act is present.

**Exact line-up**:
A line-up identified by its acts and particular printed face values, such as a three of a kind of fives.

**Score**:
The result of a turn's line-up: the sum of each act's Applause × Encore, multiplied by the Ensemble and the Éclat, with Charms applying in slot order.
It accumulates toward the encounter's goal.
_Avoid_: damage, health, hit points.

**Applause**:
An act's additive value: its base Applause plus each of its dice's face × power, plus Applause bonuses.
_Avoid_: Chips, Force, Powered sum, Floor.

**Encore**:
An act's multiplying value: its base Encore plus 2 per streak step, plus Encore bonuses.
_Avoid_: Mult.

**Lead act**:
The act with the highest Applause × Encore before Charms. Hand-wide Applause and Encore bonuses apply to it.

**Ensemble**:
The number of acts in the turn's line-up, multiplying its score.

**Éclat**:
The turn's global multiplier, starting at 1. Hand-wide Charms add to it or multiply it in slot order, which is where Charm order changes the result.
_Avoid_: multiplicator, global Mult.

**Streak**:
The count of preceding consecutive turns in which an act scored, resetting on a turn without that act or at a new encounter. Each step adds 2 to that act's Encore.

**Act level**:
A run-long raise of an act's Applause and Encore, each level adding its base again, bought in the shop or granted by a Favour. Every line-up containing that act benefits.
_Avoid_: Combination level, Line-up level.

**Mastery**:
An act's standing with the crowd, shown as up to three stars, one every so many scorings of that act during the run: fewer for rarer acts, from 16 for a High die down to 2 for an Eight of a kind. A request prints the Mastery that fulfils it without the roll: one or two acts, each needing the stars its depth sets. A request so covered shows as complete when its turn begins. Mastery adds no act level, and bought levels do not count toward it.

**Momentum**:
A once-per-turn reward earned when every die in the pool scores in the turn's line-up, resolved at turn end. It offers a permanent-die upgrade or a revival, or 4 bouquets when neither is possible.
_Avoid_: Growth.

### The crowd

**Request**:
The crowd's single demand for a turn, such as "the line-up should include a straight", fixed in advance by the encounter, never needing more dice than the pool holds when it is drawn, and shown by type, with the other five in turn order, before the encounter is chosen; its full text and bonus show on hover. The scored line-up fulfils it or not automatically. A fulfilled request pays the bonus it prints, which lasts for the rest of the encounter, such as a reroll.
_Avoid_: Expectation, Intent.

**Depth**:
How demanding a request is: General ("include a Pair"), Qualified, with a size or count ("a Straight of 5", "two Pairs"), or Exact, with named values ("a Pair of 5s"). It sets the stars the request's printed Mastery needs: one, two or three. A compound request takes the depth of its hardest part. Deeper requests dominate later cycles and harder encounters.
_Avoid_: request level, tier.

**Wish**:
A request with a larger bonus and no penalty when it is not fulfilled.

**Heckle**:
A request whose failure decays one permanent die of the player's choice; a d4 is destroyed instead.
_Avoid_: Threat, Danger, Menace.

**Snub**:
A request whose failure makes the turn's line-up score nothing.
_Avoid_: Nullify.

**Scandal**:
A request whose failure imposes an encounter-specific effect, written in full on the request.
_Avoid_: Hex.

**Ovation**:
The reward for a clean performance: an encounter played through all six requests, each fulfilled or its failure absorbed by a Parasol. A performance stopped at the goal cannot earn one. Each Ovation offers a choice of 6 bouquets, a new d6, or two die upgrades.

**Parasol**:
A ward against one failed Heckle or Snub: no die decays, or the line-up keeps its score. Units are spent automatically and last until used. It absorbed the former Safety net, which warded Snubs only.
_Avoid_: Block, Aegis, Safety net.

**Claque**:
An item held in a Sleeve and used before commitment to fulfil the turn's request whatever the line-up, paying its bouquets and bonus. Named after the hired applauders of Paris theatres.

### Run structure

**Run**:
A full game of 18 rounds, in three cycles of five regular rounds followed by a Jury round.

**Round**:
One step of a run. A regular round offers two or three of a Matinée, a Soirée, and a Gala, or may be skipped for its Favour.

**Jury**:
The round that closes each cycle of five regular rounds: a single encounter that cannot be skipped, governed by a named Jury rule shown in advance.

**Jury rule**:
A Jury's encounter-wide handicap, such as disabling face traits or hiding one die per roll, shown from the start of its cycle. No rule repeats within a run, and the final Jury is always the Academy.

**Favour**:
The reward shown on a skippable round and granted for skipping it, drawn at random without repetition within a cycle, such as a free Alteration or extra rerolls in the next encounter. Favours never pay bouquets, and those from consecutive skips stack. Skipping also forgoes that round's bounty and shop.

**Encounter**:
A single performance of six turns, with a goal and a fixed sequence of requests. Reaching the goal before the sixth turn offers a Bow or a Curtain call.

**Matinée**:
The gentlest encounter a regular round can offer: the lowest goal and bounty, with the mildest requests.

**Soirée**:
The middle encounter a regular round can offer.

**Gala**:
The most demanding encounter a regular round can offer: the highest goal and bounty, with the harshest requests.

**Goal**:
The score an encounter requires within its six turns. Visible before the encounter is chosen.
_Avoid_: Clearing line.

**Bow**:
Stopping a performance at the end of the turn that reaches the goal, leaving the remaining requests unplayed. It earns the bounty, 2 bouquets for each turn left and Word of mouth, but never an Ovation.

**Word of mouth**:
Score carried by a Bow into the next encounter played: the goal × the goal / (4 × the score at the Bow). Bowing just at the goal carries the most; overshooting carries less. A Curtain call earns none.
_Avoid_: Reputation.

**Curtain call**:
Choosing, at the end of the turn that reaches the goal, to play every remaining request, taking its risks, in pursuit of an Ovation. It ends with the last request, so a turn beyond the requests, such as Another Hand's, is not played. The choice cannot be undone.

**Defeat**:
The end of the run, occurring when an encounter's goal is not reached within its six turns or when the dice pool is empty. Losing dice short of the last one does not end the run.

### Items and economy

**Charm**:
A collectible passive-effect item, distinct from a Curio. Copies of the same Charm share a stack; the player can hold up to 6 Charm stacks, which trigger in their slot order. Economy and scoring Charms compete for the same slots. Replacing a stack discards all its copies.
_Avoid_: Relic, Artifact, Joker.

**Charm stack**:
A collection of copies of the same Charm occupying one of the 6 Charm slots and one position in the trigger order. The Charm's effect rules determine how additional copies change its effect.

**Trick**:
An ability the player deliberately activates, with two Trick slots, chosen among three when a Jury is cleared. Copies of the same Trick stack in one slot and strengthen each use, so two Nudges shift a die by up to 2. Each use costs bouquets according to that Trick's Strain.

**Strain**:
A Trick's run-long usage level. A use costs nothing at Strain 0 and 2^Strain bouquets otherwise, then raises Strain by one; each new encounter lowers it by one, so one use per encounter stays free.
_Avoid_: Trick reset, Trick stack.

**Echo**:
A Trick that replaces the numerical value on the target die's currently showing physical face with a copied value for the rest of the encounter, without copying traits; other physical faces remain unchanged, so the die may acquire repeated values.

**Whistle**:
A Trick that shifts the face values named by the turn's request one value up or down, without wrapping. It is the only player effect that edits a request.

**Sleeve**:
One of the player's two hiding places, left and right, each holding one Alteration until it is used.

**Alteration**:
A single-use item kept in a Sleeve and used during an encounter, such as giving the showing face of a chosen die a face trait.
_Avoid_: Consumable, Potion, Glyph.

**Shop**:
A place between encounters where the player spends bouquets on at most six randomized wares: Charms, an Alteration, an act level chosen among three, a Spectacle, and the cycle's Patronage. One ware is the product of the day, at half price. Skipping the shop from the cleared screen, before seeing it, pays 2 bouquets for every full 6 held, at most 12; leaving a shop once seen pays nothing.

**Spectacle**:
A shop ware applied on purchase rather than kept, such as doubling the player's bouquets.
_Avoid_: Immediate.

**Patronage**:
A permanent run upgrade bought in the shop, after Balatro's vouchers. One is offered per cycle and stays on offer until bought or until the Jury.
_Avoid_: Voucher.

**Bouquets**:
The currency of a run, thrown by a pleased crowd: earned through bounties, Bows, and effects that grant bouquets, and spent in the shop. Dice left out of the scoring line-up earn nothing by themselves.
_Avoid_: Money, coins, gold, sous.

**Bounty**:
A guaranteed bouquet reward for clearing an encounter, shown before the encounter is chosen.
