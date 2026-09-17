# Curios — next catalogue draft

Status: catalogue under review. **Target: 48 Charms, 12 die traits, 12 face traits, 4 Tricks.** D12 awaits a replacement after Conductor moved to F12; T04 contains a replacement proposal for rejected Recast. This is a design document, not an implemented prototype. The [interview](next-iteration-interview.md) retains the feedback and decision history.

**Review labels:** Retained = positively reviewed direction, with requested edits incorporated. Revised = tentative suggestion made concrete or adaptation required by a later rule change. New = replacement proposal for a rejected effect. Revised and New entries still need review. All rarities, prices, recipes, and new interaction details remain tuning proposals.

## Shared rules

- **Momentum** is the once-per-turn reward for using the turn's dice in attacks or Breaks. Upgrade and revival remain; the former charge choice becomes a **Trick reset**.
- All four Tricks cost **free → 2 → 4 → 6 → 8…**, with independent price counters that restart each encounter. A reset returns the affected Trick's sequence to free. Momentum immediately resets one chosen owned Trick. There is no stored charge or alternative charge payment.
- **Aegis** persists across turns and encounters until hit. Consume ordinary expiring shields first, then Aegis, then request a sacrifice.
- **No bank, deposits, withdrawals, or interest.** Effects inspect carried money.
- Breaking dice cannot carry traits or be targeted by Tricks. They may supply Echo's source value unchanged. Charms can affect them; ordinary rerolls still include them.
- Traits attach to permanent dice or retained physical faces. Two distinct die traits per die; two distinct face traits per face. No duplicate on the same target. Whole-die traits survive size changes; discarded face traits are lost even if that numerical face is later restored.
- Matching value and damage are separate. **Individual contribution = (face value × die power + individual bonuses) × individual multipliers.** The combination and streak formulas use the sum of those contributions. Group bonuses apply afterward. Example: Bright on a d6 three contributes 3+6=9; paired with an ordinary three, base damage is (9+3)×2=24. A d4 can therefore contribute damage through traits while retaining power ×0.
- Improvisation with n copies and k Tricks targeting a die multiplies its contribution by **(1+n)^k** that turn. Other individual bonuses are added before that multiplier. Repeating a Trick compounds; there is no arbitrary activation cap. Echo's source is not a target.
- Every row gives one copy's effect unless a stack rule is stated. Ordinary numerical benefits add across Charm copies. Special rule-changing effects state how extra copies help; do not invent meaningless copies of a binary permission.
- A rerolled die means one rolled again after its initial roll that turn, whether by an ordinary reroll or an explicit reaction. Value-editing Tricks are not rerolls. Initial and revival rolls are not rerolls.
- No action fails by chance merely because it is called a Trick. Invalid choices are rejected without cost. Cancelled targeting does not count as use.
- Guard blocks a group's damage, including its attached bonuses, but not its non-damage effects. Equipment order does not silently change arithmetic; attack-group order still matters.
- Explicit automatic reactions are allowed. They do not recursively count as new player actions unless their wording says so. Choices pause for the player. Each repeatable reaction needs a resource cost, exhaustion condition, or explicit event allowance.

## 48 Charms

C/U/R means Common/Uncommon/Rare. Prices are coins to buy the item, not Trick activation costs. Existing numerical Charms retained conditionally for easy stacking are labeled Revised and receive proposed fusion routes below.

### Combinations and unusual matching

| ID | Charm | Tier / price | Effect and stacking | Review |
| --- | --- | --- | --- | --- |
| C01 | Soft Landing | C / 7 | Exactly Three of a kind grants 1 shield when its group resolves. | Retained |
| C02 | Companion Knot | U / 8 | When two pairs or a full house are played together, the final group ignores 1 remaining Guard per copy without consuming those ignored Guards. Replaces the old +8/+12 bonus. | New |
| C03 | Twin Masks | C / 6 | Each pair gains +4 group damage. Copies add; an optional revealed fusion trades two copies for Companion Knot. | Revised |
| C04 | Procession | C / 6 | Each straight gains +10 group damage. Copies add; two copies may fuse into Gap Walker. | Revised |
| C05 | Prismatic Lens | C / 7 | All-different gains +6 group damage after its multiplier. Copies add; two copies may fuse into Kaleidoscope. | Revised |
| C06 | Hollow Chorus | R / 12 | In each attack, up to 1 participating d4 per copy can match as a chosen value 1–12. Its printed value, traits, and damage contribution stay unchanged. Attack-only; never helps Break. Wildcard assignments must be explicitly chosen and are fixed at commitment. | New |

Wildcard matching is proposed for matches and straights, not All-different in this first revision. Matching signatures use assigned values; damage uses printed values. Revival can extend a committed group but cannot reassign its existing wildcards.

### Streaks, learning, and alternative patterns

| ID | Charm | Tier / price | Effect and stacking | Review |
| --- | --- | --- | --- | --- |
| C07 | Practice Book | C / 5 | Each resolved group adds 1 extra progression to its own combination type after scoring. | Retained |
| C08 | Familiar Tune | U / 8 | At encounter start, choose a combination type. The first 1 off-type groups per copy do not interrupt that type's established streak; they score with no streak of their own. A turn with no attack still breaks the protected streak. | New |
| C09 | Exact Refrain | U / 8 | Repeating the preceding group's type and exact matching values grants 1 coin per participating die. | Retained |
| C10 | Open Mind | C / 5 | The first group of each distinct type resolved in an encounter grants 1 bonus Momentum credit next turn in that encounter. Different types and copies add. | Retained |
| C11 | Gap Walker | U / 8 | Straights may skip up to 1 missing numerical value per copy. Still require at least four distinct participating dice; score and progress by actual dice count, not span. Never alters Break requirements. | New |
| C12 | Long Memory | R / 12 | Choose up to 1 permanent die per copy when collecting rewards. At its next encounter's initial roll, it shows the same retained physical face instead of rolling. It remains eligible for ordinary rerolls; clear temporary face edits before carrying the face forward. | New |

### Rerolls and deliberate manipulation

| ID | Charm | Tier / price | Effect and stacking | Review |
| --- | --- | --- | --- | --- |
| C13 | Polished Edges | C / 5 | Each die rerolled this turn gains +3 individual damage for this turn. Further rerolls do not repeat this flat bonus; extra Charm copies do. | Retained |
| C14 | Second Look | C / 5 | On the first normal reroll each turn, up to 1 selected permanent die per copy rolls two candidate physical faces and you choose which becomes its result. Only the chosen result triggers on-roll effects. | New |
| C15 | Borrowed Time | U / 8 | Once per turn, take up to 1 normal reroll per copy from next turn's allowance. Cannot borrow more than next turn's two base rerolls, cannot reborrow debt, and cannot borrow during finishing. Debt is paid before next-turn bonuses and does not cross encounters. | New |
| C16 | Patient Hands | U / 8 | Each combination played before any die has been rerolled this turn grants 1 shield. Initial rolls and non-reroll Tricks do not disqualify it. | Revised |
| C17 | Spare Ribbon | R / 12 | The first 1 would-be paid Trick activations per copy each encounter reset that Trick immediately before payment, making the use free. These automatic resets cannot replenish their own allowance. | Revised |
| C18 | Improvisation | R / 12 | Every Trick targeting a die multiplies its individual damage for this turn by 1 + the number of copies. One copy: ×2, ×4, ×8…; two: ×3, ×9, ×27…. | Retained |

### Breaks and temporary dice

| ID | Charm | Tier / price | Effect and stacking | Review |
| --- | --- | --- | --- | --- |
| C19 | Splinter Purse | C / 5 | Each Break grants 1 coin. | Retained |
| C20 | Borrowed Might | C / 5 | Each breaking die participating in an attack adds +6 group damage. | Retained |
| C21 | Kindling | U / 8 | The first 1 breaking dice created per copy each turn roll twice; choose the result to keep. Only the chosen result counts as rolled. This is a Charm effect, not a Trick targeting a breaking die. | New |
| C22 | Bark Memory | U / 8 | The first Break each encounter grants 1 shield. | Retained |
| C23 | Slow Sap | R / 12 | Each breaking die can survive 1 additional turn-end per copy before it starts shrinking. Track pauses already used by that die; acquiring/removing copies changes its total allowance, never resets its used count. | Revised |
| C24 | Grafted Branch | U / 8 | After a breaking die's attack group resolves, up to 1 other ready permanent die per copy showing its value may be marked to keep that face next turn. Choose targets; the same die cannot receive multiple marks. | New |

A kept-face mark preserves a surviving retained physical face and returns the die ready next turn, not spent. It is not a fresh roll and does not fire on-roll effects. Spending the marked die later that turn clears its mark; sacrifice, removal, or encounter end also clears it unless an effect explicitly says otherwise.

### Momentum choices

| ID | Charm | Tier / price | Effect and stacking | Review |
| --- | --- | --- | --- | --- |
| C25 | Anchor | U / 8 | At turn end, mark up to 1 unused ready permanent die per copy to keep its current physical face next turn instead of rolling it. It still earns ordinary unused income. | New |
| C26 | New Leaf | C / 5 | Claiming Momentum grants 1 coin. | Retained |
| C27 | Shelter Bud | U / 8 | Claiming Momentum grants 1 shield. | Retained |
| C28 | Second Wind | U / 8 | When Momentum interrupts a composite attack, you may swap the order of two pending groups once per copy before resolution. Committed dice and their grouping stay fixed. No already-resolved group is replayed. | New |
| C29 | Deep Roots | U / 8 | When Momentum upgrades a die, you may replace up to 1 newly added face value per copy with a retained numerical value of that die. Physical faces remain distinct; restoration keeps its usual face-selection rules. Cannot edit a committed showing face or copy its traits. | New |
| C30 | Full Bloom | R / 12 | Choosing Momentum's Trick reset also resets up to 1 additional distinct owned Trick per copy. Immediate resets, not stored uses. | Retained |

### Sacrifice, recovery, and persistent protection

| ID | Charm | Tier / price | Effect and stacking | Review |
| --- | --- | --- | --- | --- |
| C31 | Last Gift | C / 5 | Sacrificing a die grants 2 coins. Shrinking through decay and replacing an item are not sacrifices. | Retained |
| C32 | Compost | U / 8 | After sacrificing a permanent die, transfer up to 1 trait from a face being discarded per copy onto a chosen retained face of the same die, respecting two distinct slots. No target means no transfer; a destroyed d4 cannot retain anything. | New |
| C33 | Small Courage | C / 5 | Each participating permanent d4 adds +6 group damage. | Retained |
| C34 | Empty Chair | U / 8 | Each attack group gains +12 group damage per currently exhausted permanent die. Deferred revival is no longer exhausted. | Retained |
| C35 | Welcome Back | U / 8 | A revived die joining the pending attack adds +12 damage to the group it joins. | Retained |
| C36 | Aftercare | R / 12 | The first sacrifice each turn grants 1 Aegis after saving the current hit. Aegis can protect against subsequent hits and persists until consumed. | Retained |

Compost is an explicit exception to normal discarded-face trait loss, not a global reversal of that rule. Trait transfer is optional and never duplicates a trait.

### Money as a combat resource

| ID | Charm | Tier / price | Effect and stacking | Review |
| --- | --- | --- | --- | --- |
| C37 | Patient Patron | C / 5 | Each eligible unused die earns +1 coin. | Retained |
| C38 | Nest Egg | C / 5 | In each shop, reserve up to 1 unpurchased equipment offer per copy so refresh leaves it unchanged. Reservations last only for that shop; they do not replenish bought slots. | New |
| C39 | Working Capital | U / 8 | Each group gains +1 damage per complete 5 carried coins. Read the balance before that group's coin effects resolve; no arbitrary damage cap. | Revised |
| C40 | Rainy Day | U / 8 | Up to 1 time per copy per encounter, when an unprotected hit would require sacrifice, choose to pay 5 coins instead. Declining or lacking coins proceeds to sacrifice. This is not a sacrifice and grants no sacrifice effects. | New |
| C41 | Patient Investment | U / 8 | When attacking, add +2 group damage for each consecutive unused-income turn previously accumulated by each participating die. Snapshot before spending resets the sequences. No cap. | Retained |
| C42 | Harvest Ledger | R / 12 | Claiming an earned Overflow prize also grants 4 coins. | Retained |

### Finishing and Overflow

| ID | Charm | Tier / price | Effect and stacking | Review |
| --- | --- | --- | --- | --- |
| C43 | Kaleidoscope | U / 8 | In each finishing phase, up to 1 All-different attack per copy may use only the remaining ready dice rather than the full usable turn pool. All remaining ready dice must be included; ordinary All-different rules otherwise remain. | New |
| C44 | Curtain Call | U / 8 | Entering finishing grants 1 normal reroll. It can raise the allowance above its starting value. | Retained |
| C45 | Keepsake Spark | C / 5 | Each breaking die in a group committed during finishing adds +6 group damage. | Retained |
| C46 | Final Lesson | U / 8 | Each group resolving while already in finishing adds 2 extra progression afterward. Excludes the killing group; later groups in that composite action qualify. | Retained |
| C47 | Careful Ending | U / 8 | At collection, each income-eligible unused permanent die adds 6 Overflow before checking the prize. It still earns its income. | Retained |
| C48 | Encore | R / 12 | Entering finishing immediately resets up to 1 chosen distinct owned Trick per copy. No spent dice become available again. | Retained |

## 12 whole-die traits

Only permanent dice can receive these traits. Individual damage bonuses do not change matching values. Trait replacement is explicit and yields no money.

| ID | Trait | Tier / price | Effect | Review |
| --- | --- | --- | --- | --- |
| D01 | Eager | C / 4 | When used in an attack or Break, this die contributes 1 extra Momentum credit, once per turn. | Retained |
| D02 | Studious | C / 4 | When its attack group resolves, that combination gains 1 extra progression afterward. | Retained |
| D03 | Frugal | C / 4 | When this die earns unused income, earn +1 coin. | Retained |
| D04 | Tempered | C / 4 | Every Trick targeting this die adds +2 to its individual damage for this turn. Bonuses accumulate. | Revised |
| D05 | Locksmith | U / 7 | When this die is used in Break, gain 1 coin and 1 extra Momentum credit, once per turn. | Retained |
| D06 | Companion | C / 4 | This die gains +2 individual damage when its attack group also contains a breaking die. | Revised |
| D07 | Steadfast | U / 7 | When this die participates in a straight, gain 1 shield on resolution. | Revised |
| D08 | Weathered | U / 7 | This die gains +4 individual damage while it is a d4. | Revised |
| D09 | Resilient | U / 7 | After this die is sacrificed and survives as exhausted, keep its showing physical face if retained. When Momentum revives it into an attack, choose that face or the ordinary revival roll. No guaranteed result after deferred revival. | New |
| D10 | Returning | U / 7 | When revived into a pending attack, this die gains +6 individual damage for that attack. | Revised |
| D11 | Versatile | R / 10 | The first time this die attacks with a new combination type in an encounter, it gains +2 individual damage for each distinct type it previously attacked with that encounter. No cap. Record the new type after resolution. | Revised |
| D12 | Replacement pending | TBD | Conductor moved to face slot F12. A new whole-die trait remains to design. | Open |

## 12 face traits

Apply to a chosen retained physical face, not every face sharing its value. Attack/Break effects inspect the committed physical face; income and sacrifice inspect the showing face. Nudge changes which face is showing; Echo and Exchange edit values without moving traits.

| ID | Trait | Tier / price | Effect | Review |
| --- | --- | --- | --- | --- |
| F01 | Bright | C / 3 | This face adds +6 individual damage without changing its value. | Retained |
| F02 | Sprouting | C / 3 | Using this face in an attack or Break grants 1 extra Momentum credit. No additional frequency cap; committing once is one use, not another trigger at resolution. | Retained |
| F03 | Gilded | C / 3 | When showing on an income-eligible unused die, earn +1 coin. | Retained |
| F04 | Etched | C / 3 | When this face's attack group resolves, add 1 extra progression to that combination afterward. | Retained |
| F05 | Sheltering | U / 5 | Each attack group using this face grants 1 shield on resolution. No encounter cap. | Retained |
| F06 | Notched | C / 3 | Using this face in Break grants 1 coin. | Retained |
| F07 | Resonant | U / 5 | When this face is shown by the source of Echo, the target's current physical face temporarily gains the source face's other trait, if any, until encounter end. Respect two slots and no duplicates; choose replacement or decline. Does not copy Resonant itself. | New |
| F08 | Rooted | U / 5 | Once per turn, when an ordinary reroll would replace this showing face, preview the new result and choose whether to keep this face instead. The reroll is still spent and the die counts as rerolled; only the chosen final face fires on-roll effects. | New |
| F09 | Farewell | U / 5 | Sacrificing its die while this face is showing grants 2 coins. Discarding a nonshowing face grants nothing. | Retained |
| F10 | Twilight | C / 3 | This face adds +12 individual damage when committed during finishing, without changing its value. | Retained |
| F11 | Lucky Seed | R / 8 | The first roll landing on this physical face each turn grants 1 Momentum credit that turn. Moving to it with Nudge or editing its value is not a roll. | Retained |
| F12 | Conductor | R / 8 | Apply only to a face with printed value 1. Each time this face leads a straight as its 1, immediately reset one chosen owned Trick after resolution. No per-turn or per-encounter activation cap. | Retained |

Conductor replaces Reset Sigil. Proposed eligibility detail: temporary value edits do not make another printed face eligible for application; an edited Conductor face must still supply the straight's matching 1 to activate. Confirm this interpretation before implementation.

Resonant is a proposed, explicit exception to Echo's normal value-only copying. Temporary trait copies cannot copy themselves again; their activation allowance follows the original source trait for that turn/encounter, preventing copies from multiplying once-only resets. Rooted and Second Look combine into one result choice: original face or either candidate, with only the final choice firing on-roll effects.

## 4 Tricks

**Settled common pricing:** all four Tricks independently start free each encounter, then cost 2, 4, 6, 8… coins per activation. An immediate reset returns the affected Trick's next price to zero; it grants no stored currency.

**Proposed activation timing:** advance the price once after activation, before applying any reset triggered by that activation, so such a reset makes the next use free.

All Trick targets are permanent dice. Only Echo may read a breaking die as source. Ready dice can be targeted during play or finishing; only the newly revived die may be targeted while extending a committed attack.

| ID | Trick | Tier / purchase price | Effect | Review |
| --- | --- | --- | --- | --- |
| T01 | Nudge | C / starting | Move one eligible die to its next retained numerical value up or down, skipping gaps without wrapping. Choose the destination physical face if several share that value. | Revised |
| T02 | Echo | U / 6 | Copy another ready or spent die's showing value onto the eligible target's showing physical face until encounter end. Source may be breaking; traits stay put except for an explicitly owned effect such as Resonant. | Revised |
| T03 | Exchange | U / 7 | Swap showing values between two ready permanent dice until encounter end. Their physical faces, traits, sizes, and powers stay attached. Reject equal values. Unavailable during revival extension. | Proposal |
| T04 | Balance | U / 7 | Transfer 1 value from one ready permanent die's showing face to another's, until encounter end. Both resulting values must stay within 1–12. Physical faces, traits, and powers stay attached. Unavailable during revival extension. | Proposal |

Balance replaces rejected Recast as a proposal: 2 and 4 become 3 and 3; 3 and 3 can become 2 and 4. Both dice are targets. Unlike Exchange, it can change the available numerical pattern while preserving the total value.

Momentum immediately resets **one chosen owned Trick**, without stockpiling resets. Full Bloom and Encore are approved; Conductor is approved with its revised face-1 straight trigger. Spare Ribbon remains under review; its optional activation variant is not approved.

## Acquisition, replacement, and fusion

### Settled structure

- Three equipment offers, one die-trait offer, one face-trait offer. Upgrades remain a separate service; there is no bank.
- Refresh costs 2, 3, 4… within a visit, replacing all unpurchased slots in their original categories. Purchased slots stay empty. Nest Egg's reservation is a proposed explicit exception.
- Twelve Charm stacks. At capacity, a new type requires replacing an entire chosen stack, including all copies, without compensation. Adding a copy to an existing stack needs no replacement. Never sell equipment.
- Two distinct traits per die and per physical face. Full targets require explicit replacement; no refund. No identical trait twice on the same target.
- Fusion consumes two copies of the same eligible Common and gives its fixed, revealed Uncommon result. **No extra fee.** Not every Charm has a recipe. Results can also appear in ordinary shops.
- Marked test-loadout tooling belongs in optional Field notes, separate from normal random play.

### Proposed acquisition details

- Equipment category weights: Charm 70%, permanent d6 20%, unowned Trick 10%; redirect the Trick weight to Charms when all are owned.
- Charm/trait rarity weights: C/U/R = 60/30/10, uniform within each tier. Duplicate Charm offers remain possible. To make stack-dependent Commons reasonably accessible, propose one of the three equipment slots has a 25% chance to offer a copy of an owned Common; otherwise use its normal roll. This duplicate assistance needs approval.
- Permanent d6 costs 8; upgrade costs 4. Trait purchase immediately opens target/replacement selection. Cancel without spending money or consuming the offer. No bag of unapplied traits.
- After fusion, subtract two input copies before checking capacity. If the input stack remains and the output needs a new slot, explicitly choose a stack to replace or cancel the entire fusion. Nothing is consumed on cancellation. Existing output types simply gain a copy.
- Replacing effects removes future modifiers, not already paid coins/progression/shields/Aegis. Item-event counters cannot be refreshed by removal/reacquisition.
- Keep current opponent-specific prizes provisionally. Companion Knot's changed effect changes Twinbud's prize behavior and must be reviewed, not silently treated as unchanged.

### Proposed first recipes

Only these five recipes are proposed. No Uncommon-to-Rare fusion in this revision.

| Consume | Receive | Choice being offered |
| --- | --- | --- |
| 2 × Twin Masks (C03) | Companion Knot (C02) | Trade reliable pair damage for composite Guard bypass. |
| 2 × Procession (C04) | Gap Walker (C11) | Trade straight damage for easier straight construction. |
| 2 × Prismatic Lens (C05) | Kaleidoscope (C43) | Trade All-different damage for a finishing-only leftover-pool exception. |
| 2 × Practice Book (C07) | Familiar Tune (C08) | Trade faster progression for protecting a chosen streak. |
| 2 × Borrowed Might (C20) | Grafted Branch (C24) | Trade temporary-die damage for setting up next-turn permanent faces. |

## Resolution and interaction proposals

1. Validate the whole action and choices before consuming dice, money, offers, or fusion inputs. Snapshot committed faces, matching assignments, and unused-income sequences.
2. Apply on-use Momentum credit, create Break's new d12, then check Momentum. Bonus credit never grants multiple Momentum rewards per turn. A qualifying attack pauses before its damage; earlier attacks remain resolved.
3. A revived extension does not replay the original dice's triggers. Only the newly joined die activates its own applicable on-use effects. Already-earned Momentum cannot be earned again.
4. Sum individual contributions, calculate combination/streak/progression, add group bonuses, then resolve Guard/damage. Revival changes or Momentum upgrades may affect the pending attack under the existing rules; no changes to already-resolved attacks.
5. Resolve non-damage reactions and progression after each group. Later groups see the resulting state. Named exceptions such as Deep Roots or Second Wind explicitly act during the Momentum interruption.
6. A sacrifice cancels its current hit, then applies its reactions before the next hit. Aftercare therefore grants Aegis for subsequent hits, not retroactively instead of the sacrifice. Shield and Aegis gains are not sacrifices themselves.
7. At collection, snapshot eligible unused dice, apply Careful Ending, check the prize, award income/bounty/prize coins, then decay and travel. No bank interest. Collection only occurs once.
8. Conductor resets after its straight resolves, with no additional frequency cap; it does not ready spent dice. Copied traits share any source allowances rather than creating a new one; Conductor itself has no such allowance. Its compatibility with Resonant's copying and face-1 eligibility remains to review. Player-selected automatic reactions pause for a choice; nothing chooses a costly action silently.
9. Temporary face edits on permanent dice expire after the encounter; temporary copied traits expire too. Trick targets cannot be breaking dice, so the previously proposed temporary-die Echo preservation fix is no longer needed.
10. Anchor-type retained faces are ready next turn and count in the usable pool and Momentum target. Normal end-turn reset still clears spent status; holding a face neither grants income a second time nor fires another roll trigger.

## Example playstyles

| Direction | Synergy | Decision changed |
| --- | --- | --- |
| Imperfect patterns | Hollow Chorus + Weathered + Gap Walker | A weak d4 or a gapped roll can complete an attack without making Break easier. |
| Planned next turn | Anchor + Patient Patron + Patient Investment | Keep a useful face earning money, then choose when to cash in its accumulated attack bonus. |
| Face workshop | Exchange/Echo + Bright/Sheltering + Tempered/Improvisation | Put the right value on the right face, then weigh escalating Trick prices against compounded damage. |
| Risk and recovery | Aftercare + Resilient + Welcome Back | Accept a sacrifice to gain persistent protection and plan a dependable revival extension. |
| Borrowed tempo | Borrowed Time + Second Look + Polished Edges | Improve this turn by accepting fewer rerolls next turn. |
| Fusion pivot | Procession stack → Gap Walker | Give up damage now to create combinations more reliably for the rest of the run. |
| Finishing workshop | Curtain Call + Encore + Careful Ending | Decide between spending remaining dice for damage and retaining their guaranteed Overflow at collection. |
| Temporary support | Slow Sap + Grafted Branch + Companion | Use a decaying die to prepare permanent dice rather than merely maximizing immediate damage. |

## Remaining review gates

- Review reset-granting equipment and activation/reset timing against the settled independent prices and one-Trick Momentum reset.
- Review Revised/New rows, especially rule exceptions, automatic choices, trait-copy allowances, and stack benefits. Their presence here is not approval.
- Confirm five fusion recipes and duplicate-offer assistance; prices and probabilities remain proposals.
- Review normal-game presentation: visible individual contribution versus face value, current Trick prices, Aegis, trait inspection, held faces, wildcard assignments, and clear reaction prompts.
- Consolidate the next specification and confirm shared understanding before building. V4 is unchanged; the new catalogue is not validated balance evidence.
