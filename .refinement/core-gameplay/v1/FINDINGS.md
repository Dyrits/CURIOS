# Core-loop prototype findings

Date: 2026-09-14. Status: playable experiment, awaiting human playtest.

Question: Does the agreed core loop create enjoyable, understandable choices between scoring groups, sequencing, predictions, and economic investment?

Verdict: The model exposes meaningful numerical consequences for order, progression, locking, and equipment. Enjoyment, legibility to a new player, and balance are not established. No new design decisions have been approved by the user or folded into the source design.

## Observed behavior

These figures came from executing the bundled walkthrough actions and inspecting their previews. They are controlled examples, not a representative sample of random runs.

| Experiment | Observed result | Implication to playtest |
| --- | --- | --- |
| Four pairs of sixes, zero starting progression | 24, 50, 76, 102; total 252 | Reproduces the agreed exact-value example; only the streak term doubles. |
| Two pairs of sixes and a single one | Pair → pair → single: 75; pair → single → pair: 51; omit the single: 74 | Money can coexist with immediate damage when placed last, but the ending single breaks the pair streak for next turn. |
| Same roll 2,2,3,3 | Singles ordered 2,2,3,3: 44; pairs ordered 2,2 then 3,3: 28; pairs with two Twin masks: 60 | A pair build can overtake unboosted singles with the test reward. This does not compare optimal permutations or long-run progression. |
| Roll 1,2,3,4 | Straight: 40 and $4; singles: 36 and $1; straight with two Procession: 80; singles with two Solitary candle: 60 | Straights offer a payout advantage on this roll. Values depend on provisional Charm tuning. |
| Pair prediction, four equal fours | A queued four scores 64 × 2 = 128; just one queued single scores 4 × 2 = 8 | Under the provisional partition interpretation, the scored groups need not match the prediction. |
| Failed two-pair prediction on 1,2,3,4 | A single three scores floor(3 × 0.5) = 1 | Rounding occurs only after the turn modifier. |
| All locked 1,2,3,4 | Singles prediction succeeds; all locked faces still score | The intentionally guaranteed singles route remains available. A surviving hit after the final frozen turn ends the run. |
| Growth with two locked twos and two unlocked twos | Two pairs score 26; attack locks an existing die; pool grows from four to five | Growth counts locked values and the new d4 becomes available after the attack. |
| Nudge on mixed d4/d8 pool 1,2,3,5 | Nudge 5 → 4 creates a 40-damage straight; repeat Nudge is rejected | Manipulation can recover a near miss, with encounter-level opportunity cost. |
| Twin masks copies and Chorus on 2,2,2,2 | One copy: 42; two copies: 58; two copies plus Chorus: 62 | Copy effects and the cross-effect addition are visible separately from the exact-value streak reward. |
| Full house 2,2,2 + 3,3 with House favour and two Twin masks | 38 + 48 = 86 | Special-pattern reward enhances the ordinary triple and pair; pair reward also applies. |
| Deposit $14, then withdraw $4 for a die upgrade | Bank $10, carried $0, one d6 | Upgrading reduces the interest-bearing balance by one complete $5 block. |
| Boss defeated with $14 banked | $4 interest; balance $18 | Boss rate replaces the regular rate and is credited before any shop interaction. |

A complete controlled run used repeating faces 1,2,3,4, ascending singles, all-singles predictions, no purchases, and depositing all carried funds in each shop. It defeated the default opponents in two turns each: damage 72/184, 136/248, 200/312. Bank balance ended at $18, single progression at 24. This demonstrates run reachability and a strong singles baseline; it does not establish random-run win rate or fun.

## Most consequential interpretation

The current prototype checks whether **any** legal partition of the complete final dice pool satisfies the prediction, independent of the actual scoring plan. Under that interpretation, an all-singles prediction guarantees ×2 for pairs and straights too, not only for a singles scoring strategy. Other predictions have the same upside and possible downside, so absent additional effects they have no numerical advantage over predicting singles.

The original source explicitly preserves guaranteed singles predictions, but does not fully settle their relationship to the chosen scoring plan or unused dice. This prototype labels its interpretation rather than silently restricting it. Playtest and settle that boundary before treating predictions as a meaningful risk/reward choice.

## Provisional mechanical choices

- Prediction checks any legal partition of the full final pool; unused dice still participate in the check.
- All queued groups resolve before checking opponent death. They all earn progression and money, even when an earlier group would have been lethal. The turn modifier applies once to their total.
- Half damage rounds down at the end of the turn.
- All-matching is checked at commitment regardless of selected groups. A new d4 enters after the pending attack. It cannot rescue an already fully locked pool from a lethal hit. It displays a placeholder one until first rolled.
- Interest credits on victory before shop entry. There is no extra flat victory payout.
- Principal means remaining deposited funds. Withdrawals consume earned interest before principal for reporting; lifetime credited interest remains separately visible. Gameplay interest always uses total balance.
- Matching groups stop at five, because larger matching groups remain unresolved. Straights can have any legal length of at least four.
- Nudge adjusts ±1 without wrapping, within the die’s bounds. Echo can copy a locked source into an unlocked target but cannot exceed that target’s face count. Both are once per encounter.
- House favour triggers from a queued triple and a different-valued pair and grants its bonus once per matching group in that plan. Multiple qualifying patterns do not multiply the same copy's payout.

## Provisional tuning and bounded scope

Default low-seat opponent HP: 80, 180, 350. High-seat alternatives add 15, 30, 50 and target the highest rather than lowest unlocked die ID. They offer no additional reward, making that door choice an incomplete economic decision.

Starting carried money: $8. Individual +2-side upgrade: $4. Echo: $6. Shops always offer an upgrade and Echo plus four randomized Charm draws with replacement; buying an owned Echo is disabled by the model. All six test Charms, their additive copy rules, and prices are in the on-page catalogue. Boss odd/even reroll rewards appear at the end; repeated odd rerolls are exercised in a walkthrough fixture.

No destructive attacks, Hexes, character selection, persistent save, 3D art, or production build. Legal-group suggestions display the first 90, while manual selection permits other legal groups. The prototype enumerates groups naively and is intended for small playtest pools; unusually large pools can become slow.

## Verification and limits

Both inline scripts parsed and ran. All seven guided walkthroughs executed and re-rendered using a minimal DOM stand-in; calculations and transitions above were inspected. A complete controlled three-opponent run reached victory. No automated test files were created, in accordance with the prototype skill.

Actual browser visual/click verification remains incomplete. The computer-use surface was unavailable; an isolated headless browser launched into onboarding rather than producing the requested page screenshot. The DOM stand-in does not validate browser layout, accessibility, or actual button event wiring. Human interaction and visual review are still needed.

## Questions for the first human playthrough

1. Is the guaranteed all-singles multiplier intended to boost every possible scoring plan, or should prediction matching depend on the actual resolution plan? How should unused dice participate?
2. Do singles still feel like a choice once their cumulative progression and exact-value streaks are visible?
3. Does ending with a money-producing group create a worthwhile next-turn cost, or is its placement too obvious?
4. Should all queued groups finish after lethal damage? Should earned growth save an otherwise defeated frozen pool?
5. Are a higher die’s larger faces worth its matching cost? Two independent d4s match with probability 1/4; a d4 and d8 match with probability 1/8, before manipulation.
6. Are banking and duplicate Charms appealing within only two shop visits? What compensates for the harder opponent option?

Record human reactions and approved decisions here before changing the original spec or starting production implementation.
