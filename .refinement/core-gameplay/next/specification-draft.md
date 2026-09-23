# Curios — core gameplay specification (draft)

Scoring update, 2026-09-23: the user explicitly restored V4 individual face × power scoring with per-turn streaks and exponential All-different.
The Value × Force sections below are historical; read [the current V5 decision](../v5/FINDINGS.md#confirmed-revision-restore-v4-scoring-with-per-turn-streaks) for the replacement formulas and provisional catalogue conversions.

Status: **draft, not published, and partly stale after the 2026-09-20 catalogue and face decisions.** Written 2026-09-20 to replace [`backlog/core-gameplay/specification.md`](../../../backlog/core-gameplay/specification.md), which still describes the pre-redesign model. Publishing to `backlog/` is an explicit action under this repository's tracker rules and has not been requested.

This records **settled design decisions**, not an implementation plan and not a production commitment. Two levels of certainty are marked throughout and must not be collapsed:

- **Settled** — decided by the user and not superseded. Safe to build on.
- **Open** — listed under [Open questions](#open-questions). Do not resolve these by inference.

The previous specification carried a third level, **V4 tuning**. It is gone: every number in it was tuned against opponent HP and the eight-stage damage stack, and neither exists any more. There are currently no provisional numbers, and inventing them is a design task, not a delegation.

**The V5 prototype explores the newer decisions with experimental numbers.** [curios.v5.prototype.html](../../../prototypes/curios/curios.v5.prototype.html) is a throwaway experiment authorized on 2026-09-23; its assumptions are listed in [V5 findings](../v5/FINDINGS.md) and do not settle the open design questions. [V4](../../../prototypes/curios/curios.v4.prototype.html) remains evidence of the old encounter model. For current rules, read [redesign-settled.md](redesign-settled.md), [redesign-catalogue.md](redesign-catalogue.md), and [ADR-0001](../../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md) before this older draft.

Sources: [next-iteration interview](next-iteration-interview.md) for the decision ledger, [redesign-settled.md](redesign-settled.md) for the redesign in one piece, [redesign-scoring.md](redesign-scoring.md) for the scoring model's derivation, and [`CONTEXT.md`](../../../CONTEXT.md) for vocabulary. The effect catalogue is a separate draft under review: [next-catalogue-draft.md](next-catalogue-draft.md) and [redesign-catalogue.md](redesign-catalogue.md). Nothing in those drafts is settled by this document.

## The game

Curios is a joyful dice adventure across distinct biomes, built around forming combinations with acquired effects and special dice. The traveler's identity and quest remain open.

An encounter is a **performance**, not a fight. There is no opponent life, no damage and no lethal hit: the player accumulates score while an opponent interferes, and the opponent is answered by mirroring the pattern it announces. Three mechanics carry the game's identity — the pool is the health bar, Break is a mirror, and idle dice are the economy.

Presentation is browser-based and desktop-first with phone portrait accounted for: illustrated biomes, real-world polyhedral dice shapes, a prominent rolled value, and an explicit 0–4 power label.

## Turn structure

A turn is one initial roll plus up to two optional rerolls, then a single **commitment** of the result.

At commitment the player allocates dice to intents and to scoring groups at once. Each die belongs to at most one group; dice may be left unused to earn money. Nothing changes after commitment — there is no decision during resolution.

Committed play resolves as a **cascade**: each Value source lands, then each Force source, then each acquired effect, then any ×Multipliers. The player sees the floor before committing and watches the engine build past it.

**The engine finds the partitions.** The player does not construct a grouping. The game offers a shortlist with one entry per distinct set of combination types used, each showing that set's best arrangement, its score, and which streaks it advances; the highest total is preselected, and options leaving dice idle for income appear alongside the scoring ones.

The shortlist exists because score alone cannot decide the grouping. Given 2,2,3,3,4,4,5,5 the two straights score double the four pairs, but a player running a pair streak with pair-tagged Charms may correctly want the pairs. The engine optimises the turn; the player optimises the run. `combosView()` at `curios.v4.prototype.html:122` already enumerates and dedupes plans by type-and-value signature and is the right starting point.

The opponent's intents are revealed before the player rolls and resolve after the player's turn. Opponents never change a revealed intent in reaction to the player's roll.

## Dice

**Permanent dice** (Curios) persist across encounters with their own face set, upgrades, and traits. **Breaking dice** are temporary rewards from the Break counter.

| Size | d4 | d6 | d8 | d10 | d12 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Power | 0 | 1 | 2 | 3 | 4 |

Upgrades move one step along d4 → d6 → d8 → d10 → d12 and apply to individual dice, so pools are mixed. A downgrade drops one step and the player chooses which printed faces to retain. Whole-die traits survive size changes; discarded face traits are lost permanently, even if that numerical face is later restored.

A d4's power of 0 contributes nothing to Force but does not stop the die contributing its face value to Value, joining combinations, or triggering group bonuses. A d4 is a cheap body, not dead weight.

A face set's values need not run consecutively from one.

## Scoring

**Score = Value × Force**, then any ×Multipliers.

**Value** is the sum of the showing face values of the dice in the group, plus every flat Value addition. **Force** is the number of dice in the group, plus each die's power, plus streak, plus every flat Force addition.

Every effect in the game adds to Value, adds to Force, or applies a ×Multiplier to the group total. Three categories, no nesting. Matching value stays separate from score throughout: a Value addition never changes what a face matches.

Order of resolution: sum Value, sum Force, multiply, apply Nullify, then advance streak and progression. The model's derivation, worked examples and consequences are in [redesign-scoring.md](redesign-scoring.md).

| Combination | Requirement |
| --- | --- |
| Matching group, size 2–5 | Dice showing the same value |
| Straight, ≥4 consecutive values | Each length a distinct combination type |
| All-different | Every die in the usable pool at commitment shows a different value |

**Maximal grouping.** Every selected die showing the same value forms one group. Four dice showing three are a four of a kind and cannot be played as two pairs. Two pairs remains two groups of *different* values.

**Streak** adds to the Force of its type's groups. A type's streak advances once per turn in which that type is scored, regardless of how many such groups are resolved, and lapses on a turn in which it is not. Several streaks of different types run in parallel. All-different contributes more Force per step than the other types.

**Progression** increases a combination type's Value through cumulative use, advancing once per turn in which that type is scored. It persists across opponents until the end of the run and resets for a new run.

Composite actions, special patterns including the full house, and exact-face doubling are removed.

## Intents

The opponent announces its intents before the player rolls. Each shows a dice combination the player may Break, and each carries a type and a colour.

| Intent | Colour | If unbroken |
| --- | --- | --- |
| **Threat** | Red | Downgrade one permanent die |
| **Nullify** | Blue or black | Cancel the committed group with the highest floor |
| **Hex** | Violet | An opponent-specific effect, written in full on the intent |

Colour marks severity and predictability rather than the delivery mechanism: red and blue are the grammar read at a glance across a whole run, and violet means this opponent does something only it does.

**Threat** downgrades without making the die unavailable — it stays playable at its smaller size. The player chooses which die; its lowest-value faces deactivate automatically, with their traits dormant rather than destroyed (see [ADR-0001](../../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md)). A d4 hit by a Threat is removed. There is no cap on how many resolve in one turn.

**Nullify** targets the group with the highest **floor** — Value × Force from face values, dice count and power alone, before any acquired effect — not the highest post-cascade total. The player therefore knows what is at risk before committing, and may deliberately commit a high-floor decoy so an enhanced smaller group survives. The player chooses on a tie.

**Hex** effects are open-ended and are carried by only some opponents and the bosses. A Hex that costs the player a whole turn is a boss signature only.

## Survival

- **Shields** absorb one unbroken intent of any type each, stack, and expire at turn's end unless stated otherwise.
- **Aegis** is persistent protection surviving turn and encounter endings until it absorbs an intent. Ordinary expiring shields are consumed first, then Aegis.
- **The dice pool is the player's only health.** It erodes by size before it erodes by count, and nothing restores it between encounters. A downgraded die stays downgraded; a removed die returns only through Momentum's Revive.
- **Defeat** is an empty dice pool. There is no failure by score.

Exhaustion, sacrifice, and post-victory restoration are removed.

## Break

Matching an intent's full printed faces, regardless of die power, cancels that intent.

A Break spends the matching subset for the turn: those dice cannot score, reroll, or Break again, and earn no unused income. Unrelated dice keep their faces and both ordinary rerolls are preserved. Spent dice contribute normal Momentum credit.

A Break fills the **Break counter** by one on a turn that is not a Clean Break, whatever the intent's type.
The counter persists across encounters, awards a **breaking die** at four, and resets to zero without rollover.
A **Clean Break**, breaking every revealed intent, awards one breaking die directly and leaves the existing counter unchanged.
The two reward paths cannot stack in the same turn.

A breaking die arrives on the turn *after* it is earned: it does not roll on arrival, earns no income for the turn it was won, and counts toward nothing until it arrives. It starts at d12 and decays one step per completed turn through d10, d8, d6, d4, then dismissal, keeping its size between encounters. It cannot carry traits or be targeted by Tricks, but may supply Echo's source value unchanged, and Charms affect it normally.

## Momentum

Once per turn, using the turn's dice in scoring groups or Breaks — plus any applicable bonus credit — earns one Momentum choice, resolved **at turn end**.

1. **Upgrade** one permanent die by one size step.
2. **Revive** — return a removed die to the pool as a d4.
3. **Reset** one chosen owned Trick's activation price to free.

A Momentum reset applies after the triggering activation has advanced its own price, so the reset frees the next use.

Revival into a pending attack is removed along with the mid-attack pause.

## Tricks

Four slots. **Nudge** (±1 within face bounds, no wrapping), **Echo**, **Exchange**, and **Whistle**.

**Echo** temporarily replaces the value shown on the target's current physical face with a copied value for the rest of the encounter, without copying traits. Other physical faces are unchanged, so a die may show repeated values. The source may be any permanent or breaking die with a visible value, including a spent one; Echo never reactivates a spent die. The target must be a ready permanent die. Committed dice stay fixed.

**Whistle** moves one revealed intent's printed faces one value up or down — every die in that intent, same direction, no wrapping. It is the only player effect that edits a revealed intent.

**Activation pricing:** every Trick costs free, then 2, 4, 6, 8… coins. Each Trick has its own independent counter; using or resetting one does not affect the others. Counters restart each encounter, and a Momentum reset returns one chosen Trick's sequence to free. There is no stored charge and no alternative payment.

Invalid choices are rejected without cost; cancelled targeting does not count as a use. No Trick fails by chance.

## Charms and traits

**Charms** are collectible passive-effect items. The player holds up to **12 Charm stacks**; copies of the same Charm share a stack rather than consuming another slot, and each additional copy adds its full baseline effect again (additive, not multiplicative).

There is no selling. At capacity, acquiring a new type requires explicitly replacing a stack, which removes that entire stack — every copy — without compensation.

**Charm fusion:** in a shop, two identical Common copies may be consumed for a fixed, revealed Uncommon result. Only selected Charm types have recipes; five recipes are approved. There is no additional fee — the consumed copies are the cost — and fusion results may also appear as ordinary shop offers. Fusion is distinct from keeping copies stacked.

**Traits:** a **die trait** attaches to a whole die, a **face trait** to one physical face. Two distinct traits per die and two per face, with no duplicate on the same target; the same trait may appear on different dice or faces. When slots are full the player explicitly chooses which to replace. Purchased traits apply only to permanent dice. Traits use explicit activation conditions — scoring, Break, income, roll — rather than firing whenever their die is used; on-roll effects must account for rerolling.

**Rarity:** Common, Uncommon, and Rare. Common effects enable builds, Uncommon connect mechanics, Rare can change a rule. All content is available from the start of a run, with no persistent unlock requirements.

**Catalogue target:** 48 Charms, 12 die traits, 12 face traits, 4 Tricks, organised around overlapping synergy themes — combinations and streaks, face manipulation, Break and temporary dice, Momentum, revival, economy, and Overflow — with cross-theme effects rather than isolated numerical bonuses. Balatro and Slay the Spire are the stated inspirations for layered interaction and constrained choice; none of their rarities, shop layouts, or reward systems are adopted wholesale. **The individual effects are a draft under review and are not settled here.**

Settled catalogue slots: **D12 is Metronome** (Rare) — groups using this die score their streak as one longer, and the recorded streak is unchanged. **F12 is Conductor**, a face trait applicable only to a 1, resetting one chosen Trick whenever that face conducts a straight, with no added activation limit. **Steady Hand** (Rare) replaces the cut Spare Ribbon: the first Trick activation each turn is free and does not advance that Trick's price.

Settled interactions: Conductor applies only to a printed 1, though an edited Conductor face still activates when it supplies the straight's 1. Copied traits share the source trait's activation allowance.

Explicitly described automatic reactions are allowed. They do not recursively count as new player actions unless their wording says so, choices pause for the player, and each repeatable reaction needs a resource cost, exhaustion condition, or explicit event allowance.

## Economy

- **Unused-die income:** each eligible die left unused pays 1, then 2, then 3… on consecutive eligible unused turns. Spending it resets its sequence; counters reset between encounters. Spent Break inputs earn nothing; a breaking die earns nothing for the turn it was won.
- **Bounty:** a guaranteed coin reward for clearing an encounter, shown before the player chooses the opponent, awarded independently of Overflow and unused-die income.
- **Overflow:** score past the prize line. It resets between encounters and does not accumulate across the run. Meeting the boss's prize line grants a victory distinction rather than an item.
- **The printed face one grants no money.** Money comes from bounties and unused dice.
- **No bank.** Money-related effects inspect carried coins.

**Shop**, between encounters: five offers — three equipment slots plus one dedicated die-trait offer and one dedicated face-trait offer. A refresh replaces all five unpurchased slots, preserving each slot's category, and costs 2, 3, 4… within the visit, resetting at the next shop. Die upgrades are a separate service.

Owned Charm types remain eligible as offers because copies stack; one of the three equipment slots has a 25% chance to offer a copy of an owned Common. Tricks are excluded once owned.

## Adventure structure

One illustrated biome. Five regular encounters then a boss, presented as a path marked with die faces one through six; face six is the boss. The die represents progression, not random stage selection.

Each regular stage reveals two opponent choices with their clearing lines, prize lines, bounties, prizes, escalation mode and cadence; picking one closes the other. A shop follows every regular encounter, including before the boss, and rewards are claimed before shopping.

**The score bar** carries a **clearing line** and a higher **prize line**, both visible before the opponent is chosen. Crossing the clearing line unlocks moving on; it does not end the encounter. The opponent keeps acting and escalating while the player pursues the prize line, so staying is a push-your-luck decision against a pool already spent. There is no separate finishing phase.

**Opponents** follow an opponent-specific **signature pattern** of fixed intent steps and occasional explicit random steps. Printed face values vary between occurrences — a scripted pair is still a pair whether it shows 2–2 or 5–5. Legal intents are generated directly from the current dice count with disjoint allocation; there is no failed-attempt or fallback system.

**Escalation is the encounter's only clock. There is no turn limit.** An opponent strengthens on its own cadence before that turn's intents are generated, and each gain restarts the signature. Ordinarily it gains a standard d6, producing more intents than the player can answer, so past a certain turn the player loses pool every turn regardless of play. **One regular opponent instead upgrades its existing dice**, making its intents unmatchable rather than merely numerous; this mode is shown before the opponent is chosen so a small-dice build can avoid it, and the boss never uses it.

Escalation never changes an opponent's mix of intent types, so an opponent's combat identity stays true for the whole encounter.

A countdown to the next escalation is displayed permanently beside the score bar.

**Opponent conditions** include **stunned** (next scheduled action skipped, not postponed) and **vulnerable** (score against it doubled for the duration).

**Roster:**

| Opponent | Identity | Prize |
| --- | --- | --- |
| Mossback | Balanced Threat/Nullify pattern | Soft Landing |
| Brambleguard | More Nullify, slower escalation | Permanent d6 |
| Twinbud | Many small intents | Replacement for Companion Knot |
| Prismoth | Straights and occasional random steps | Prismatic Lens |
| Meadow Keeper (boss) | Combines these across a longer signature, including Hexes | Victory distinction |

Which opponent carries Hexes among the regulars, and which one escalates by quality, are not assigned. Later variants are harder while keeping recognisable behaviour.

## Open questions

Do not resolve these by inference.

**All tuning.** Clearing lines, prize lines, escalation cadences, the Break counter's threshold of four, bounties, starting coins, starting pool, shop prices. Nothing survives from the V4 table. [redesign-scoring.md](redesign-scoring.md) estimates 1.25× to 2× score inflation against the old model, derived algebraically and never checked against an implementation; treat it as design arithmetic, not evidence.

**Catalogue and effects.** Every entry needs restating under Value × Force and the settled intent model — see the list of dead triggers at the top of [redesign-catalogue.md](redesign-catalogue.md). The four-of-a-kind Rare proposed in round 14 is unworded. Whether the catalogue keeps 48 Charms or the 27 that [redesign-catalogue.md](redesign-catalogue.md) filters to is undecided, as is whether the player holds four Trick slots or the two [redesign-play.md](redesign-play.md) §2 proposes.

**Structure.** Which regular opponents carry Hexes, and which one escalates by quality. Whether the quality-escalating opponent needs a counter-lever; face-set editing as a shop service is permitted by the model but is a real new feature. The three starting identities in [redesign-play.md](redesign-play.md) §5, whose arithmetic changed when d4s gained Value but no Force.

**Interactions.** Whether Momentum should exclude breaking dice entirely, so they neither raise the Momentum target nor supply credit — asked in round 11 and never answered. How multiple Charm copies stack for rule-changing rather than numerical effects. Trait persistence through decay and downgrade. Whether a decaying breaking die's recreated faces erase an Echo, contradicting its encounter-long description.

**Naming.** Resolved this session: the red intent is *Threat*, not *Menace* (the borrowed French noun), matching the plain-English *Nullify* and *Hex*. How far the performance frame reaches is still open: opponent names and the biome are meadow-flavoured and have not been reconsidered.

**Deferred by decision.** Opponent failure and fallback, including tie-breaks. The proposed ban on automatic action chains, which the user did not understand and did not approve. Additional combination types and groups larger than five dice. Rounding when halving odd totals. Between-run persistence, further biomes, and 666 devil pacts.

**Presentation.** Rendering approach, drag behaviour, portrait layout, and real touch validation are all unverified — V4's browser session failed before they could be checked. The cascade and the live Value/Force display are new and undesigned.

## Superseded

These were in earlier versions of this specification and no longer apply. Historical text is preserved under [`v1/`](../v1), [`v2/`](../v2), and in the published [`specification.md`](../../../backlog/core-gameplay/specification.md) until it is replaced.

Removed by the rounds 12 to 17 redesign:

- **Opponent HP and damage.** Replaced by score, a clearing line and a prize line.
- **Player-facing attack values.** V4 never used them: `curios.v4.prototype.html:79` counts unbroken Attack intents rather than summing damage.
- **Sacrifice and exhaustion**, and restoration of exhausted dice on victory. Replaced by Threat's downgrade and removal at d4.
- **The finishing phase.** Replaced by staying past the clearing line under fire.
- **Defeating the opponent cancelling its pending action.** There is nothing to defeat.
- **Composite actions, special patterns and the full house.** Replaced by engine-side partitioning.
- **Per-group streaks and the type-change break.** Replaced by per-turn parallel streaks.
- **Exact-face doubling.**
- **The immediate per-Break d12.** Replaced by the Break counter at four, arriving the following turn.
- **Mid-attack Momentum and revival into a pending attack.**
- **Splitting identical faces into smaller groups.**
- **Die power as a multiplier on its own face.** Power now adds Force to the whole group.

Removed earlier and still superseded: the Velvet House setting, predictions, scoring singles, money from the face one, straights paying per participating die, starting with four d4s, the d14–d20 range, twenty Charm stacks, the bank, all-matching pool growth, and V2's defensive combinations, perfect break, blocking, perfect block and Mirror block.

**Locking is reinstated, scoped.** Opponents locking dice on a face — and defeat by having every die locked — was superseded and is partly reversed: a **Hex** may freeze a die to its showing face. This is an explicit reversal narrowed to Hexes, not a restoration of the general rule, and defeat by locking does not return.
