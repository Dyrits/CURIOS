# Curios

Curios is a joyful dice adventure set in the Belle Époque, centered on building combinations through acquired effects and special dice. An encounter is a performance before a crowd rather than a fight: the player accumulates score over six turns while answering the crowd's requests. The traveler's identity and quest remain open.

## Language

### Dice

**Curio**:
A playable die, giving the game its name. Each Curio retains its own upgrades, traits, and condition.

**Permanent die**:
A Curio retained across encounters with its individual face set, upgrades, and properties. A failed Heckle decays it, or destroys it outright at d4.

**Dice pool**:
The player's collection of Curios, starting at four d6s and holding at most twelve dice. It is what the player has in place of a health bar: it erodes by size before it erodes by count.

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
A play consisting of an initial roll, optional rerolls drawn from the encounter's reroll budget, and the automatic scoring of one combination. An encounter has six turns, plus an optional Overflow turn.

**Reroll**:
An optional additional roll of selected dice during a turn, keeping the other dice unchanged. Each encounter allows up to six rerolls in total, shared across its turns.

**Commitment**:
The act that ends a turn's rerolls and scores its combination.

**Cascade**:
The resolution of a committed turn, showing each figure's Applause and Encore, then each Charm's effect in slot order, then Ensemble and Éclat.

**Combination**:
The single named set of figures a turn scores, chosen automatically as the highest-scoring way to arrange the roll into figures, such as Pair, Full house (a three of a kind and a pair), or a straight together with a pair. Common sets carry invented names; others are named after their figures.
_Avoid_: hand type.

**Figure**:
One scoring group of dice within a combination, such as a pair, a three of a kind, or a straight. Each figure has its own base Applause and Encore, level, Mastery, and streak. A die belongs to at most one figure, and dice of the same value never split into two same-value figures: four fives are a four of a kind, not two pairs, though a straight may take one of them.
_Avoid_: group, component.

**Straight**:
A figure of four or more consecutive numerical values.

**Pair**:
A figure of two dice with the same numerical value.

**Three of a kind**:
A figure of three dice with the same numerical value.
_Avoid_: Brelan (use the English name in project documentation).

**High die**:
The combination scored when no figure is present: only the highest-showing die scores.

**Exact combination**:
A combination identified by its figures and particular printed face values, such as a three of a kind of fives.

**Score**:
The result of a turn's combination: the sum of each figure's Applause × Encore, multiplied by the Ensemble and the Éclat, with Charms applying in slot order.
It accumulates toward the encounter's goal and Overflow goal.
_Avoid_: damage, health, hit points.

**Applause**:
A figure's additive value: its base Applause plus each of its dice's face × power, plus Applause bonuses.
_Avoid_: Chips, Force, Powered sum, Floor.

**Encore**:
A figure's multiplying value: its base Encore plus 2 per streak step, plus Encore bonuses.
_Avoid_: Mult.

**Lead figure**:
The figure with the highest Applause × Encore before Charms. Hand-wide Applause and Encore bonuses apply to it.

**Ensemble**:
The number of figures in the turn's combination, multiplying its score.

**Éclat**:
The turn's global multiplier, starting at 1. Hand-wide Charms add to it or multiply it in slot order, which is where Charm order changes the result.
_Avoid_: multiplicator, global Mult.

**Streak**:
The count of preceding consecutive turns in which a figure scored, resetting on a turn without that figure or at a new encounter. Each step adds 2 to that figure's Encore.

**Figure level**:
A run-long raise of a figure's base Applause and Encore, bought in the shop or granted by a Favour. Every combination containing that figure benefits.
_Avoid_: Combination level, Combination progression.

**Mastery**:
A figure's standing with the crowd, shown as up to three stars earned after 6, 12, and 24 scorings of that figure during the run. Each star lets the figure fulfil one more depth of request naming it without the roll: General, then Qualified, then Exact. A request so covered shows as complete when its turn begins. Mastery adds no figure level, and bought levels do not count toward it.

**Momentum**:
A once-per-turn reward earned when every die in the pool scores in the turn's combination, resolved at turn end. It offers a permanent-die upgrade or a revival, or 4 bouquets when neither is possible.
_Avoid_: Growth.

### The crowd

**Request**:
The crowd's single demand for a turn, such as "the combination should include a straight", fixed in advance by the encounter and shown by type, with the other five in turn order, before the encounter is chosen; its full text and bonus show on hover. The scored combination fulfils it or not automatically. A fulfilled request pays 2 bouquets and the bonus it prints, which lasts for the rest of the encounter, such as a reroll. Requests left unplayed when the goal is reached pay their 2 bouquets as well.
_Avoid_: Expectation, Intent.

**Depth**:
How demanding a request is for the figure it names: General ("include a Pair"), Qualified, with a size or count ("a Straight of 5", "two Pairs"), or Exact, with named values ("a Pair of 5s"). A compound request takes the depth of its hardest part. Deeper requests dominate later cycles and harder encounters.
_Avoid_: request level, tier.

**Wish**:
A request with a larger bonus and no penalty when it is not fulfilled.

**Heckle**:
A request whose failure decays one permanent die of the player's choice; a d4 is destroyed instead.
_Avoid_: Threat, Danger, Menace.

**Snub**:
A request whose failure makes the turn's combination score nothing.
_Avoid_: Nullify.

**Scandal**:
A request whose failure imposes an encounter-specific effect, written in full on the request.
_Avoid_: Hex.

**Ovation**:
The reward for a clean performance: an encounter in which every played request is fulfilled, or its failure absorbed by a Parasol or a Safety net. Each Ovation offers a choice of 6 bouquets, a new d6 unless the pool holds twelve dice, or two die upgrades.

**Parasol**:
A ward against one failed Heckle: the die does not decay. Units are spent automatically and last until used.
_Avoid_: Block, Aegis.

**Safety net**:
A ward against one failed Snub: the combination keeps its score. Units are spent automatically and last until used.
_Avoid_: Block, Aegis.

**Claque**:
An item held in a Sleeve and used before commitment to fulfil the turn's request whatever the combination, paying its bouquets and bonus. Named after the hired applauders of Paris theatres.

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
A single performance of six turns, with a goal, an Overflow goal, and a fixed sequence of requests. Reaching the goal ends its regular turns.

**Matinée**:
The gentlest encounter a regular round can offer: the lowest goal and bounty, with the mildest requests.

**Soirée**:
The middle encounter a regular round can offer.

**Gala**:
The most demanding encounter a regular round can offer: the highest goal and bounty, with the harshest requests.

**Overflow prize**:
The reward for reaching an encounter's Overflow goal, such as a Charm, a die, or a figure level, shown before the encounter is chosen.

**Goal**:
The score an encounter requires within its six turns. Visible before the encounter is chosen.
_Avoid_: Clearing line.

**Overflow goal**:
A higher score in the same encounter, awarding its Overflow prize. Visible before the encounter is chosen.
_Avoid_: Prize line.

**Overflow turn**:
One extra turn, available once the goal is reached if the Overflow goal is not.

**Defeat**:
The end of the run, occurring when an encounter's goal is not reached within its six turns or when the dice pool is empty. Losing dice short of the last one does not end the run.

### Items and economy

**Charm**:
A collectible passive-effect item, distinct from a Curio. Copies of the same Charm share a stack; the player can hold up to 6 Charm stacks, which trigger in their slot order. Economy and scoring Charms compete for the same slots. Replacing a stack discards all its copies.
_Avoid_: Relic, Artifact, Joker.

**Charm stack**:
A collection of copies of the same Charm occupying one of the 6 Charm slots and one position in the trigger order. The Charm's effect rules determine how additional copies change its effect.

**Trick**:
An ability the player deliberately activates, with two Trick slots. Each use costs bouquets according to that Trick's Strain.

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
A place between encounters where the player spends bouquets on randomized offers: Charms, Tricks, Alterations, die upgrades, and immediate effects that are applied on purchase rather than kept, such as a figure level chosen among three.

**Bouquets**:
The currency of a run, thrown by a pleased crowd: earned through bounties, fulfilled and unplayed requests, and effects that grant bouquets, and spent in the shop. Dice left out of the scoring combination earn nothing by themselves.
_Avoid_: Money, coins, gold, sous.

**Bounty**:
A guaranteed bouquet reward for clearing an encounter, shown before the encounter is chosen and awarded independently of Overflow.
