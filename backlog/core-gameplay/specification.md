# Curios — core gameplay design in progress

This is a partial record of settled scoring rules from the design interview, not a complete implementation specification.

The original rules below are historical. The [consolidated v2 rules](../../.refinement/core-gameplay/v2/CURRENT-RULES.md) capture the user's revised decisions and distinguish prototype assumptions. The [human playtest review](../../.refinement/core-gameplay/v2/playtest-review.md) preserves the chronological discussion, including superseded alternatives. Use the consolidated rules for the current prototype.

## Working theme

- Working title: Curios (previously Roll'em).
- Setting: The Velvet House, an occult gambling house.
- Visual direction: warm, theatrical, and slightly uncanny. This is provisional and can evolve.
- Vocabulary: Curios are the playable dice and give the game its name; Charms are collectible passive-effect items; Tricks are activated abilities; Die traits are properties attached to individual dice; Hexes are harmful effects imposed by opponents or other sources.
- Selectable characters with a starting trick and passive item are under consideration, not yet a confirmed requirement.

## Group scoring

- Single: face value × 1. Each resolved single advances the single streak and adds 1 to single progression after scoring.
- Pair: sum of its dice × 2.
- Three of a kind: sum of its dice × 3.
- Four of a kind: sum of its dice × 4.
- Five of a kind: sum of its dice × 5.
- Matching groups are the core scoring units. Full houses and other special patterns have no independent base score; their additional rewards can be unlocked through acquired bonuses.
- Without a relevant bonus, a full-house-shaped result can be resolved as a pair and a triple under the ordinary scoring rules.
- Multiple pairs or triples are separate groups, rather than dedicated combination categories.
- The player selects groups and their resolution order. Each die can participate in only one selected group.
- Dice may be left unused, allowing the player to preserve a streak rather than resolve a different combination type.
- Each resolved group advances its combination streak, including multiple groups within one turn. The second consecutive pair can benefit from the streak advance caused by the first.
- Resolving a different combination type breaks the active streak.
- A turn with no resolved scoring groups breaks the active streak. Leaving only some dice unused does not itself break it.
- Streaks reset between opponents by default; bonuses can preserve them.
- Special-pattern bonuses enhance ordinary group resolutions rather than replacing them. The same groups can trigger multiple acquired bonuses.
- Matching-group damage = sum of participating dice × group size + existing combination progression + streak bonus.
- After scoring, each pair increases pair progression by 2; each triple increases triple progression by 3; the same rule extends by group size. Later groups in the same turn use the updated progression.
- Streak bonus = sum of the current group × number of preceding consecutive groups of that type. The first group receives zero streak bonus. Recompute this bonus for the current group rather than accumulating previous streak bonuses.
- If the current group repeats the immediately preceding group's exact values within the same streak, double the current streak bonus only. This does not double base damage or progression and does not compound the doubling from previous groups.
- Example from zero progression: four consecutive pairs of sixes deal 24, 50, 76, and 102 damage with the exact-value reward. Without that reward, the underlying formula would give 24, 38, 52, and 66.

## Straights and ones

- A straight is a basic scoring group of at least four consecutive numerical values, distinct from a streak of repeated group resolutions.
- Straight base damage: sum of participating dice × number of participating dice.
- Each straight length is a distinct combination type with its own progression track. Resolving a different straight length breaks the active streak.
- Each straight increases its own progression by its number of dice after scoring: straight-4 gains 4, straight-5 gains 5, and so on.
- One is a numerical scoring value, eligible for straights and matching groups, including singles.
- A straight containing one pays one dollar per participating die, replacing rather than adding to the ordinary payout for its one.
- A pair of ones has base damage (1 + 1) × 2 = 4 and pays 2 dollars. It can continue a pair streak.
- Normal money payouts occur only when a group containing one resolves, paying one dollar per participating die. Unused ones pay nothing. The payout is counted once, rather than adding a separate payment for the one itself.

## Run progression and pool growth

- A regular character starts with four d4 dice Curios.
- The player can hold up to 20 Charm stacks. Copies of the same Charm share a stack, so acquiring another copy does not consume another slot. Each Charm defines how its effects scale with copies; no per-stack copy cap has been specified.
- The player has four Trick slots. The 20-stack limit applies to Charms, not the dice pool. Each die Curio retains its own upgrades, traits, and lock state even when grouped with similar dice.
- Combination progression persists across opponents until the run ends, then resets for a new run.
- Locked dice count toward the all-matching pool growth condition. Matching the enlarged pool on a subsequent turn can award another die.
- A newly awarded die starts unlocked and is available from the next turn.
- Face-count upgrades follow d4 → d6 → d8 → d10 → d12 → d14 → d16 → d18 → d20.
- Upgrades apply to individual dice, allowing mixed face counts within the pool.
- Each all-matching pool growth reward grants a new d4.
- Some acquired bonuses should make combinations easier to form, including with larger dice. Their specific effects and limits remain to be designed.
- Upgrading a die preserves its special properties.

## Bonus design

- Both active and passive bonuses exist, including deliberately powerful effects.
- Each Trick is usable once per encounter, not once per turn.
- Manipulation bonuses may change dice after the final reroll and before commitment. Locked dice remain unchanged unless an effect explicitly overrides locking.
- A powerful boss Charm example permits repeated rerolls of unlocked odd-valued dice without spending normal rerolls; an even-valued variant is also intended. An eligible die can be rerolled again if its new value remains eligible.
- Nudge (adjust a value) and Echo (copy a value) are candidate effects. They may become starting choices, acquired abilities, or die-bound properties; placement is unresolved.

## Encounters

- Locked dice unlock when an opponent is defeated. The next encounter begins with the surviving dice pool unlocked; equipment and combination progression persist.
- The opponent's next action is visible before the player's turn and resolves afterward if the opponent survives. Defeating the opponent cancels its pending action.
- Start with basic attacks that lock one targeted die.
- Later opponents can have stronger effects, including destroying dice or applying Hexes.
- Destruction permanently removes the die, its upgrades, and its traits for the rest of the run. Destroying the last die causes immediate defeat.
- Locked singles remain usable for scoring, progression, streaks, and predictions. Basic attacks still move the player toward defeat; later Hexes can challenge specific strategies.
- Dice are Curios both mechanically and in the fiction. Their power absorbs an ordinary attack by expending their rolling energy, leaving them locked on their current face.

## Run structure, shops, and bank

- A run progresses through rooms of The Velvet House, each ending with a boss, and concludes by defeating the final opponent.
- Between opponents, shops offer randomized purchases of individual die upgrades, Charms, and Tricks. Bosses additionally offer a choice of powerful rewards.
- The player chooses between two opponents at an encounter; choosing one permanently closes the other option at that encounter. Preview information remains to be settled.
- A shop bank pays interest on deposited money, not on carried money. Calculate complete five-dollar blocks from the bank balance before the payout: regular-opponent interest = floor(balance / 5); boss interest = 2 × floor(balance / 5), replacing regular interest for that victory.
- Interest is added to the bank balance and participates in later interest calculations. A $14 balance earns $4 after a boss, becoming $18.
- Money may be freely deposited or withdrawn during any shop visit between encounters; it is not locked until the room's boss. Interest stays in the bank rather than being transferred to carried money.
- Exact interest credit timing relative to victory rewards and shop entry remains to be settled.

## Predictions

- Before the initial roll, the player may predict the full pool's combination layout without specifying face values.
- A matching result doubles the whole turn's damage; a mismatch halves the whole turn's damage. Predicting is optional.
- Locked dice can satisfy predictions without being rolled again, including when the entire pool is locked.
- Single-only predictions are allowed, including their guaranteed-success potential; bonuses are intended to balance this strategy against other builds.
- Dice can be partitioned into legal groups to satisfy the predicted layout. For example, four equal dice can be resolved as two pairs to fulfill a two-pair prediction.
- The interface should suggest legal combinations from the current roll, helping the player select groups and their resolution order.

## Still unresolved

- How unlocked special-pattern bonuses trigger, stack, and interact with group resolution.
- Additional combination types and groups larger than five dice.
- Rounding when halving odd damage totals.

## Approved first playable scope

- One character starting with four d4s and Nudge.
- Two regular encounters followed by a boss.
- Shops with individual die upgrades, the bank, and approximately six test Charms.
- Simple dice visuals and complete scoring previews.
- Echo available to acquire as a Trick.
- Opponent health, prices, and specific Charm effects remain provisional tuning decisions.
- The full game's presentation target is in-browser 2.5D: 3D dice on a fixed tabletop with a 2D interface. Simple visuals suffice for this first test.
