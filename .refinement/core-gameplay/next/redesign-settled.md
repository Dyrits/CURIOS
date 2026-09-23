# The settled redesign — score, intents, and the performance frame

Scoring update, 2026-09-23: the user explicitly restored V4 individual face × power scoring with per-turn streaks and exponential All-different.
The Value × Force sections below are historical; read [the current V5 decision](../v5/FINDINGS.md#confirmed-revision-restore-v4-scoring-with-per-turn-streaks) for the replacement formulas and provisional catalogue conversions.

Status: **settled by the user across rounds 12 to 17** on 2026-09-19 and 2026-09-20. This document states the agreed model in one place. It does not supersede [`backlog/core-gameplay/specification.md`](../../../backlog/core-gameplay/specification.md), which still describes the old model; publishing is an explicit action and has not been requested.

How this relates to the three redesign proposals:

- [redesign-scoring.md](redesign-scoring.md) — **approved with amendments**, superseded by this document. Value × Force stands; "damage" becomes score, and streak and progression move to a per-turn clock.
- [redesign-play.md](redesign-play.md) — **partly approved**, superseded by this document. Composites cut and preview-the-floor approved; §3's defence of the mid-attack Momentum pause is reversed; §5's starting identities are untouched and still open.
- [redesign-catalogue.md](redesign-catalogue.md) — **not superseded.** Its 27 keeps and 23 cuts stand, but every retained entry needs restating under this model and several lost their trigger outright.

Round-by-round reasoning, including the reversals, is in [next-iteration-interview.md](next-iteration-interview.md#rounds-12-to-17--the-encounter-redesign). Read that for *why*; read this for *what*.

## The frame

An encounter is a **performance**, not a fight. There is no opponent life, no damage, no lethal hit. The player accumulates score while an opponent interferes, and the opponent is answered by mirroring the pattern it announces.

Three mechanics carry the game's identity and are unchanged in substance by everything below: **the pool is the health bar**, **Break is a mirror**, and **idle dice are the economy**.

## Score and the two lines

Each opponent has a **clearing line** and a higher **prize line**, both on one rising score bar and both visible before the player chooses that opponent.

Crossing the clearing line unlocks *moving on*. It does not end the encounter. The opponent keeps acting and keeps escalating while the player pushes for the prize line, so staying is a genuine push-your-luck decision against a pool that has already been spent. **Overflow** is retained as the word for score past the prize line.

The finishing phase is deleted. It existed to let the player farm Overflow with the opponent switched off, which was a reward with no decision in it.

## Scoring

**Score = Value × Force**, then any ×Multipliers, exactly as set out in [redesign-scoring.md](redesign-scoring.md). Value is the sum of showing face values plus flat Value additions. Force is the number of dice in the group plus each die's power plus streak plus flat Force additions.

| Size | d4 | d6 | d8 | d10 | d12 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Power | 0 | 1 | 2 | 3 | 4 |

A d4 therefore contributes Value but no Force: a cheap body rather than dead weight, and a soft floor under the downgrade spiral rather than a cliff.

**Streak and progression run per turn and in parallel.** A combination type's streak advances once per turn in which that type appears and lapses on a turn in which it does not, so several streaks can be held at once. Progression uses the same clock. This replaces the rule that a different combination type breaks the active streak.

The tension that rule used to carry relocates rather than disappearing. Holding three streaks means spreading dice across three small groups; Force scales with group size and then multiplies Value, so wide play keeps three small multipliers alive while narrow play builds one large group with one large streak. The per-step streak values in [redesign-scoring.md](redesign-scoring.md) are unchanged pending playtest, even though streaks are now much harder to lose.

## The turn

**One commitment.** The player allocates dice to intents and to scoring groups, commits the whole hand, and watches the cascade resolve. There is no mid-resolution decision.

**Multiple scoring groups per turn stay.** Cutting composite actions removed the partition puzzle, not the ability to resolve two pairs as two groups.

**Matching groups are maximal.** Every selected die showing the same value forms one group. Four 3s are a four of a kind and cannot be split into two pairs. Two pairs remains two groups of *different* values.

**The engine finds the partitions and offers a shortlist:** one entry per distinct set of combination types used, each showing that set's best arrangement, its score, and which streaks it advances. The highest total is preselected. Options that leave dice idle for income appear alongside the scoring ones.

The shortlist exists because raw score cannot decide the question. Given 2,2,3,3,4,4,5,5 the two straights score 224 against the four pairs' 112, but a player running a pair streak with pair-tagged Charms may correctly want the 112. The engine optimises this turn; the player optimises the run. `combosView()` at `curios.v4.prototype.html:122` already enumerates and dedupes plans by type-and-value signature — the machinery exists and needs a tighter shortlist rule and streak labelling, not a rewrite.

**Preview the floor, reveal the total.** While selecting, the player sees Value and Force as two live numbers with their sources labelled. That is the floor and it is computable. On commitment the cascade lands each source in turn and builds past it.

## Intents

The opponent announces intents before the player rolls. Each shows a dice combination, and matching that combination's full printed faces cancels it — a **Break**, unchanged.

| Intent | Colour | If unbroken |
| --- | --- | --- |
| **Threat** | Red | Downgrade one permanent die. The player chooses which die; its lowest-value faces deactivate automatically. |
| **Nullify** | Blue or black | Cancel the committed group with the highest floor. |
| **Hex** | Violet | An opponent-specific effect, written in full on the intent. |

Colour marks severity and predictability rather than the delivery mechanism. Red and blue are the ambient grammar a player reads at a glance across a whole run; violet means this opponent does something only it does, and the text must be read.

**Threat** downgrades without exhausting — the die stays playable at its smaller size. Its lowest-value faces deactivate automatically, with their traits dormant rather than destroyed (see [ADR-0001](../../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md)); the player only chooses which die takes the hit. A d4 hit by a Threat is removed. There is no cap on downgrades per turn: downgrade-only costs Force across the pool rather than emptying it, which is what makes an uncapped rule survivable when a heavily escalated opponent shows four Threats at once.

**Nullify** targets the highest **floor**, not the highest post-cascade total, so the player knows what is at risk before committing. This also makes a decoy possible: a player whose multipliers sit on pairs can commit a fat four-of-a-kind for the Nullify to eat while the enhanced pair survives. On a tie the player picks.

**Hex** effects are open-ended and bounded by *who carries them*: only some regular opponents and the bosses. Turn-costing Hexes — skipping a turn — are **boss signatures only**, because under escalation-as-clock a skipped turn is a free escalation step plus a full round of unanswered intents.

Shields and Aegis absorb any intent type.

**Locking returns, scoped.** A Hex may freeze a die to its showing face. Locking is listed under Superseded in the current specification, so this is an explicit reversal, narrowed to Hexes rather than restored as a general rule.

## The clock

**Escalation is the only clock. There is no turn limit.**

An opponent gains a die on its cadence; more dice generate more intents; breaking an intent spends the dice that matched it. Past a certain turn the player cannot answer everything and loses pool every turn regardless of how well they play. A turn limit would print a second countdown on top of one that runs anyway.

This only works if the player can see it coming, so a **countdown to the next escalation is displayed permanently beside the score bar**.

**One regular opponent escalates by upgrading its dice** rather than gaining them. The two modes squeeze differently: quantity escalation squeezes action economy, so the player triages which intent to answer; quality escalation squeezes pool quality, because a pair of 9s announced by a d10 opponent cannot be matched by a d6 pool at all. It is scoped to one opponent's signature, shown before selection so a small-dice build can route around it, and **never used by the boss**, which cannot be dodged. Making it general would require a counter-lever the game does not have — face-set editing as a shop service is permitted by the model but is a real new feature.

Opponent identity otherwise stays fixed: escalation changes how much is shown, never the mix of intent types, so "the defensive one" stays true all encounter and the choice between two opponents at each stage keeps meaning something.

## Breaking dice

A **Break counter** fills by one per Break of any type on turns that are not Clean Breaks. At **4** it awards a breaking d12 and resets to zero with no rollover. The counter persists across encounters, so a Break-focused build is a run-long identity rather than a per-encounter gamble.

The die **arrives the following turn**: it does not roll on arrival, earns no income on the turn it was won, and counts toward nothing until it arrives. This matches the existing rule for revival after a Break. It also keeps escalation a clock rather than a supply line — immediately arriving dice would make defending against a heavily escalated opponent profitable.

Decay is unchanged: one step per completed turn through d10, d8, d6, d4, then dismissal, keeping its size between encounters.

**A Clean Break**, breaking every intent revealed in a turn, awards one breaking die directly and leaves the Break counter unchanged.
That turn's individual Breaks do not advance the counter, so a Clean Break cannot also award a counter die.
This replaces the stacking rule following the user's V5 playtest feedback on 2026-09-23.
The reward arrives the following turn and earns no income on the turn it was won.
Starting size and decay remain tuning.

## Momentum

Momentum resolves **at turn end**. Revival-into-a-pending-attack is deleted along with the mid-attack pause, and the effects keyed to that window need rewriting or cutting.

The three options are now:

1. **Upgrade** one permanent die by one size step.
2. **Revive** — return a removed die to the pool as a d4.
3. **Reset** one chosen owned Trick's activation price to free.

Revive changes because nothing exhausts any more. Making recovery a Momentum choice rather than automatic keeps Momentum at three options, makes Revive precious exactly when the spiral starts, and keeps the loss condition real.

## Survival

The pool is the health bar and it erodes by size before it erodes by count.

An **empty pool ends the run**. That is the only loss condition; there is no failure by score.

Exhaustion no longer exists, so nothing is restored between encounters — a downgraded die stays downgraded, and a removed die returns only through Momentum's Revive.

## What this deletes

Listed so none of it is rediscovered as an open question.

| Deleted | Replaced by |
| --- | --- |
| Opponent HP and damage | Score, clearing line, prize line |
| Player-facing attack values | Intent count and type |
| Sacrifice | Threat's downgrade, chosen by the player |
| Exhausted dice and post-victory restoration | Downgrade only; removal at d4 |
| The finishing phase | Staying past the clearing line under fire |
| Defeating the opponent cancelling its pending action | Nothing; the opponent acts until the player leaves |
| Composite actions and special patterns | Engine-side partitioning |
| Per-group streaks and the type-change break | Per-turn parallel streaks |
| Exact-face doubling | Nothing |
| The immediate per-Break d12 | The Break counter at 4, deferred a turn |
| Mid-attack Momentum and revival into a pending attack | Momentum at turn end |
| Splitting identical faces into smaller groups | Maximal matching groups |

## Open

Not decided. Do not resolve by inference.

1. **All tuning.** Clearing and prize lines, escalation cadences, the Break counter at 4, bounties, starting coins. The V4 table was tuned against HP and eight-stage damage and none of it survives. [redesign-scoring.md](redesign-scoring.md) estimates 1.25× to 2× score inflation, derived algebraically and never checked against an implementation.
2. **The catalogue rewrite**, including the wording of the four-of-a-kind Rare proposed in round 14 — "four of a kind is also evaluated as two similar pairs" — whose power depends on whether it scores two extra pair groups or merely triggers pair-tagged bonuses.
3. **How far the performance frame reaches.** Opponent names and the biome are meadow-flavoured; whether they are reskinned is untouched.
4. **The starting identities** in [redesign-play.md](redesign-play.md) §5 under this model. The Brood is six d4s, and d4s now contribute Value but no Force.
5. **Momentum and breaking dice**, carried unanswered from round 11: whether breaking dice should neither raise the Momentum target nor supply credit.

**Resolved this session:** Menace versus Threat — settled on *Threat*, matching the plain-English *Nullify* and *Hex* rather than the borrowed French noun. `CONTEXT.md` updated.
