# Redesign — scoring as Value × Force

Scoring update, 2026-09-23: the user explicitly restored V4 individual face × power scoring with per-turn streaks and exponential All-different.
The Value × Force sections below are historical; read [the current V5 decision](../v5/FINDINGS.md#confirmed-revision-restore-v4-scoring-with-per-turn-streaks) for the replacement formulas and provisional catalogue conversions.

Status: **approved with amendments, superseded by [redesign-settled.md](redesign-settled.md).** Drafted 2026-09-19 and reviewed in rounds 12 to 17. Value × Force stands and this document is still the only place its derivation, worked examples and consequences are written out — read it for those. For the rules as they now stand, read [redesign-settled.md](redesign-settled.md).

Three amendments were made after this was written, and the text below does not reflect them:

1. **"Damage" is score.** There is no opponent HP; a group's total is compared against an encounter's clearing line and prize line. The retune this document calls for is a retune of those lines.
2. **Streak and progression run per turn and in parallel**, not per group with a type change breaking the streak. The per-step values below are unchanged pending playtest even though streaks are now much harder to lose, and the characterisation of streak as "the axis that dies the moment you play something else" no longer holds.
3. **Matching groups are maximal**, so the worked examples never split identical faces into smaller groups.

Companion documents: [redesign-play.md](redesign-play.md) for turn structure and presentation, [redesign-catalogue.md](redesign-catalogue.md) for the effect catalogue re-expressed in this model. The reviewed catalogue under the current scoring remains at [next-catalogue-draft.md](next-catalogue-draft.md) and is not edited by this proposal.

## The problem being solved

Current damage resolves through eight stages: individual contribution, individual multipliers, powered sum, combination multiplier, progression, streak bonus, exact-face doubling, group bonuses. A player cannot estimate a turn's damage mentally, so the preview must show the final number, which in turn removes any surprise from resolution. The complexity costs the player everything and returns nothing.

The target is two numbers a player can add up in their head, with rare explicit multipliers on top, and a resolution that reveals rather than confirms.

## The model

**Damage = Value × Force.**

**Value** starts as the sum of the showing face values of the dice in the group. Nothing is multiplied into it.

**Force** starts as the number of dice in the group, then adds each participating die's power.

| Size | d4 | d6 | d8 | d10 | d12 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Power | 0 | 1 | 2 | 3 | 4 |

Every other effect in the game adds to one of those two, or applies a **×Multiplier** to the group total. Three categories, no nesting.

### Where each existing rule lands

| Rule | Today | Proposed |
| --- | --- | --- |
| Face value | × die power, per die | Value, summed |
| Die size | multiplies its own face only | adds Force for the whole group |
| Combination type | × group size after summing | Force starts at the dice count |
| Progression | flat damage, accrues +size per use | **+1 Value per resolution**, accrues +1 |
| Streak | powered sum × preceding groups | **+1 Force per preceding consecutive group** |
| All-different streak | ×2^k | **+2 Force** per preceding All-different |
| Exact-face repeat | doubles the streak bonus | **cut** |
| Composite bonus | flat, attached to the last group | **cut** (see [redesign-play.md](redesign-play.md)) |
| Face bonuses (Bright) | individual contribution | +Value |
| Group bonuses (Twin Masks) | flat after multipliers | +Value or +Force, per effect |
| Individual multipliers (Improvisation) | per-die, before group multiplier | ×Multiplier on the group total |
| Guard | cancels a group's damage | unchanged |

Matching value stays separate from damage throughout, exactly as today: a Value addition never changes what a face matches.

### Order of resolution

1. Sum Value: face values, then every flat Value addition.
2. Sum Force: dice count, then powers, then streak, then every Force addition.
3. Multiply. Apply any ×Multipliers to that total.
4. Resolve Guard, shields, Aegis, sacrifice.
5. Apply non-damage reactions and advance progression and streak.

## Worked examples

**Two d6s showing 3, no effects.** Value 3+3 = **6**. Force 2 dice + 1 + 1 = **4**. Damage **24**.

**The same pair, one die carrying Bright (+6 Value).** Value 3+3+6 = **12**. Force **4**. Damage **48**. (The specification's current example gives 24 for this case.)

**The same pair, third consecutive pair this encounter.** Force 4 + 2 streak = **6**. Damage 12 × 6 = **72**. Streak is now visibly the most explosive axis, and it is the one that dies the moment you play something else.

**Four d10s showing 5, four of a kind.** Value **20**. Force 4 + 3+3+3+3 = **16**. Damage **320**.

**A d12 showing 4 alongside a d6 showing 4.** Value **8**. Force 2 + 4 + 1 = **7**. Damage **56**. Upgrading that d6 to a d12 takes Force to 10 and damage to **80**: one upgrade now multiplies the entire group, not just its own face.

**A d4 showing 2 joining a triple of d6 2s.** Value 2+2+2+2 = **8**. Force 4 + 0+1+1+1 = **7**. Damage **56**, against **36** for the triple alone. The d4 contributes a body, a little Value and no Force — cheap, useful, no longer dead weight.

## What this breaks

Listed so none of it is discovered later.

1. **Power ×0 changes meaning.** Today a d4 contributes nothing to damage. Here it contributes its face value to Value and nothing to Force. The rule "power ×0 removes a d4's own powered contribution" is replaced. This is deliberate: it makes d4s playable bodies and gives the downgrade spiral a soft floor instead of a cliff.
2. **The upgrade curve flattens.** For a uniform pool, old damage scales as `n²·v·p` and new as `n²·v·(1+p)`, so the d6-to-d12 spread narrows from 4× to 2.5×. Mixed pools stay viable longer, which the specification already wants, but upgrades feel less decisive. **Tuning lever if it proves too flat: double each die's Force contribution (0, 2, 4, 6, 8)**, restoring roughly a 3× spread. Do not change both this and the HP retune in the same pass.
3. **Damage inflates 1.25× to 2×.** The factor is `(1+p)/p`, so low-power pools inflate most. Enemy HP, Overflow thresholds and the boss need one retune pass; do not read the current tuning table as valid under this model.
4. **Exact-face doubling is cut.** Exact Refrain (C09) was its only other payoff and is cut with it.
5. **Composite bonuses are cut**, which removes Companion Knot's effect and changes Twinbud's Overflow prize. A replacement is proposed in [redesign-catalogue.md](redesign-catalogue.md).
6. **All-different loses its exponential.** +2 Force per preceding resolution is linear. A four-deep All-different streak reads Force = pool size + powers + 6 rather than ×8. This is a real power reduction for that build and may need its own lever.
7. **Progression accrual changes** from +size per use to +1 per use, because Value is now multiplied by Force and the old accrual would compound far too fast. A long run on one combination type reaches roughly +20 Value, which at Force 8 is +160 damage: significant, earned slowly, and readable as a level number.
8. **Every catalogue entry phrased as "individual damage" or "group damage" must be restated** as Value, Force or ×Multiplier. That rewrite is [redesign-catalogue.md](redesign-catalogue.md).

## Optional variant, not recommended for the first pass

**Progression milestones:** in addition to +1 Value per resolution, grant +1 Force every fifth resolution of that type. It gives levelling a visible payoff spike and mirrors Balatro's hand levels more closely. It also compounds with streak, which is already the explosive axis. Hold it until the base model has been played.

## Open questions this raises

1. Does All-different need a compensating rule after losing its exponential, or is a large pool's raw Force enough?
2. Should the streak's Force contribution cap, or is losing the whole streak on one off-type turn a sufficient brake?
3. Does the flattened upgrade curve want the doubled-power lever from the start, or should the first playtest run on the plain table?
