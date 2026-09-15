# Curios

Curios is a joyful dice adventure across distinct biomes, centered on building combinations through acquired effects and special dice. The traveler's identity and quest remain open.

## Language

**Curio**:
A playable die, giving the game its name. Each Curio retains its own upgrades, traits, and condition.

**Charm**:
A collectible passive-effect item, distinct from a Curio. Copies of the same Charm share a stack; the player can hold up to 12 Charm stacks.
_Avoid_: Relic, Artifact.

**Charm stack**:
A collection of copies of the same Charm occupying one of the 12 Charm inventory slots. The Charm's effect rules determine how additional copies change its effect.

**Trick**:
An ability the player deliberately activates, with one base use per encounter and additional stored charges obtainable through growth. The player has four Trick slots.

**Trick charge**:
A universal stored extra use, spendable on any owned Trick and carried between encounters until consumed. Normal encounter uses are consumed first; charges do not change the Trick's permitted activation phase.

**Die trait**:
A property attached to an entire die, with an active or passive effect. A die can carry up to two whole-die traits, separately from its face traits.

**Face trait**:
A property attached to an individual face of a die. Each face can carry up to two face traits; only retained faces keep their traits when a die is downgraded.

**Echo**:
A Trick that temporarily replaces the numerical value on the target die's currently showing physical face with a copied value for the rest of the encounter, without copying traits. Other physical faces remain unchanged, so the die may acquire repeated values.

**Hex**:
A harmful effect imposed by an opponent or another source.

**Turn**:
A play consisting of an initial roll and up to two optional rerolls, followed by the player's chosen use of the final result.

**Reroll**:
An optional additional roll of selected dice during a turn, keeping the other dice unchanged.

**Combination**:
A legal scoring group selected from the dice results, such as a pair, straight, or all-different combination. Special patterns such as full houses can reward combinations through acquired effects rather than providing independent base scores.

**Combination perk**:
An acquired or character-innate effect applied alongside a combination's damage. Each acquisition adds an effect targeting either a whole combination type or exact printed faces for a stronger version; applicable broad and exact effects activate together.

**Exact combination**:
A combination identified by its type and particular printed face values, such as a pair of twos. It can be the narrower target of an enhanced combination perk.

**Single**:
An individual die outside the chosen combinations, left unused to earn money. It does not reduce incoming attack value.

**All-different**:
A combination in which every die in the usable pool at offensive commitment shows a different numerical face value. A one-die pool qualifies; a die revived afterward does not invalidate the committed combination.

**Straight**:
A scoring group of at least four consecutive numerical values, including one when applicable. Each length is a distinct combination type with its own streak and progression track.

**Pair**:
A scoring group of two dice with the same numerical value. Two pairs are two separate scoring groups, rather than a distinct combination type.

**Three of a kind**:
A scoring group of three dice with the same numerical value. Multiple such groups can be scored separately in a sufficiently large dice pool.
_Avoid_: Brelan (use the English name in project documentation).

**Full house**:
A special pattern composed of a three of a kind and a pair of a different value played together in one attack action. An enabling Charm or other bonus rewards it on top of the constituent combinations' damage and perks; it has no independent base score.

**Special pattern**:
A dice pattern, such as a full house, whose additional reward is unlocked through a bonus and requires its constituent groups to be played together in one attack action. Ordinary matching groups remain the core scoring units.

**Resolution order**:
The order in which the player executes scoring groups, each resolving immediately. Each die belongs to at most one selected group, and dice may be left unused.

**Committed dice**:
Dice whose faces and offensive allocations are fixed for resolution. A die revived through growth may extend an existing group without releasing those commitments.

**Growth**:
A once-per-turn reward earned by filling the turn's growth counter through dice committed to attacks and applicable bonus credit, offering a permanent-die upgrade, revival, or a stored Trick charge. Without bonuses, all usable dice must be committed; the qualifying attack pauses before resolution for the growth choice.

**Revival**:
Restoration of an exhausted permanent die through growth, without an additional downgrade. The die rolls once and may join the pending committed attack before it resolves, including during the finishing phase, but cannot reroll, block, or mitigate that turn.

**Bonus**:
An obtainable benefit that contributes to the player's combination-building strategy. Special-pattern bonuses enhance ordinary group resolutions, and the same groups can trigger multiple acquired bonuses.

**Active bonus**:
A benefit the player deliberately activates, such as changing a die's value. Its use limits depend on the effect.

**Passive bonus**:
A benefit that applies automatically or changes the rules while owned. It may grant extra permitted actions, such as free rerolls of eligible values.

**Special die**:
A die with distinguishing gameplay properties that the player can acquire or improve.

**Die upgrade**:
An increase in an individual die's face count and power along d4 → d6 → d8 → d10 → d12. Dice in the same pool can have different upgrade levels.

**Die downgrade**:
A reduction of an individual die's face count and power by one size step. The player chooses which existing printed faces to retain.

**Face set**:
The collection of equally likely printed faces on a die. Its size determines whether the die is a d4, d6, d8, d10, or d12; its values need not run consecutively from one.

**Die power**:
A die's intrinsic offensive face-value multiplier: 0 for a d4, 1 for a d6, 2 for a d8, 3 for a d10, and 4 for a d12. Zero power removes the die's own powered contribution without preventing combination participation or group bonuses; power does not multiply defensive contributions.

**Effective value**:
A die's numerical face value multiplied by its die power, used when summing its contribution to outgoing damage.

**Block**:
Protection granted by a power that absorbs one incoming attack per shield. Shields stack and unused shields expire at turn's end unless an effect specifies otherwise.

**Break**:
Cancellation of one opponent action by matching that action's full printed dice faces, regardless of die power. It deals no damage; the player's matching dice return to the pool to roll with the breaking-die reward.

**Breaking die**:
A temporary reward die obtained through a Break, starting at d12 and available to roll in the turn it is earned. Each independently decays at turn's end through d10, d8, d6, and d4 before dismissal, carries its current size between encounters, and cannot be sacrificed.

**Permanent die**:
A Curio retained across encounters with its individual face set, upgrades, and properties. Sacrifice can exhaust and downgrade it or permanently remove it at d4.

**Exhausted die**:
A permanent die unavailable for play until revived or restored after the encounter. Its current face set, size, and individual properties remain attached to it.

**Sacrifice**:
The loss of a die's availability immediately before an otherwise lethal attack group lands, cancelling that group's damage. A player's permanent die exhausts and downgrades, or is removed at d4; special opponents with sacrifice abilities retain their pre-hit health, and breaking dice are ineligible.

**Defeat**:
The player's loss when an incoming hit is neither cancelled nor absorbed and no eligible die can be sacrificed. Having no usable dice does not itself cause defeat.

**Guard**:
An opponent's defensive action that blocks one incoming attack, represented by a dice combination that can be cancelled through a Break.

**Intent**:
An opponent's announced action category, currently Attack or Guard. Its displayed dice combinations show the actions the player can Break.

**Signature pattern**:
An opponent-specific sequence of intent and combination steps, including weighted random steps. Its dice-count-dependent version restarts when the available dice count changes; failed steps otherwise advance the sequence.

**Escalation**:
An opponent's scheduled gain of a standard d6 at the start of turns 6, 12, 18, and so on, before that turn's actions are generated and revealed.

**Stunned**:
An opponent condition that causes its next scheduled action to be skipped, rather than postponed.

**Vulnerable**:
An opponent condition that doubles damage taken for its duration.

**Opponent**:
An enemy the player aims to defeat by reducing its life, potentially capable of attacking and using skills.

**Encounter**:
A confrontation with an opponent whose announced action follows the player's turn if it survives. Defeating the opponent cancels its pending action.

**Shop**:
A place between opponents where the player spends money on randomized offers, including individual die upgrades, Charms, and Tricks.

**Bank**:
A shop service holding money separately from carried funds, with free access to deposits and withdrawals at every shop between encounters. Each victory adds interest directly to the bank balance: one dollar per complete five dollars deposited for a regular opponent, or two per complete five for a boss.

**Money**:
Currency earned by leaving usable permanent or bonus dice unused, with increasing payouts for consecutive unused turns and counters resetting between encounters. The printed face one does not itself grant money.


**Dice pool**:
The player's collection of Curios, including permanent dice and temporary breaking dice.

**Overflow**:
Excess damage from the killing attack and subsequent attacks during the finishing phase. Overflow fills a run-wide reward meter that gains levels and grants rewards.

**Finishing phase**:
The period after an opponent is defeated when remaining rolled dice can be used for further attacks to earn Overflow before collecting rewards. Enemy intents, ordinary rolls, and Breaks are unavailable; growth revival may still roll a die into the pending attack.

**Streak**:
A sequence of resolutions of the same combination type, advancing once per scoring group even within a turn. Unused singles do not themselves interrupt it, but a turn with no scoring groups breaks it.

**Combination progression**:
An increase in a combination's value through cumulative use, whether or not those uses are consecutive. It persists across opponents until the end of the run and resets for a new run.
