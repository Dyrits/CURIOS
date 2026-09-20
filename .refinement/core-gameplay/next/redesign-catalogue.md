# Redesign — catalogue cut to engines

Status: **not superseded, but every entry needs restating.** Drafted 2026-09-19 alongside [redesign-scoring.md](redesign-scoring.md) and [redesign-play.md](redesign-play.md). The reviewed catalogue under the current scoring stays at [next-catalogue-draft.md](next-catalogue-draft.md) and is **not** edited by this proposal, so nothing already approved is lost if this is rejected.

The filter below and its 27 keeps and 23 cuts survive the rounds 12 to 17 review. The individual effect wordings do not. Rewriting them against [redesign-settled.md](redesign-settled.md) is outstanding work, and these triggers no longer exist at all:

- **Sacrifice and exhaustion.** Nothing exhausts; a Threat downgrades, and a d4 is removed. Anything keyed to sacrificing, exhausting, or restoring on victory has no event to fire on.
- **Revival into a pending attack.** Momentum resolves at turn end, so the mid-attack window three traits and a Charm depended on is gone. Revival now returns a removed die as a d4.
- **Per-group streaks.** Streak and progression advance once per turn and run in parallel, so effects counting groups within a turn, or keyed to a type change breaking a streak, need new wording.
- **The immediate per-Break die.** Breaking dice come from a run-long counter at four Breaks and arrive the following turn. Effects keyed to a die arriving on the Break turn have no trigger; the counter itself is a strong new hook.
- **Damage as a noun.** Every "individual damage" and "group damage" phrasing becomes Value, Force, or ×Multiplier against score.

The Rare owed since round 14, "four of a kind is also evaluated as two similar pairs," is now written as Double Take, below. It is an explicit exception to Maximal grouping and one-group-per-die, scoped to this one Charm alone.

## The filter

Balatro's numeric growth does not come from Jokers. It comes from card enhancements and hand levelling; the Jokers are engines. Curios has the same two slots already available: **die upgrades and progression are the numeric curve, traits are the enhancements.** That frees Charms to be engines and nothing else.

One test decides every entry: **"because I own this, I now play something I would not otherwise play."** If the sentence cannot be finished, the Charm is a number and it is cut.

**The count is an output, not a target.** 48 was chosen before the effects existed, and hitting it required filler — which is exactly the criticism made in round 5 and never actually fixed. The rounds 12–17 filter left 27 Charms; this session's rewrite cut four more as either dead-triggered or slot-free duplicates of existing traits (Compost, Practice Book, Patient Patron, Careful Ending) and added Double Take, leaving **24 Charms**. Traits stay at 12 and 12 because numeric traits are correct in the enhancement layer.

All damage wording below uses the [Value × Force](redesign-scoring.md) model. IDs are renumbered sequentially; the **Was** column traces each back to the reviewed draft.

## 24 Charms

### Combinations and matching

| ID | Charm | Was | Tier / price | Effect |
| --- | --- | --- | --- | --- |
| C01 | Soft Landing | C01 | C / 7 | Exactly three of a kind grants 1 shield when its group resolves. |
| C02 | Hollow Chorus | C06 | R / 12 | In each attack, up to 1 participating d4 per copy matches as a chosen value 1–12. Its Value, traits and Force contribution are unchanged. Attack only; never helps Break. Assignments are chosen explicitly and fixed at commitment. |
| C03 | Gap Walker | C11 | U / 8 | Straights may skip up to 1 missing value per copy. Still require at least four participating dice; Force counts actual dice, not span. Never alters Break requirements. |
| C04 | Kaleidoscope | C43 | U / 8 | In each finishing phase, up to 1 All-different attack per copy may use only the remaining ready dice rather than the full turn pool. All remaining ready dice must be included. |
| C05 | Double Take | — *(round 14 proposal, previously unwritten)* | R / 12 | A four of a kind is also scored as two additional pair-type groups of that same value, each with its own Value and Force. The four dice remain one four-of-a-kind group for every other purpose; nothing is removed from it. Explicit exception to Maximal grouping and one-group-per-die, scoped to this Charm. |

### Streaks and progression

| ID | Charm | Was | Tier / price | Effect |
| --- | --- | --- | --- | --- |
| C06 | Familiar Tune | C08 | U / 8 | At encounter start, choose a combination type. The first 1 off-type groups per copy do not interrupt that type's streak; they score with no streak of their own. A turn with no attack still breaks it. |
| C07 | Open Mind | C10 | C / 5 | The first group of each distinct type resolved in an encounter grants 1 bonus Momentum credit next turn. Types and copies add. |
| C08 | Long Memory | C12 | R / 12 | Choose up to 1 permanent die per copy when collecting rewards. At its next encounter's initial roll it shows that retained physical face instead of rolling. It stays eligible for ordinary rerolls; clear temporary value edits first. |

### Rerolls and manipulation

| ID | Charm | Was | Tier / price | Effect |
| --- | --- | --- | --- | --- |
| C09 | Polished Edges | C13 | C / 5 | **+1 Force per copy for each die in the group that was rerolled this turn.** Further rerolls of the same die do not stack. |
| C10 | Second Look | C14 | C / 5 | On the first normal reroll each turn, up to 1 selected permanent die per copy rolls two candidate faces and you choose the result. Only the chosen result fires on-roll effects. |
| C11 | Borrowed Time | C15 | U / 8 | Once per turn, take up to 1 normal reroll per copy from next turn's allowance. Cannot exceed next turn's two base rerolls, cannot reborrow debt, cannot borrow during finishing. Debt does not cross encounters. |
| C12 | Patient Hands | C16 | U / 8 | Each combination played before any die has been rerolled this turn grants 1 shield. Initial rolls and non-reroll Tricks do not disqualify it. |
| C13 | Steady Hand | — *(replaces Spare Ribbon, C17)* | R / 12 | Your first Trick activation each turn is free and does not advance that Trick's price. *(Under a flat allowance: it does not consume an activation.)* |
| C14 | Improvisation | C18 | R / 12 | **Each Trick targeting a die this turn applies a ×(1 + copies) Multiplier to the group that die joins.** One copy: ×2, ×4, ×8 across repeated Trick uses; two copies: ×3, ×9, ×27. No activation cap. |

### Break and temporary dice

| ID | Charm | Was | Tier / price | Effect |
| --- | --- | --- | --- | --- |
| C15 | Mirror Step | — *(replaces Companion Knot, C02)* | U / 8 | When you Break, up to 1 breaking die per copy per turn **arrives showing the value you matched** instead of rolling. It is not a reroll and fires no on-roll effects. |
| C16 | Slow Sap | C23 | R / 12 | Each breaking die survives 1 additional turn-end per copy before it shrinks. Track pauses already used; gaining or losing copies changes the allowance, never the used count. |
| C17 | Grafted Branch | C24 | U / 8 | After a breaking die's attack group resolves, up to 1 other ready permanent die per copy showing its value may be marked to keep that face next turn. The same die cannot receive multiple marks. |

### Faces and holding

| ID | Charm | Was | Tier / price | Effect |
| --- | --- | --- | --- | --- |
| C18 | Anchor | C25 | U / 8 | At turn end, mark up to 1 unused ready permanent die per copy to keep its current face next turn instead of rolling. It still earns ordinary unused income. |
| C19 | Deep Roots | C29 | U / 8 | When Momentum upgrades a die, replace up to 1 newly added face value per copy with a retained numerical value of that die. Faces stay distinct; cannot edit a committed showing face or copy traits. |

### Threat and recovery

| ID | Charm | Was | Tier / price | Effect |
| --- | --- | --- | --- | --- |
| C20 | Empty Chair | C34 | U / 8 | **+2 Force per copy for each permanent die currently removed and awaiting Revival.** |
| C21 | Aftercare | C36 | R / 12 | The first Threat you choose not to Break each turn grants 1 Aegis. It protects subsequent hits and persists until consumed. |
| C22 | Rainy Day | C40 | U / 8 | Up to 1 time per copy per encounter, when an unblocked Threat would downgrade a permanent die, pay 5 coins instead. This does not count as a Threat resolving for other effects. |

### Economy

| ID | Charm | Was | Tier / price | Effect |
| --- | --- | --- | --- | --- |
| C23 | Nest Egg | C38 | C / 5 | In each shop, reserve up to 1 unpurchased offer per copy so a refresh leaves it unchanged. Reservations last for that shop only. |
| C24 | Working Capital | C39 | U / 8 | **+1 Force per copy for each complete 10 coins carried.** Read the balance before that group's coin effects resolve. No cap. |

## The 27 cuts

| Cut | Reason |
| --- | --- |
| C02 Companion Knot | Composite actions are cut. Replaced by Mirror Step. |
| C03 Twin Masks, C04 Procession, C05 Prismatic Lens | Flat damage per combination type. The numeric curve belongs to upgrades and progression. |
| C09 Exact Refrain | Its trigger, exact-face repetition, is cut with the streak-doubling rule. |
| C17 Spare Ribbon | A convoluted restatement of "one free activation". Replaced by Steady Hand. |
| C19 Splinter Purse, C26 New Leaf, C27 Shelter Bud, C31 Last Gift, C42 Harvest Ledger | Flat coin or shield on a trigger. |
| C20 Borrowed Might, C45 Keepsake Spark, C33 Small Courage, C35 Welcome Back | Flat damage per die category. Under Value × Force, d4s and breaking dice already contribute Value natively. |
| C21 Kindling | Overlaps Second Look for less. |
| C22 Bark Memory, C44 Curtain Call, C46 Final Lesson | One flat unit on a once-per-encounter trigger. |
| C28 Second Wind | Its trigger is composite reordering, which is cut. |
| C30 Full Bloom, C48 Encore | Extra Trick resets are redundant once the player owns two Tricks. |
| C41 Patient Investment | Per-die idle-turn tracking is the heaviest bookkeeping in the catalogue for a linear payoff. |
| C20 Compost | Downgrade no longer discards faces ([ADR-0001](../../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md)); nothing is left to salvage, and removal destroys everything at once with no salvage granularity. |
| C05 Practice Book | Duplicates D02 Studious and F04 Etched exactly, made global and slot-free; strictly worse design than the trait, since it deletes the allocation decision the trait creates while doing the identical job. |
| C24 Patient Patron | Duplicates D03 Frugal and F03 Gilded exactly, same slot-free redundancy as Practice Book. |
| C27 Careful Ending | Flat Overflow on a trigger with no decision attached; the encounter frame already rewards staying past the clearing line under fire. |

## 12 die traits

Permanent dice only. Value additions never change matching values. Replacement is explicit and refunds nothing.

| ID | Trait | Tier / price | Effect |
| --- | --- | --- | --- |
| D01 | Eager | C / 4 | Used in an attack or Break, this die contributes 1 extra Momentum credit, once per turn. |
| D02 | Studious | C / 4 | Its attack group adds 1 extra progression afterward. |
| D03 | Frugal | C / 4 | When this die earns unused income, earn +1 coin. |
| D04 | Tempered | C / 4 | **Each Trick targeting this die adds +2 Value** to its group this turn. Accumulates. |
| D05 | Locksmith | U / 7 | Used in Break, gain 1 coin and 1 extra Momentum credit, once per turn. |
| D06 | Companion | C / 4 | **+2 Value** when its group also contains a breaking die. |
| D07 | Steadfast | U / 7 | When this die participates in a straight, gain 1 shield on resolution. |
| D08 | Weathered | U / 7 | **+4 Value while this die is a d4.** |
| D09 | Resilient | U / 7 | After being sacrificed and surviving as exhausted, keep the showing face if retained. On revival into an attack, choose that face or the ordinary roll. |
| D10 | Returning | U / 7 | **+1 Force** when this die is revived into a pending attack. |
| D11 | Versatile | R / 10 | The first time this die attacks with a new combination type in an encounter, **+1 Force for each distinct type it already attacked with** that encounter. Record the new type after resolution. |
| D12 | Metronome | R / 10 | **Groups using this die score their streak as one longer.** The recorded streak is unchanged. *(Approved round 11.)* |

## 12 face traits

Applies to one chosen retained physical face, not every face sharing its value. Attack and Break effects inspect the committed face; income and sacrifice inspect the showing face.

| ID | Trait | Tier / price | Effect |
| --- | --- | --- | --- |
| F01 | Bright | C / 3 | **+6 Value** without changing the face's value. |
| F02 | Sprouting | C / 3 | Using this face in an attack or Break grants 1 extra Momentum credit. |
| F03 | Gilded | C / 3 | Showing on an income-eligible unused die, earn +1 coin. |
| F04 | Etched | C / 3 | Its attack group adds 1 extra progression afterward. |
| F05 | Sheltering | U / 5 | Each attack group using this face grants 1 shield on resolution. |
| F06 | Notched | C / 3 | Using this face in Break grants 1 coin. |
| F07 | Resonant | U / 5 | When this face is Echo's source, the target's face temporarily gains the source face's other trait until encounter end. Respects two slots and no duplicates; never copies Resonant itself. |
| F08 | Rooted | U / 5 | Once per turn, when an ordinary reroll would replace this showing face, preview the result and choose to keep this face. The reroll is still spent; only the final face fires on-roll effects. |
| F09 | Farewell | U / 5 | Sacrificing its die while this face shows grants 2 coins. |
| F10 | Twilight | C / 3 | **+12 Value when committed during finishing**, without changing its value. |
| F11 | Lucky Seed | R / 8 | The first roll landing on this physical face each turn grants 1 Momentum credit. Nudging onto it or editing its value is not a roll. |
| F12 | Conductor | R / 8 | Printed value 1 only. Each time this face leads a straight as its 1, reset one chosen owned Trick after resolution. No activation cap. |

## 4 Tricks, 2 slots

All four designs stay; the player carries **two**. See [redesign-play.md](redesign-play.md) for the slot and pricing proposals. Targets are permanent dice; only Echo may read a breaking die as source.

| ID | Trick | Tier / price | Effect |
| --- | --- | --- | --- |
| T01 | Nudge | C / starting | Move one eligible die to its next retained numerical value up or down, skipping gaps, without wrapping. Choose the destination face if several share the value. |
| T02 | Echo | U / 6 | Copy another ready or spent die's showing value onto the target's showing face until encounter end. Source may be a breaking die; traits stay put except through Resonant. |
| T03 | Exchange | U / 7 | Swap showing values between two ready permanent dice until encounter end. Faces, traits, sizes and powers stay attached. Reject equal values. |
| T04 | Whistle | U / 7 | Move one revealed opponent action's printed faces one value up or down — every die in that action, same direction, no wrapping. *(Approved round 11.)* |

Whistle is the first player effect that edits a revealed intent. It does not contradict "opponents never change a revealed intent in reaction to the player's roll", which constrains the opponent, but it is a new category of interaction.

## Fusion recipes, revised

The five recipes approved in round 11 consumed three Commons that this cut removes. These five use only surviving Commons and keep the same shape: two identical Commons, no fee, a fixed revealed Uncommon, results also appear as ordinary offers.

| Consume | Receive | Choice being offered |
| --- | --- | --- |
| 2 × Soft Landing | Patient Hands | Trade shields from triples for shields from committing before rerolling. |
| 2 × Second Look | Borrowed Time | Trade a better first reroll for more rerolls on credit. |
| 2 × Nest Egg | Rainy Day | Trade shop security for buying your way out of an unblocked Threat. |

Polished Edges, Open Mind, Familiar Tune, and Working Capital have no recipe, consistent with "not every Charm has one". Familiar Tune and Working Capital lost theirs when Practice Book and Patient Patron were cut as slot-free duplicates of existing traits.

## What still needs deciding

1. The Trick pricing reversal in [redesign-play.md](redesign-play.md) decides Steady Hand's and Conductor's final wording.
2. Whether Twinbud's Overflow prize becomes Mirror Step, now that Companion Knot is gone.
3. Whether Improvisation survives at all once Tricks are limited to two slots, since its ceiling depended on activating many Tricks per turn.
4. Rarity weights, prices and shop probabilities are unchanged proposals; none has been tuned against the new scoring.
5. **D09 Resilient and F09 Farewell still key off sacrifice and exhaustion**, the same dead trigger class the Charms were just rewritten out of. Out of scope this session (traits weren't on the priority list); needs the same kind of rewrite Compost/Aftercare/Rainy Day got.
