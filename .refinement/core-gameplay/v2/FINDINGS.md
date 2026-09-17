# Curios v2 findings

Date: 2026-09-15. Verdict: revised loop implemented and exercised; human playtesting is still required to assess enjoyment, legibility, and balance.

Open [curios.v2.prototype.html](../../../prototypes/curios/curios.v2.prototype.html). The single-file, in-memory experiment answers: do attack, defense, unused income, and growth create meaningful choices without making turns cumbersome? [CURRENT-RULES.md](CURRENT-RULES.md) distinguishes agreed rules from prototype assumptions and numerical tuning. Version 1 remains unchanged beside it.

## Controlled observations

| Situation | Observed result | What it exposes |
| --- | --- | --- |
| Roll 2,2,3,3 against incoming pair of twos worth 8 | Pair of threes attacks for 12; pair of twos Mirror-blocks, counters for 8, and earns a bonus d6 | Defense costs offensive allocation but grants a lasting resource. |
| Same roll, both pairs attack | 8 + 20 = 28 before growth; upgrading one two's d6 to d8 raises it to 12 + 20 = 32 | The growth upgrade changes current damage. If the opponent survives, one die must absorb the unblocked attack. |
| d6 and d12 both show three | Offensive pair base 30; die power is omitted from defense | Combination recognition uses printed faces, damage uses offensive power. |
| Guard 8, pair of twos then pair of threes | First 8 is absorbed as perfect break; second group scores 20 and deals 40 under vulnerability | Order creates an opening. Next scheduled enemy action is skipped, not postponed. |
| Same guard, existing pair progression 2 | First group scores 10: nearly perfect, 2 ordinary overflow. Next group scores 22 and deals 44 | Nearly perfect grants vulnerability without stun; breaking-hit overflow is not retroactively doubled. |
| Guard 28, offensive groups worth 8 then 20 | Shield reaches zero without a special break | Matching the remaining damaged shield does not count as perfect. |
| All-different with powered sum 10 | First use 10; second use with progression 1 gives 21; fifth use with progression 4 gives 164 | Exponential factor starts ×1 and doubles; progression stays additive. |
| One d12 showing six, fifth all-different with progression 4 | 24 × 16 + 4 = 388 before shield absorption | The singleton edge case is still very powerful. Smaller pools do not inherently make exponential scaling weak. |
| Pair of threes plus exhausted d8 | Revive to d6, roll three, extend → triple scores 27; only triple progression gains 3 | Revival does not score the original pair first, unlock existing allocations, or award growth again. |
| Revival roll repeats a face in a committed all-different pool | Leaving the extra out preserves the original combination | Original full-pool eligibility is frozen at commitment. No defensive use of the revived die is offered. |
| Two idle usable dice, one permanent and one bonus | First turn pays $2 total; second pays $4 total | Income tracks each die, independent of its face. Allocation later resets that die's counter. |
| Exact block using different faces 2 and 6 against pair 2,2 | Bonus reward but no counter | Exact numerical value and Mirror identity are distinct. |
| Perfect block with an existing bonus d6 | It upgrades to d8; with all bonuses at d12, a new d6 appears | Reward progress follows surviving bonus dice, with no separate streak counter. |
| Stored Nudge charge plus one normal use | First activation consumes normal use; second consumes stored charge | Recharge is an extra consumable, not an increase in the encounter's recurring allowance. It cannot be used during growth/resolution. |
| Boss defeated with $14 bank balance | $4 credited, balance $18 | Interest compounds in the bank and uses the boss rate instead of the normal rate. |

## Complete controlled run

A browser-driven run reached victory using the default three opponents, controlled distinct faces, full-pool all-different every turn, upgrades to active high-face dice when available, and the lowest-sided die as the loss choice. It made no purchases and deposited the initial $8 in the first shop.

| Opponent | Turns | Damage to life by turn |
| --- | --- | --- |
| Usher, 120 HP | 4 | 6, 37, 50, 139 |
| Accountant, 240 HP | 4 | 32, 31, 94, 83 |
| Host, 500 HP | 6 | 19, 83, 106, 75, 180, 397 |

It ended with all-different progression 14 and bank balance $11. Permanent dice exhausted during combat recovered at victory. This demonstrates a complete reachable flow with real loss pressure, not a random-roll win rate. Repeated controlled distinct rolls intentionally favor all-different.

## Verification performed

- Parsed and executed both inline scripts; exercised every bundled walkthrough and its rendering.
- Opened the actual local HTML in an isolated Chromium-based browser. Clicked all eight walkthroughs through the real page event handlers with no page exceptions.
- Clicked through the complete controlled three-encounter run using the visible allocation, growth, sacrifice, shop, and bank controls. It reached final victory.
- Exercised ordinary initial roll, selected reroll, and Nudge controls; remaining rerolls and normal Trick charge updated correctly.
- Inspected desktop (1440px) and narrow-screen (390px) screenshots. No horizontal page overflow was observed at those widths. The mobile layout stacks panels and wraps dice.
- Corrected initial script syntax and one invalid scenario allocation during smoke checks. Refined the resolution report to retain the original intent and show actual income recipients after sacrifice, so previous-turn results do not inherit the next intent's label.
- No automated test files, framework, or server were added, following the prototype skill. Browser interactions and ad hoc walkthrough execution are verification of this throwaway artifact, not production coverage.

## Remaining playtest questions

Follow-up: [independent agent playtest, 2026-09-15](2026-09-15-PLAYTEST.md) adds 90 seeded model runs and controlled growth/defensive-economy probes. These are fresh simulations, not an additional browser or human playtest; methodology and limitations are included.

1. Does exponential all-different dominate once the pool shrinks? Compare random small-pool and larger-pool runs with pair-oriented Charms and defensive rewards.
2. Are three commitment steps (allocation, growth, optional revival extension) understandable, or does the extra choice interrupt play too often?
3. Do unused-die payouts and bank compounding make idle bonus dice a fun economy engine or an excessively safe choice?
4. Does a damaged shield clearly explain why exact remainder matching does not grant a special break?
5. Does downgrade-revival preserve long-term investment while making current survival expensive enough?
6. Do persistent Trick charges compete with upgrades and revival for the available Tricks? Nudge/Echo are only an initial sample.

Provisional HP, prices, intent scripts, and six Charms are deliberately editable or easy to locate. No additional gameplay changes were approved by running these checks. No production implementation or remote deployment was performed.
