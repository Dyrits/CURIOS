# Curios — core gameplay specification

Status: current as of 2026-09-18. This records **settled design decisions**, not an implementation plan and not a production commitment.

Three levels of certainty are marked throughout and must not be collapsed:

- **Settled** — decided by the user and not superseded. Safe to build on.
- **V4 tuning** — provisional numbers the user delegated for prototype iteration. Adjustable without a new decision.
- **Open** — listed under [Open questions](#open-questions). Do not resolve these by inference.

The runnable artifact is [curios.v4.prototype.html](../../prototypes/curios/curios.v4.prototype.html), a throwaway six-encounter experiment. Some settled rules below post-date it and are **not implemented in V4**; those are flagged. No next prototype is authorized.

Sources: [V4 interview](../../.refinement/core-gameplay/v4/first-playable-interview.md), [V4 findings](../../.refinement/core-gameplay/v4/FINDINGS.md), [next-iteration interview](../../.refinement/core-gameplay/next/next-iteration-interview.md), and [CONTEXT.md](../../CONTEXT.md) for vocabulary. The effect catalogue is a separate draft under review: [next-catalogue-draft.md](../../.refinement/core-gameplay/next/next-catalogue-draft.md). Nothing in that draft is settled by this document.

## The game

Curios is a joyful dice adventure across distinct biomes, built around forming combinations with acquired effects and special dice. The traveler's identity and quest remain open.

Presentation is browser-based and desktop-first with phone portrait accounted for: illustrated biomes, real-world polyhedral dice shapes, a prominent rolled value, and an explicit ×0–×4 power label.

## Turn structure

A turn is one initial roll plus up to two optional rerolls, then the player's chosen use of the result.

Selected dice form ordered scoring groups resolved immediately, or are left unused to earn money. Each die belongs to at most one group. Committed faces and allocations are fixed for resolution.

The opponent's intents are revealed before the player rolls and resolve after the player's turn if the opponent survives. Opponents never change a revealed intent in reaction to the player's roll. Defeating the opponent cancels its pending action.

## Dice

**Permanent dice** (Curios) persist across encounters with their own face set, upgrades, and traits. **Breaking dice** are temporary rewards from a Break.

| Size | d4 | d6 | d8 | d10 | d12 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Power | ×0 | ×1 | ×2 | ×3 | ×4 |

Upgrades move one step along d4 → d6 → d8 → d10 → d12 and apply to individual dice, so pools are mixed. A downgrade drops one step and the player chooses which printed faces to retain. Whole-die traits survive size changes; discarded face traits are lost permanently, even if that numerical face is later restored.

Power ×0 removes a d4's own powered contribution without preventing it from joining combinations or triggering group bonuses.

A face set's values need not run consecutively from one.

## Damage

**Individual contribution = (face value × die power + individual bonuses) × individual multipliers.** Matching value is separate from damage contribution throughout: bonuses change what a die contributes, never what it matches.

Combination formulas use the sum of those contributions ("powered sum"). Group bonuses apply afterward.

| Combination | Damage |
| --- | --- |
| Matching group, size 2–5 | powered sum × size + progression + streak bonus |
| Straight, ≥4 consecutive values | powered sum × size + progression + streak bonus |
| All-different | powered sum × 2^k + progression |

- Each straight length is a distinct combination type with its own streak and progression track.
- **Progression** increases with cumulative use, consecutive or not: matching groups and straights add their size, All-different adds 1. It persists across encounters and resets for a new run.
- **Streak bonus** = powered sum × the number of preceding consecutive groups of that type. The first group in a streak gets zero. Recompute per group rather than accumulating. Repeating the immediately preceding group's exact printed faces doubles that streak bonus only — not base damage, not progression, and it does not compound. All-different has no exact-face doubling; its `k` is the count of preceding consecutive All-different resolutions, so the multiplier runs ×1, ×2, ×4, ×8…
- A different combination type breaks the active streak. A turn with no scoring group breaks it. Unused dice alone do not. Streaks reset between encounters; progression does not.
- **All-different** requires every die in the full usable pool at offensive commitment to show a different value, including dice already spent that turn. Leftover dice alone do not qualify. A one-die pool qualifies. A die revived afterward does not invalidate the committed combination.

**Special patterns** — currently the full house — have no independent base score. An acquired bonus rewards them on top of their constituent groups, and the constituent groups must be played together in one attack action. Composite bonus damage attaches to the **last** group resolved.

## Momentum

*Renamed from Growth. Settled for the next iteration; V4 still says Growth and still offers a charge.*

Once per turn, using the turn's dice in attacks or Breaks — plus any applicable bonus credit — earns one Momentum choice. Newly earned breaking dice join the usable pool and its Momentum target. A qualifying attack pauses before damage for the choice.

1. **Upgrade** one permanent die by one size step.
2. **Revive** an exhausted permanent die, with no additional downgrade.
3. **Reset** one chosen owned Trick's activation price to free. *(Next iteration; replaces V4's stored charge.)*

Revival behaves differently by trigger:

- **After an attack:** the die rolls once immediately and may join the pending attack, including during the finishing phase. Nudge and Echo may modify it before the player decides; already committed dice stay fixed.
- **After a Break:** the die is restored but unavailable until next turn — no roll, no play, no income.

## Break

Matching an opponent action's full printed faces, regardless of die power, cancels that action.

A Break deals no damage. It spends the matching subset for the turn: those dice cannot attack, reroll, Break again, or earn unused income, though they remain eligible for sacrifice. Unrelated dice keep their faces and both ordinary rerolls are preserved. Spent dice contribute normal Momentum credit.

It awards a **breaking die**: a temporary d12 that rolls immediately without costing a reroll, earns income on arrival if left unused, and decays one step per completed combat turn (including the victory turn) through d10, d8, d6, d4, then dismissal. It keeps its size between encounters.

A breaking die may be sacrificed outright, including after being spent. It cannot carry traits or be targeted by Tricks, but may supply Echo's source value unchanged, and Charms affect it normally. *(The trait/Trick restriction is a next-iteration decision; V4 allows broader Trick targeting.)*

## Defence and survival

- **Guard** is an opponent action that cancels one incoming group's damage, including any composite bonus attached to it, while still allowing that group's non-damage perks. Resolution order therefore decides what gets cancelled. A Guard can itself be cancelled by a Break.
- **Shields** absorb one incoming attack each, stack, and expire at turn's end unless stated otherwise.
- **Aegis** is persistent protection surviving turn and encounter endings until it absorbs a hit. Ordinary expiring shields are consumed first, then Aegis, then a sacrifice is requested. *(Next iteration.)*
- **Sacrifice** happens immediately before an otherwise lethal attack group lands and cancels that group's damage. A permanent die exhausts and downgrades, or is removed outright at d4. A breaking die is destroyed. Exhausted dice cannot be sacrificed.
- **Defeat** is a hit that is neither cancelled nor absorbed with no eligible die left to sacrifice. Having no usable dice is not itself defeat.

Victory restores exhausted permanent dice with their current size and properties.

## Tricks

Four slots. **Nudge** (±1 within face bounds, no wrapping) and **Echo** are the two current Tricks.

**Echo** temporarily replaces the value shown on the target's current physical face with a copied value for the rest of the encounter, without copying traits. Other physical faces are unchanged, so a die may show repeated values. The source may be any permanent or breaking die with a visible value, including a spent one; Echo never reactivates a spent die. The target must be a ready permanent die, or a newly revived permanent die awaiting attack extension. Committed attack dice stay fixed.

Both may be used during the finishing phase. Neither rerolls a die nor makes a spent die available again.

**Activation pricing** *(next iteration; V4 uses per-encounter uses plus universal charges):* every Trick costs free, then 2, 4, 6, 8… coins. Each Trick has its own independent counter — using or resetting one does not affect the others. Counters restart each encounter, and a Momentum reset returns one chosen Trick's sequence to free. There is no stored charge and no alternative payment.

Invalid choices are rejected without cost; cancelled targeting does not count as a use. No Trick fails by chance.

## Charms and traits

**Charms** are collectible passive-effect items. The player holds up to **12 Charm stacks**; copies of the same Charm share a stack rather than consuming another slot, and each additional copy adds its full baseline effect again (additive, not multiplicative).

There is no selling. At capacity, acquiring a new type requires explicitly replacing a stack, which removes that entire stack — every copy — without compensation.

**Charm fusion** *(next iteration):* in a shop, two identical Common copies may be consumed for a fixed, revealed Uncommon result. Only selected Charm types have recipes. There is no additional fee — the consumed copies are the cost — and fusion results may also appear as ordinary shop offers. Fusion is distinct from keeping copies stacked.

**Traits** *(next iteration; deferred from V4):* a **die trait** attaches to a whole die, a **face trait** to one physical face. Two distinct traits per die and two per face, with no duplicate on the same target; the same trait may appear on different dice or faces. When slots are full the player explicitly chooses which to replace. Purchased traits apply only to permanent dice. Traits use explicit activation conditions — attack, Break, income, roll — rather than firing whenever their die is used; on-roll effects must account for rerolling.

**Rarity:** Common, Uncommon, and Rare. Common effects enable builds, Uncommon connect mechanics, Rare can change a rule. All content is available from the start of a run, with no persistent unlock requirements.

**Catalogue target:** 48 Charms, 12 die traits, 12 face traits, 4 Tricks, organised around overlapping synergy themes — combinations/streaks, face manipulation, Break and temporary dice, Momentum, sacrifice and revival, economy, finishing and Overflow — with cross-theme effects rather than isolated numerical bonuses. Balatro and Slay the Spire are the stated inspirations for layered interaction and constrained choice; none of their rarities, shop layouts, or reward systems are adopted wholesale. **The individual effects are a draft under review and are not settled here.**

Explicitly described automatic reactions are allowed. They do not recursively count as new player actions unless their wording says so, choices pause for the player, and each repeatable reaction needs a resource cost, exhaustion condition, or explicit event allowance.

## Economy

- **Unused-die income:** each eligible die left unused pays 1, then 2, then 3… on consecutive eligible unused turns. Spending it resets its sequence; counters reset between encounters. Spent Break inputs earn nothing; a newly arrived breaking die does earn.
- **Victory bounty:** a guaranteed coin reward for defeating an opponent, shown before the player chooses the encounter, awarded independently of Overflow and unused-die income.
- **Overflow:** excess damage from the killing attack and any finishing attacks. Each opponent has exactly one individually tuned threshold and one specific previewed prize, both visible before combat. Overflow resets between encounters and does not accumulate across the run. Meeting the boss's threshold grants a victory distinction rather than an item.
- **The printed face one grants no money.** Money comes from bounties and unused dice.
- **No bank.** Deposits, withdrawals, and interest are removed for the next iteration; money-related effects inspect carried coins instead. *(V4 still implements the bank.)*

**Finishing phase:** after the opponent is defeated, remaining ready dice can be rerolled with the turn's remaining allowance (Reroll selected or Reroll all) and used for further attacks to earn Overflow before rewards are collected. It does not reset the allowance or return spent dice. Fresh ordinary rolls, Breaks, and enemy intents are unavailable. Momentum revival may still roll a die into the pending attack.

**Shop**, between encounters:

- V4: three randomised offers drawn from permanent d6s, Charms, and unowned Echo. Purchased slots stay empty for that visit; refreshing the remaining slots costs 2, 3, 4… within the visit and resets at the next shop. Die upgrades and the bank are separate services.
- Next iteration: five offers — the three equipment slots plus one dedicated die-trait offer and one dedicated face-trait offer. A refresh replaces all five unpurchased slots, preserving each slot's category. Upgrades stay separate; the bank is gone.

Owned Charm types remain eligible as offers because copies stack. Echo is excluded once owned.

## Adventure structure

One illustrated biome. Five regular encounters then a boss, presented as a path marked with die faces one through six; face six is the boss. The die represents progression, not random stage selection.

Each regular stage reveals two opponent choices with their bounties and Overflow prizes; picking one closes the other. A shop follows every regular encounter, including before the boss, and combat rewards are claimed before shopping.

**Opponents** follow an opponent-specific **signature pattern** of fixed combination steps and occasional explicit random steps. Printed face values vary between occurrences — a scripted pair is still a pair whether it shows 2–2 or 5–5. Legal actions are generated directly from the current dice count with disjoint allocation; there is no failed-attempt or fallback system, and failure/fallback rules are deferred.

**Escalation** gives an opponent a standard d6 before that turn's actions are generated and revealed. Cadence is opponent-specific and shown before combat. Each gain restarts the signature.

**Intents** are currently Attack or Guard, with displayed dice combinations showing what the player can Break. Opponent conditions include **stunned** (next scheduled action skipped, not postponed) and **vulnerable** (damage taken doubled for the duration).

**Roster:**

| Opponent | Combat identity | Overflow prize |
| --- | --- | --- |
| Mossback | Balanced Attack/Guard pattern | Soft Landing |
| Brambleguard | More defensive, slower escalation | Permanent d6 |
| Twinbud | Multiple smaller attacks | Companion Knot |
| Prismoth | Straights and occasional random steps | Prismatic Lens |
| Meadow Keeper (boss) | Combines these across a longer signature | Victory distinction |

Later variants are harder while keeping recognisable behaviour.

## V4 tuning

Delegated to prototype iteration. Adjusting any of it needs evidence, not a new decision. The user reports current balance feels good and asked that it stay unchanged pending specific contrary evidence — including the observation that consistent Breaks are difficult, so a generous Break payoff is not by itself proof of imbalance.

| Opponent | Base HP | Extra die every | Base bounty | Base Overflow | Prize |
| --- | ---: | ---: | ---: | ---: | --- |
| Mossback | 150 | 2 turns | 7 | 32 | Soft Landing |
| Brambleguard | 175 | 3 turns | 9 | 38 | Permanent d6 |
| Twinbud | 130 | 2 turns | 8 | 28 | Companion Knot |
| Prismoth | 140 | 3 turns | 9 | 36 | Prismatic Lens |
| Meadow Keeper | 440 | 5 turns | 25 at stage 6 | 100 | Victory distinction |

Regular variants add 36 HP, one bounty coin, and nine required Overflow per later stage. Starting enemy dice are 4 + floor((stage−1)/2), six for the boss.

Start with four d6s, Nudge, Soft Landing, and 8 coins. Permanent d6: 8 coins. Upgrade: 4. Echo: 6. Charms: 5–8.

The six V4 Charms — Soft Landing, Companion Knot, Twin Masks, Procession, Prismatic Lens, Patient Patron — are the approved baseline. Their next-iteration successors are under review in the catalogue draft.

## Open questions

Do not resolve these by inference.

**Catalogue and effects.** D12 has no whole-die trait after Conductor moved to F12. Recast was rejected and its replacement (Balance) is an unapproved proposal. Spare Ribbon is not yet understood or approved. Every Revised and New catalogue entry still needs review, along with the fusion recipes and duplicate-offer assistance.

**Interactions.** Whether Conductor accepts a temporarily edited 1 or only a printed one, and how copied traits interact. Momentum reset timing within an activation. How multiple Charm copies stack for rule-changing rather than numerical effects.

**Known model conflicts.** Breaking-die decay recreates faces and so erases Echo early, contradicting its encounter-long description — resolve before introducing temporary-die face traits. Trait persistence through decay and downgrade is unspecified. Momentum credit sources beyond attacks and Breaks are unspecified.

**Deferred by decision.** Enemy failure and fallback, including tie-breaks and whether fallback preserves an action's category. The proposed ban on automatic action chains, which the user did not understand and did not approve. Additional combination types and groups larger than five dice. Rounding when halving odd damage totals. Between-run persistence, further biomes, and 666 devil pacts.

**Presentation.** Rendering approach, drag behaviour, portrait layout, and real touch validation are all unverified — V4's browser session failed before they could be checked.

## Superseded

These were in earlier versions of this specification and no longer apply. The historical text is preserved under [`.refinement/core-gameplay/v1/`](../../.refinement/core-gameplay/v1) and [`v2/`](../../.refinement/core-gameplay/v2).

- **The Velvet House** occult gambling-house setting, replaced by the biome adventure.
- **Predictions** — declaring the pool's combination layout before rolling to double or halve turn damage.
- **Locking** — opponents locking dice on a face, and defeat by having every die locked. Replaced by exhaustion, sacrifice, and downgrade.
- **Scoring singles.** A single is now a die left unused to earn money; it deals no damage and does not reduce incoming attacks.
- **Money from the face one**, and straights paying per participating die.
- **Starting with four d4s** and the d14–d20 upgrade range. The start is four d6s; upgrades stop at d12.
- **Twenty Charm stacks**, now twelve.
- **The bank** and its interest, removed for the next iteration.
- **All-matching pool growth** awarding a new d4, replaced by Momentum.
- **Defensive combinations, perfect break, blocking, perfect block, and Mirror block** from V2, replaced by direct-action combat with Guard, shields, and dice-based survival.
- **Run-wide Overflow levels, carryover, and three-option reward choices**, replaced by one previewed opponent-specific threshold and prize.
