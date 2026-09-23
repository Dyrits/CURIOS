# Curios

Curios is a joyful dice adventure across distinct biomes, centered on building combinations through acquired effects and special dice. An encounter is a performance rather than a fight: the player accumulates score while an opponent interferes, and the opponent is answered by mirroring the pattern it announces. The traveler's identity and quest remain open.

## Language

**Curio**:
A playable die, giving the game its name. Each Curio retains its own upgrades, traits, and condition.

**Charm**:
A collectible passive-effect item, distinct from a Curio. Copies of the same Charm share a stack; the player can hold up to 12 Charm stacks.
_Avoid_: Relic, Artifact.

**Charm stack**:
A collection of copies of the same Charm occupying one of the 12 Charm inventory slots. The Charm's effect rules determine how additional copies change its effect.

**Charm fusion**:
Consumption of two identical Common Charms to create the Uncommon Charm specified by a fixed, revealed recipe in a shop. Only selected Charm types have recipes; fusion is distinct from keeping copies stacked.

**Trick**:
An ability the player deliberately activates, with four available Trick slots. Each of the four Tricks has an independent activation price of free, then 2, 4, 6… coins, starting over each encounter or when that Trick is reset.

**Trick reset**:
An immediate reset of a Trick's escalating activation price to free, after which its price sequence begins again. It is not a stored charge and does not alter permitted targets or activation phases.

**Die trait**:
A property attached to an entire die, with an active or passive effect. A die can carry up to two whole-die traits, separately from its face traits.

**Face trait**:
A property attached to an individual physical face of a die. Each face can carry up to two face traits. A face deactivated by downgrade keeps its traits dormant rather than losing them; they resume when the face reactivates.

**Echo**:
A Trick that temporarily replaces the numerical value on the target die's currently showing physical face with a copied value for the rest of the encounter, without copying traits; other physical faces remain unchanged, so the die may acquire repeated values. The source may be a permanent or breaking die, including a spent die with a visible value; the target must be a ready permanent die, and committed dice remain fixed.

**Whistle**:
A Trick that moves one revealed intent's printed faces one value up or down — every die in that intent, in the same direction, without wrapping. It is the only player effect that edits a revealed intent.

**Turn**:
A play consisting of an initial roll, up to two optional rerolls, and a single commitment of the final result.

**Reroll**:
An optional additional roll of selected dice during a turn, keeping the other dice unchanged.

**Commitment**:
The act that fixes the scoring hand and Break allocations for a turn.
Unblocked Threat targets are chosen during resolution, before Momentum.

**Cascade**:
The resolution of a committed turn, showing individual die contributions, combination and streak multipliers, progression, and acquired bonuses.

**Score**:
The result earned by a scoring group from its powered sum, combination and streak multiplier, progression, and acquired effects.
It accumulates toward the encounter's goal and Overflow threshold.
_Avoid_: damage, health, hit points.

**Value**:
The numerical value showing on a die's physical face, used both for matching and for its face × power contribution.
Score bonuses do not change that matching value.

**Individual contribution**:
A scoring die's face × power, plus its individual bonuses, then multiplied by its individual multipliers.

**Powered sum**:
The sum of the scoring dice's individual contributions, before combination and streak multipliers or progression.

**Force**:
A superseded scoring factor that combined dice count, die powers, and bonuses under the former Value × Force model.
Current scoring uses individual face × power contributions instead.

**Floor**:
A group's base score before streak, progression, or acquired effects: the sum of each die's face × power, multiplied by group size for matching groups and straights or by one for All-different.
It is displayed before commitment and used by Nullify.

**Combination**:
A legal scoring group selected from the dice results, such as a pair, straight, or all-different combination.

**Combination perk**:
An acquired or character-innate effect applied alongside a combination's score. Each acquisition adds an effect targeting either a whole combination type or exact printed faces for a stronger version; applicable broad and exact effects activate together.

**Exact combination**:
A combination identified by its type and particular printed face values, such as a pair of twos. It can be the narrower target of an enhanced combination perk.

**Single**:
An individual die outside the chosen combinations, left unused to earn money.

**All-different**:
A combination requiring every active die to show a distinct numerical face value, including dice allocated to Breaks and temporary breaking dice; a one-die pool qualifies.
Only its unallocated scoring dice contribute to the powered sum, multiplied by 2 to the power of its preceding consecutive scored turns.

**Straight**:
A scoring group of at least four consecutive numerical values, including one when applicable. Each length is a distinct combination type with its own streak and progression track.

**Pair**:
A scoring group of two dice with the same numerical value. Two pairs are two separate scoring groups of *different* values, rather than a distinct combination type.

**Three of a kind**:
A scoring group of three dice with the same numerical value. Multiple such groups can be scored separately in a sufficiently large dice pool.
_Avoid_: Brelan (use the English name in project documentation).

**Maximal grouping**:
The rule that every selected die showing the same value forms one group. Four dice showing three are a four of a kind and cannot be played as two pairs.

**Momentum**:
A once-per-turn reward for using the turn's dice in scoring groups or Breaks, including applicable bonus credit, resolved at turn end. It offers a permanent-die upgrade, a revival, or an immediate reset of one chosen owned Trick.
_Avoid_: Growth.

**Removed die**:
A permanent die eliminated when a Threat downgrades it below d4. It sits outside the dice pool, counting toward nothing, until Revival returns it. The number of removed dice awaiting Revival is a countable state some Charms can read.

**Revival**:
The return of a removed die to the pool as a d4, through Momentum. It is the only way a removed die comes back.

**Bonus**:
An obtainable benefit that contributes to the player's combination-building strategy. The same groups can trigger multiple acquired bonuses.

**Active bonus**:
A benefit the player deliberately activates, such as changing a die's value. Its use limits depend on the effect.

**Passive bonus**:
A benefit that applies automatically or changes the rules while owned. It may grant extra permitted actions, such as free rerolls of eligible values.

**Special die**:
A die with distinguishing gameplay properties that the player can acquire or improve.

**Die upgrade**:
An increase in an individual die's face count and power along d4 → d6 → d8 → d10 → d12. Dice in the same pool can have different upgrade levels. If the die previously held a face at the new size, that exact physical face reactivates with its original value and traits; otherwise a new face is created.

**Die downgrade**:
A reduction of an individual die's face count and power by one size step, deactivating its lowest-value physical faces automatically. Deactivated faces are not destroyed; see Face trait. There is no player choice of which faces to keep.

**Face set**:
The collection of equally likely printed faces on a die. Its size determines whether the die is a d4, d6, d8, d10, or d12; its values need not run consecutively from one.

**Die power**:
A multiplier on a die's own showing value: 0 for a d4, 1 for a d6, 2 for a d8, 3 for a d10, and 4 for a d12.
A d4 contributes zero base score but may still contribute acquired bonuses.

**Block**:
Protection granted by a power that absorbs one unbroken intent of any type per shield. Shields stack and unused shields expire at turn's end unless an effect specifies otherwise.

**Aegis**:
Persistent protection that absorbs one unbroken intent of any type per unit and survives turn and encounter endings until consumed. Ordinary expiring shields are consumed before Aegis.

**Break**:
Cancellation of one intent by matching its full printed dice faces, regardless of die power. It spends the matching dice for the turn, contributing to Momentum but earning no unused-dice income, and fills the Break counter by one unless that turn is a Clean Break.

**Break counter**:
A run-long counter filling by one per Break on turns that are not Clean Breaks. At four it awards a breaking die and resets to zero, while a Clean Break leaves its existing count unchanged.

**Breaking die**:
A temporary reward die awarded by the Break counter or by a Clean Break, arriving on the turn after it is earned. It starts at d12, rolls with the turn it arrives on, earns no income for the turn it was won, and decays through d10, d8, d6, and d4 before dismissal while retaining its size between encounters. It cannot carry traits or be targeted by Tricks; it may supply Echo's source value without being changed, and Charms affect it normally.

**Clean Break**:
A turn in which every revealed intent is broken. It awards one breaking die for the following turn and neither advances nor resets the Break counter, so the two reward paths cannot stack in that turn.

**Permanent die**:
A Curio retained across encounters with its individual face set, upgrades, and properties. A Threat downgrades it, or removes it outright at d4.

**Dice pool**:
The player's collection of Curios, including permanent dice and temporary breaking dice. It is what the player has in place of a health bar: it erodes by size before it erodes by count, and nothing restores it between encounters.

**Defeat**:
The player's loss, occurring when the dice pool is empty. There is no failure by score.

**Intent**:
An opponent's announced action, shown before the player rolls as a dice combination the player may Break. Every intent is a Threat, a Nullify, or a Hex, and its colour states which.

**Threat**:
A red intent that downgrades one permanent die if it is not broken. The player chooses which die; a d4 is removed instead. There is no cap on how many resolve in one turn.
_Avoid_: Menace (the French noun; resolved in favour of the plain English term, matching Nullify and Hex).

**Nullify**:
A blue or black intent that cancels the committed group with the highest floor if it is not broken. The player chooses on a tie.

**Hex**:
A violet intent imposing an opponent-specific harmful effect, written in full on the intent, if it is not broken. Only some opponents and the bosses carry Hexes. A Hex that costs the player a whole turn is a boss signature only.

**Signature pattern**:
An opponent-specific sequence of intent and combination steps, including weighted random steps. Its dice-count-dependent version restarts when the available dice count changes; failed steps otherwise advance the sequence. Escalation never changes an opponent's mix of intent types.

**Escalation**:
An opponent's scheduled strengthening before that turn's intents are generated and revealed, and the encounter's only clock. Ordinarily it gains a standard d6, producing more intents than the player can answer; one regular opponent instead upgrades its existing dice, making its intents unmatchable rather than merely numerous. The cadence varies by opponent, is shown before the encounter is chosen, and a countdown to the next escalation is displayed throughout.

**Stunned**:
An opponent condition that causes its next scheduled action to be skipped, rather than postponed.

**Vulnerable**:
An opponent condition that doubles the score of groups resolved against it for the duration.

**Opponent**:
The performance's interference: a creature that announces intents each turn and escalates on its own cadence. It has no life and cannot be defeated; the player leaves once the clearing line is crossed.

**Encounter**:
A single performance against one opponent, measured by a rising score bar carrying a clearing line and a prize line. The opponent acts after each of the player's turns and continues acting after the clearing line is crossed, until the player chooses to move on.

**Clearing line**:
The score an encounter requires before the player may move on. Visible before the opponent is chosen.

**Prize line**:
A higher score in the same encounter, awarding that opponent's previewed prize. Visible before the opponent is chosen. Reaching it is optional, and the opponent keeps acting and escalating while the player pursues it.

**Overflow**:
Score past the prize line. It resets between encounters rather than accumulating across the run.

**Streak**:
The count of preceding consecutive turns in which a combination type scored, advancing at most once per turn and resetting on a turn without that type or at a new encounter.
Matching groups and straights add powered sum × streak to their base score; All-different uses a ×2^streak multiplier instead.

**Combination progression**:
A persistent score bonus for a combination type, added after its powered sum and combination or streak multiplier.
Each scored turn advances it once by the group size for matching groups and straights, or by one for All-different, before acquired progression bonuses.

**Shop**:
A place between opponents where the player spends money on randomized offers, including individual die upgrades, Charms, and Tricks.

**Money**:
Currency earned through bounties and leaving eligible dice unused, with increasing payouts for consecutive unused turns and counters resetting between encounters. The printed face one does not itself grant money.

**Bounty**:
A guaranteed coin reward for clearing an encounter, shown before the opponent is chosen and awarded independently of Overflow and unused-die income.
