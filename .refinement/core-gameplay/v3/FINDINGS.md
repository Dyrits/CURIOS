# Curios v3 — direct interaction experiment

Prepared 2026-09-16. Branch: `prototype/interaction-v3` in this nested repository.

Prototype concluded after human playtesting. Final tuning: Mossback has 512 HP and gains one die every two completed turns (turns 3, 5, 7, …). Break spends matching dice, which contribute Growth but earn no income; only the new d12 rolls. Soft Landing grants a shield only for exactly Three of a kind. Sort dice and Natural order are separate controls. Later revisions below supersede earlier observations and assumptions.

## Question and artifact

Can selecting combinations and dragging directly to an opponent or its intent make immediate combat understandable, including grouped bonuses, growth interruptions, and finishing damage?

Open [curios.v3.prototype.html](../../../prototypes/curios/curios.v3.prototype.html). It is one offline HTML file with no installation, dependencies, saved state, or network requests. New encounter starts random free play. The initial board is a deliberately favorable demonstration fixture. Field notes contains five resettable guided walkthroughs and readable model state.

The visual experiment is an illustrated meadow with a small plant opponent, shaded dice, and brief action animations. It uses plain HTML/CSS/JavaScript, inline SVG, and Pointer Events. Phone preview constrains the layout to 430 CSS pixels; actual narrow viewports use the same portrait composition. This is simulated dimensionality, not polyhedral 3D physics. The user specifically requested appearance and animation, overriding the logic-prototype skill's default of no animation.

## Implemented scope

- Ascending face order, stable power/id tie-breaks; ready, unrolled, spent, exhausted, and decaying dice are visually distinct.
- Hover previews, click/tap selection, manual selection, one-die-away hints, and expandable physical-die alternatives.
- Matching groups, straights, full-pool all-different, and simultaneous two-pair/full-house actions. A multi-group selection is supported for those two composite patterns, not arbitrary partitions into many groups.
- Individual and grouped damage previews show base, progression, streak, composite bonus, and shields. The selected action also states what Guard blocks and what reaches health.
- Drag selected dice onto the opponent to attack; onto an exact matching intent to Break. Attack and per-intent Break buttons provide alternatives. Group order can be reversed before a combined action.
- Immediate attacks; Break cancellation spends matching dice and rolls a new d12; free rolling of unrolled dice; two ordinary selected rerolls. Both attack and Break expenditure count toward Growth.
- Once-per-turn growth pauses committed damage. Experimental Charm credit and a double-credit die trait demonstrate early growth. Upgrade, charge, and revival are selectable; revival may extend a pending group before it resolves.
- Killing damage disables intents and enables finishing attacks. Ordinary rolls and Breaks stop; growth revival can still roll. Overflow counts finishing damage.
- Incoming hits consume shields, then ask for sacrifices individually. A permanent die downgrades with two chosen discarded faces; d4 sacrifice removes it. Breaking dice cannot be sacrificed and decay at turn end.
- A terminal rewards preview, restart, visible state, journal, and explicit experiment boundaries.

## Verification actually performed

### Browser observations — limited

Opened the HTML in Arc through native computer controls. Inspected the desktop screenshot and accessibility tree. Selected the pair of twos from the combination panel and observed two dice selected, an 8-damage preview, and the matching Attack intent's Break control enabled. The illustrated scene, dice, combination list, and walkthrough controls rendered.

A drag was attempted, but the browser state changed independently between actions. Later state snapshots showed encounters advancing through several turns without corresponding assistant actions. Those states are **not** evidence of an assistant-completed playthrough. An attempt to use a separate Safari session timed out; the in-app browser was unavailable. Asked the user asynchronously to leave Arc idle, but no answer was available at capture.

Consequently: complete browser walkthroughs, final revised layout, actual narrow-screen rendering, drag outcome, and real touch behavior remain unverified. Do not conflate the model playtests below with browser playtests or claim mobile device validation.

### Controlled model playtests

Evaluated the artifact's actual first inline script in Node's `vm` with `structuredClone`, then drove its action reducer directly. Both inline scripts parsed. No test framework, dependencies, or permanent test suite was added.

| Scenario | Observed result |
| --- | --- |
| Break pair 2–2 | Matching attack cancelled; dice #1/#2 unrolled; new d12 #7; growth target 6 → 7 |
| Controlled Break roll | Returned dice and d12 roll twos; other rolled faces remain; both normal rerolls preserved |
| Attack after Break | Triple is consumed by remaining Guard; following pair deals 12, leaving 98 HP and one shield |
| Two pairs together | Guard cancels first pair; second deals 32 + 8 composite bonus, leaving 70 HP; no shields |
| Same pairs separately | No composite bonus; opponent ends at 78 HP; no shields |
| Early growth | Charm credit + double-credit die makes a pair satisfy 3 required credits; attack pauses before damage |
| Growth revival | Controlled revived two extends pair to triple; 18 damage resolves once, leaving 92 HP; only triple progresses |
| Finishing revival | Pair of twos kills 8-HP target; fives trigger growth; revived five makes a triple; 45 Overflow |
| Finishing restrictions | Ordinary roll and Break actions leave the state unchanged |
| Two incoming hits | First sacrifice keeps faces 1,4,5,6 on exhausted d4; second removes a d4; breaking d12 becomes d10; turn 2 begins |
| Competing combination interpretations | A full pool 1,2,3,4 offers straight and all-different; selecting all-different executes legally and deals 10 |

These are scenario observations, not proof of all possible interactions.

### Five seeded random encounters

LCG: `seed = (1664525 * seed + 1013904223) >>> 0`, divided by `2**32`. Rolls choose equally among retained faces. Policy: roll unrolled dice; play the currently highest raw-damage offered plan; reroll remaining dice if no plan exists; otherwise end turn. Take a stored charge for growth; sacrifice the first eligible die, dropping its last two faces. After a killing hit, spend available combinations and collect. The policy deliberately does not Break and does not optimize Guard order. Limit: 150 actions; none reached it.

| Seed | Outcome | Final turn | Remaining enemy HP | Overflow | Actions |
| --- | --- | --- | --- | --- | --- |
| 1 | Defeat | 7 | 58 | 0 | 34 |
| 2 | Victory | 2 | 0 | 22 | 9 |
| 3 | Victory | 4 | 0 | 8 | 23 |
| 4 | Defeat | 7 | 3 | 0 | 34 |
| 5 | Victory | 3 | 0 | 52 | 15 |

These five runs check whether this limited experiment reaches endings. They are **not balance evidence or player win rates**.

## Findings and fixes

1. Guard makes raw damage misleading. Added the explicit health-damage preview to the selected action. Group order matters: the composite demonstration preserves its larger group and bonus by consuming Guard with the small group.
2. Growth should be a visible interruption, not a retroactive edit. The model keeps a pending action, resolves its final form once, and previews the revived die's legal extensions.
3. Guided steps behind the growth dialog were inaccessible. Added a walkthrough-next control inside the dialog, retaining deterministic revival rolls for the scenarios.
4. A full-pool straight can also be all-different. Fixed validation so the explicitly selected interpretation remains legal.
5. Corrected signature-step progression after escalation restarts and breaking-die income eligibility after its creation turn.
6. Compact portrait styling keeps the opponent sticky above the dice so scrolling should not remove the drag target. This fix still needs actual browser and touch validation.

## Assumptions and omissions

Enemy HP, scripted combinations, growth fixtures, exact Three-of-a-kind shields, composite +8/+12, and Overflow level size 40 are prototype tuning. The final experiment adds an enemy die on turns 3, 5, 7, … . Each increase restarts the pattern at Guard + Attacks; intervening turns use all Attack intents. All enemy dice are divided as evenly as possible into matching groups of 2–5; above ten dice, extra actions appear. This is provisional deterministic pressure, not the full enemy-generation design.

Guard cancels a group's damage but not its perk (unsettled interaction). Composite bonus damage attaches to the final group and is cancelled if that group is Guarded. Growth requires at least one attack despite excess advance credit. Revival that cannot extend a group remains spent. All-different still requires the complete usable turn pool, not just leftover dice. Exhausted dice cannot be sacrificed. These assumptions appear in the artifact.

Upgrade restores available discarded values automatically rather than implementing the full face-restoration chooser. There are no face traits, general die-trait engine, Tricks, shops, run persistence, or researched reward catalogue. Unused income is flat +1 per eligible die rather than streak-based. The end screen samples one reward choice regardless of levels; it records that choice but does not build a subsequent encounter or award a playable next-run item.

## Verdict and next feedback

The model supports the agreed direct-action sequence in the controlled scenarios. Desktop selection is visible and understandable from inspection. Browser interaction quality, phone usability, and enjoyment need further play; they are not established by the model results.

Ask the user to try Break & roll, then Together or apart, then Growth & revival. The most useful feedback is whether targeting feels clear, whether the damage breakdown is readable, and whether the combination list remains useful as the pool grows. No production implementation or production-ticket expansion is justified by these checks alone.

## Human playtest response and revision — 2026-09-16

The user found targeting clear and liked the visual direction despite its dashboard-like prototype density. Balance felt reasonable for a first opponent; easy early Breaks were not considered a problem. The playtest exposed four interaction/model corrections:

- A larger selection containing distinct matches now enables every matching intent's Break button; choosing one uses only that intent's subset.
- Break now rerolls its returned matching dice and new breaking die immediately. It consumes no ordinary reroll and includes no unrelated rolled dice.
- Dice keep acquisition order until the player presses Sort dice. The button can restore natural order; rerolls do not silently rearrange the board.
- Four equal dice can be partitioned into two equal-valued pairs and receive an owned two-pair composite bonus.
- When one selection can be interpreted as different combinations, such as Straight or All-different, the prototype now requires an explicit choice in Possibilities. It no longer auto-picks the higher preview or marks both interpretations active.
- Fixed final-turn income: Collect rewards now pays the same flat experimental unused-dice income as an ordinary turn end. The minimal killing-turn fixture leaves two permanent dice ready and now awards two coins; a newly created breaking die remains ineligible on its arrival turn.
- Soft Landing now grants one shield only for exactly Three of a kind (including a full-house triple); pairs, larger matches, two-pair plays, straights, and All-different grant none.

Guard feedback was too easy to miss below the board. The revised selection shows predicted health damage prominently near Mossback, including `0 · guarded damage`, while preserving the detailed explanation. The prototype's Growth accounting remains attack-only: a Break by itself cannot earn Growth.

## Faster escalation experiment — 2026-09-16

The previous escalation changed the enemy count but never its recipes. Mossback now gains a die after every two completed turns: turn 3 has pair Guard + triple Attack; turn 5 has triple Guard + triple Attack; turn 7 has triple Guard + four-of-a-kind Attack. Intervening turns use all Attack intents. Each increase restarts the pattern. At eleven dice it uses three actions; redistribution can shorten individual matches while increasing threats. The countdown and field notes explain this experimental replacement for the earlier six-turn rule. Production tuning remains undecided.

Controlled Node VM checks of the actual inline model: both scripts parse; matching groups of sizes 2/3/4/5 grant 0/1/0/0 shields; a full house grants one. Forced-survival transitions through turn 17 confirmed cadence, pattern restarts, legal d6 faces, and intent allocations summing to the enemy pool. Turn 3 rejects a pair Break and accepts a triple, rerolling its dice and new d12 while preserving both ordinary rerolls. No permanent test suite was added.

Five seeded Break-only stalling runs used the LCG above: roll unrolled dice; Break the first matching Attack; otherwise reroll all ready dice while attacks remain, then end turn; sacrifice the first eligible permanent die, discarding its last two faces. No attacks, Guard Breaks, or growth. Seeds 1–5 lost on turns 8, 8, 8, 7, 8 with 40, 47, 40, 30, 40 coins respectively. This demonstrates pressure against one simple policy, not an exploit-proof economy or balance validation. Earlier encounter results predate this tuning. Browser/touch behavior was not revalidated in this revision.

Next playtest: deliberately stall for income, then compare with trying to win quickly. Check whether turn-3/5 pressure is readable and exact-triple protection remains useful.

### Follow-up: every-turn escalation

The user requested a faster cadence: gain one die every turn, starting on turn 2. The earlier two-turn observations above are historical. Turn 2 now has five enemy dice, turn 3 six, and turn 8 eleven (three intents). The existing restart-on-gain rule means every turn uses Guard + Attacks. Updated the countdown and field notes. Controlled model transitions through turn 10 confirm one added die per turn and matching recipes using the full enemy pool; both inline scripts parse. This revision has not been browser-playtested or balance-validated.

### Follow-up: Break spends dice and contributes to Growth

Human playtesting identified the self-reinforcing return-and-reroll loop as the income-stalling incentive. Break now spends only the matching subset for the current turn. Those dice cannot attack, reroll, Break again, or earn unused income; they remain eligible for the existing sacrifice rules. Only the newly awarded d12 rolls immediately, without costing an ordinary reroll. Its arrival-turn income exclusion and decay remain unchanged. All surviving spent dice become unrolled next turn.

The user clarified that Growth rewards using dice, including Break. Spent Break dice contribute their normal credit, including double-credit traits. The new d12 also joins the target. Growth can trigger after either action, once per turn; Break-triggered Growth has no pending damage. Upgrade and charge resume play; revival rolls a die back into the ready pool because there is no pending attack to extend. Attack-triggered revival retains its existing extension behavior. These rules supersede all earlier returned-dice and attack-only Growth descriptions in this record.

Controlled inline-model checks passed: matching subset only is spent, unrelated dice retain faces, the d12 rolls, ordinary rerolls remain at two, reused spent dice are rejected, and the opening Break contributes 2/7 Growth. Ending or collecting awards four untouched permanent dice and excludes both spent dice and the new d12. Turn advancement clears expenditure and decays the d12. The revised guided triple still grants a shield through Guard. Mixed attack/Break expenditure triggers Growth; a bonus-credit Break fixture supports charge, upgrade, and revival without damage. Both scripts parse. No browser playthrough or balance claim is made for this revision.

### Final human feedback and prototype closeout

The user reported that balance felt much better for a basic opponent after the Break revision and 512-HP tuning, then requested +1 enemy die every two turns as the final change. This supersedes the every-turn experiment. The label reads `X enemy dice (+1/2 turns)`. Controlled transitions through turn 17 confirmed the final cadence, signature alternation/restarts, correct gain messages, and full-pool intent allocation; both inline scripts parse. The user's favorable feedback preceded this last cadence change, so it is not a claim that the final tuning received another human playthrough. The prototype is concluded at the user's request; existing browser/touch verification limits remain recorded above.
