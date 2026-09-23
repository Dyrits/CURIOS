# Curios V5 encounter experiment

Prepared 2026-09-23 on `prototype/encounter-v5`.
The runnable artifact is [curios.v5.prototype.html](../../../prototypes/curios/curios.v5.prototype.html).
The question and primary rules are in [BRIEF.md](BRIEF.md).

## What is playable

V5 is a single offline HTML file with a pure in-memory model and a browser shell.
It has five regular encounters followed by the Meadow Keeper, two revealed opponent choices at each regular stage, five-offer shops, and an adjustable numerical setup.
The player rolls, uses up to two rerolls and owned Tricks, allocates exact-face Breaks, chooses a scoring plan, and commits the hand once.
The plan list selects the best projected arrangement for each distinct set of combination types and also offers idle income.
The selection shows each die’s face × power contribution and the group’s base multiplier before streak, progression, or acquired effects.
Commitment locks the hand and resolves score, Nullify, protection, and income.
Unblocked Threats ask for a die during turn-end resolution, before Momentum, temporary die decay, and the choice to stay or leave.
The result card shows Value and Force sources and the resulting score.
The browser includes six guided fixtures for dormant faces, Double Take, Clean Break, a Nullify decoy, staying after clearing, and shop face development.
The field notes expose physical faces, dormant traits, progression, streaks, the Break counter, queued rewards, Aegis, and Trick prices after each action.

V5 includes 12 Charms, 6 die traits, and 6 face traits whose triggers fit the new model.
Four designed Tricks use their existing coin ladder and four available slots because the two-slot proposal has not been approved.
Unreviewed catalogue effects are omitted, including the traits still written against sacrifice or exhaustion.
The V4 artifact remains a historical experiment under the old encounter model.

## Experimental choices

| Lever | V5 default |
| --- | ---: |
| Starting permanent pool | Four d6s |
| Starting coins | 10 |
| Score threshold scale | 1.2× |
| Break counter threshold | 4 |
| Starting breaking die | d12 |
| Shop upgrade | 4 coins |
| Permanent d6 offer | 8 coins |
| First shop refresh | 2 coins |

The four regular opponent baselines use clearing lines from 130 to 150 and prize lines from 215 to 245 before stage scaling.
The boss baseline is 650 to clear and 950 for the distinction.
The current default multiplies both thresholds, including stage additions, by 1.2 and rounds to integers.
Later regular stages add 65 to the clearing line and 91 to the prize line per stage.
Prismoth is the provisional regular opponent with quality escalation and a freeze Hex; its dice stop upgrading at d12.
The Meadow Keeper has quantity escalation and a two-die freeze Hex.
The user can change starting dice, coins, score line scale, escalation cadence, Break threshold, Momentum treatment of temporary dice, and journey seed from field notes.
These values and assignments are prototype controls, not settled design decisions.

The settled rules leave some interactions open, so V5 makes them visible as assumptions.
Breaking dice count both toward and as Momentum credit by default, with a toggle to exclude them from both.
Double Take's extra pairs read pair scoring bonuses and advance the pair track once, while the four physical dice each count once for Momentum, traits, shields, and income.
Nullify cancels the quartet and its attached extra pair scores together.
Group shields resolve before intents even when Nullify later cancels that group's score.
Aftercare grants Aegis after the first non-Broken Threat unless Rainy Day replaces that Threat's downgrade.
Hex freezes the largest permanent dice with active showing faces because opponent-specific target rules remain open.
An empty pool loses before Momentum can revive a die or a queued breaking die can arrive.

## Verification and observations

Both inline scripts parse in Node.
Controlled execution of the actual guided callbacks completed all six walkthroughs and rendered their state views.
In the dormant-face fixture, a Threat changed a d8 to d6 by deactivating physical faces 1 and 2; Momentum restored those same faces and Bright on face 1.
In the Double Take fixture, the four-of-a-kind floor was 96 and its two extra pair scores brought the turn to 144.
The original Clean Break fixture produced two queued dice and changed counter 3 to 1; the user rejected this stacking behavior in the feedback below, and it has been replaced.
In the Nullify fixture, the 160-floor quartet was canceled and the 16-floor pair scored 256 after staged Improvisation effects.
The stay fixture crossed the 130 clearing line at 185 score, then allowed the next turn and escalation.
The shop fixture bought Bright for a physical face, upgraded its die, reserved Double Take, and preserved that offer through a refresh.

The Chrome browser rendered the opening map, opponent cards, dice, field notes, and guided controls.
I clicked the dormant-face walkthrough through downgrade and reactivation and saw the d8 return with Bright on its original physical face.
The initial browser check confirmed the original stacking behavior before the user's correction below.
In free play, a rolled five-die straight showed a 20 Value by 10 Force floor, scored 200, crossed the 130 clearing line, and opened the stay-or-leave choice.
Leaving awarded the eight-coin bounty and opened a shop with three equipment offers and dedicated die-trait and face-trait offers.
The full six-encounter journey, touch interaction, balance, and large-pool plan generation have not been playtested.

## User feedback and follow-up, 2026-09-23

The user reported a d4 rolling a 6, questioned Nullify's target, and did not expect unlimited extra turns to pursue Overflow.
The user explicitly rejected stacking Clean Break and counter rewards: a Clean Break must not increase the counter.
They also asked for more play and written findings rather than an unsolicited handoff.
Their subsequent explicit instruction was to edit the existing handoff.

### Confirmed revision: exclusive Clean Break reward

A Clean Break now awards one deferred die and leaves the existing counter unchanged.
The model, guided text, glossary, settled model, and specification draft reflect this decision.
A reproduction using the actual model failed before the change with two queued rewards and counter 1, then passed with one Clean Break reward and counter 3.
Additional controlled cases confirmed that a partial Break turn still awards the counter die on crossing the threshold, a one-intent Clean Break preserves the counter, and zero Breaks or zero revealed intents grant no Clean Break reward.
The revised reward has been checked in the model; it has not yet been clicked through to arrival in Chrome.

### Diagnosis of the other reports

The d4 result follows ADR-0001: a d6 deactivates its lowest faces 1 and 2, leaving active values 3, 4, 5, and 6.
A controlled downgrade reproduced that face set and subsequently rolled 5 on the d4.
This is consistent with the recorded face-preserving rule, but the ordinary die card does not show its active face set, so the player's surprise is understandable.
Showing active faces on each die was proposed but has not been implemented or accepted as the answer to this feedback.

The user's screenshot replays exactly in the model.
Its first quartet has floor 16 × 7 = 112 and a final score of 196 including Double Take; the other has floor 24 × 12 = 288 and a final score of 480.
Nullify cancels the second group under both highest-floor and highest-final-score rules, so this screenshot does not distinguish those alternatives or demonstrate an incorrect target.
Round 15 of the interview explicitly chose the highest floor, before bonuses, to allow a decoy and make the target predictable before commitment.
The user is reconsidering that rule; no replacement has been decided.

Rounds 12 and 13 explicitly allowed continuing under escalation without a turn limit.
V5 implements that rule even after the prize line, which the user now questions.
The assistant proposed automatic collection after resolving the turn that reaches the prize line, but the user has not accepted it.
Prismoth's experimental quality escalation also stops at d12; an indefinitely increasing threat is therefore not established for that opponent.

### Additional Chrome play, default tuning and seed 1234

I started a fresh ordinary journey against Mossback using the default tuning and seed 1234.
On turn 1, I rerolled the singleton 3 into a 2, committed four 2s plus a pair of 5s, and scored 104.
The Threat shrank die 1 to d4; using all six dice earned Momentum, which immediately restored it to d6.
On turn 2, a pair of 3s and triple of 5s scored 125 after progression and streak, reaching 229 against the 215 prize line.
Soft Landing's shield absorbed Nullify, and the pool still contained six d6s.
The turn also earned one idle coin, taking the balance to 11.
I selected another turn after reaching the prize line and rolled the third hand, confirming that continued play is available.
Play stopped before committing turn 3 when the user requested the handoff edit.

This one observed opening reached the prize before any escalation and ended with no lasting pool loss.
It supports investigating whether the opening line and cadence are too forgiving; it does not establish a win rate or prove infinite safe farming.

## What to learn next

The turn-limit question is resolved by the later feedback below.
Nullify targeting and retained high-valued faces after downgrade remain open.
The recommendations were highest final score, ending at the prize line, and retaining faces with clearer labels; none is an approved change.

Play the free route through several encounters and compare leaving at the clearing line with staying for the prize.
Check whether four starting dice and the current line and cadence values create a useful challenge across a full journey.
Try the Double Take and Clean Break guides, then judge whether their rewards feel proportionate to the risk and the Break counter.
Decide the open Momentum treatment of breaking dice and whether Double Take's extra pair scores should advance the pair track.
Confirm or change the prototype's Hex targeting, shield timing, and Aftercare interaction before treating those details as rules.
The remaining catalogue and all tuning still need a separate decision pass.

## Follow-up revision: four dice and one Overflow turn

The user requested four starting dice, a single optional turn after reaching the goal to pursue Overflow, restored dice sorting, direct Break allocation when matching dice exist, and a clearer shop.
These changes are implemented in V5 and supersede the unlimited continuation behavior described in the historical observations above.
The older settled-model document still records unlimited continuation and has not been republished.

The clearing line is labelled Goal and the prize line is labelled Overflow during an encounter.
Before the goal, Next turn remains available.
After the goal, Overflow offers exactly one extra turn if the prize line has not already been reached.
After that turn, the player can collect but cannot continue the encounter.
Reaching the prize line on the goal-reaching turn also leaves only collection.
Momentum still resolves before collection, and the opponent acts during the extra turn.
The model rejects repeated Overflow actions and attempts to bypass the limit through Next turn.
Each new encounter resets the allowance.

New journeys default to four d6s.
Other tuning remains experimental, and reducing the opening pool has not yet established a balanced journey.
V3 had face sorting; V5 omitted its control.
V5 now offers original order, ascending face value, and descending size without changing die identities or selections.

An intent with an available exact match offers Allocate Break and lists the die IDs it will reserve.
It chooses the lowest-power matching dice first, with die ID as a tie-breaker.
Manual selection remains available for choosing different copies, and already allocated dice cannot be reused.

The shop identifies Charms, Tricks, new dice, die traits, and face traits separately.
Trait offers name their selected die and physical face, and the target panel shows existing traits.
An offer already attached to that target is disabled.
The upgrade service and offers have separate headings.

Both scripts parse, and all six guided callbacks execute and generate their views in Node.
Controlled model checks cover the default pool, the goal transition, the one-turn allowance, blocked continuation, collection, allowance reset at the next encounter, and direct allocation without reusing dice.
Generated shop markup includes the selected trait recipient.
Browser security policy blocked navigation to the local HTML file, so this revision has no browser layout or interaction verification.
A complete journey and the difficulty of the four-die opening still need playtesting.

## Follow-up revision: choose Threat targets at turn end

The user requested that the die taking a Threat be selected at the end of the turn.
V5 now commits the scoring hand first and pauses on each unblocked Threat to ask which permanent die takes it.
There is no Threat target selector while building the hand and no automatic target.
Each target button states the resulting size or removal for a d4.
Broken Threats and Threats absorbed by shields, Aegis, or the selected Rainy Day protection need no target choice.

Intents still resolve in their displayed order.
After choosing a die, its downgrade applies immediately and the next unblocked Threat asks again using the surviving pool.
A later Hex therefore sees the sizes left by earlier Threat choices.
Momentum, collection, and further turns stay unavailable until all intents resolve.
Score and income are awarded once on commitment, and temporary dice decay once after intent resolution.
An empty pool still loses before Momentum.

The dormant-face, Double Take, and stay-or-leave guides include the new target-choice step.
Controlled execution verified deferred downgrade, repeated Threats on the same die, removal and invalid-target rejection, blocked actions during selection, Aegis, Rainy Day, Aftercare protection, Hex ordering, empty-pool loss, Clean Break, and all six guided views.
Both inline scripts parse and the diff passes whitespace checks.
Browser visual verification remains blocked by the local-file navigation policy reported above.

## Follow-up revision: protection, power visibility, and difficulty

The user renamed shields to protection.
V5 now uses protection in its effect descriptions, commitment summary, resolution trace, and model field names.
Aegis remains separately named and retains its existing behavior.
Historical versions and earlier specification documents still contain the old vocabulary.

All four Tricks now explain their action and required targets during play, in collection details, and in shop offers.
Nudge moves to an adjacent active value, which need not differ numerically by one.
Echo and Exchange change showing physical face values for the encounter.
Whistle shifts every face in an unallocated intent by one within the opponent die range.

Die colour now follows base power.
Power 0 is grey, 1 green, 2 blue, 3 purple, and 4 orange.
Breaking dice use the same palette as permanent dice and have a dashed border plus an explicit Breaking badge.
The cards keep numeric power labels and a colour legend.
Rarity / power sorting orders dice from highest to lowest power, retaining die ID as a stable tie-breaker.
Size sorting remains available; it currently produces the same order because power derives solely from size.

The user judged Prismoth perhaps the best-balanced opponent because it is harder to Break, and requested higher target scores.
This is playtest feedback, not a measured balance result.
The prototype now defaults to a 1.2 score scale, increasing both the goal and Overflow thresholds by 20% for every opponent.
The amount is an assistant-selected experiment, not a user-specified number.
For example, the opening Mossback thresholds are now 156 and 258, and the Keeper thresholds are 780 and 1140.
The existing tuning control can restore 1.0 or try another scale.

Both scripts parse and all six guided scenarios execute and generate their views.
Controlled checks verified the new score scale, descriptions for all Tricks, shop description output, the five power palettes, equal colours for permanent and breaking dice of the same power, the Breaking badge, rarity ordering, and protection behavior.
The previous Threat-selection checks also passed.
No browser visual check or full journey was completed; the browser's local-file restriction remains the verification limit.

### Design concerns and proposed effects to investigate next

The user's main concern is that die weakening as the losing mechanism may snowball in both directions.
A strong pool may keep earning Momentum and grow faster than Threats weaken it; a weakened pool may score less, spend longer under escalation, and lose still more power.
These are plausible feedback loops to measure, not demonstrated causes or a settled replacement for the loss condition.
Distinguish permanent dice shrinking from Threats from the automatic decay of temporary breaking dice when investigating.
Earlier play showed Momentum immediately reversing a Threat, but the old six-die observation does not establish the balance of the new four-die, higher-target setup.

The user proposed a charm: "Each die rolling 4 or less gets +2 power this turn."
This proposal is recorded but not implemented.
Clarify whether the final showing value determines eligibility or any qualifying roll activates the effect for the rest of the turn.
Also decide whether Nudge and Echo affect eligibility, how copies stack, whether temporary dice qualify, and whether colours/sorting follow base or temporarily increased power.
Under retained-face downgrade, a small die can show values above 4.
The proposed trigger therefore rewards low results on any size die and does not reliably support every small die.
A size-based alternative could support d4/d6 dice directly, but that is an assistant suggestion, not an approved replacement.
Weathered, Empty Chair, and Momentum already offer some support; measure their availability and effectiveness before adding several overlapping effects.

The user also proposed a boss die trait: when the die would be destroyed, reroll it and obtain a die with the rolled power, mapping 1 to d6, 2 to d8, 3 to d10, and 4 to d12.
This proposal is recorded but not implemented.
Confirm whether "boss die trait" means a boss reward attached to a player die; the prototype does not currently model persistent individual opponent dice with traits.
The proposed mapping requires a fresh ordinary 1–4 roll, or another explicit mapping, because a retained-face d4 may show values above 4.
Define whether the trait is consumed, limited per encounter, or repeatable, and whether the renewed die retains its other traits and physical faces.
An unlimited repeatable version could prevent removal indefinitely and amplify the same positive snowball the user is concerned about.
Do not silently implement a use limit or trait-consumption rule as if the user chose it.

The next playtest should compare at least two full journeys, tracking pool count, total base power, score per turn, Momentum upgrades, removals, and turns spent before the goal.
Compare Prismoth's harder exact matches with quantity opponents and check whether a higher score threshold makes weakening more punishing.
Nullify's target rule and the retained-face presentation question from the previous handoff remain open.

## All-different includes dice allocated to Breaks

The user clarified that All-different requires distinct showing values across the whole active pool, including dice allocated to Breaks.
V5 incorrectly tested only the remaining unallocated dice.
The screenshot reproduces this with values 4, 2, 1, 4, 7, 4 and dice #1 and #4 reserved for a Break.
The remaining 2, 1, 7, 4 were distinct, but the whole pool contained three 4s.
The eligibility check now uses all active dice; the scoring group still contains only the unallocated dice.
Removed dice remain outside the check, and temporary breaking dice remain inside it.

The screenshot's Force arithmetic was correct for that invalid group.
Dice #2, #3, #5, and #6 contribute four bodies plus powers 1, 1, 3, and 4, totaling 13 Force.
Their face values total 14, yielding a floor of 182.
The invalid combination is now absent from the plan list and is rejected if submitted directly.

A deterministic execution of the actual model reproduced the screenshot failure before the fix and passed afterward.
Checks also cover a minimal allocated duplicate pair, a globally distinct pool with allocated dice, and exclusion of removed dice.
This is a local correction after the latest handoff; that handoff remains unchanged.

## Confirmed revision: restore V4 scoring with per-turn streaks

The user explicitly chose V4 scoring after comparing it with Value × Force, then confirmed retaining the newer per-turn streak timing.
This supersedes the former Value × Force formula in V5 and in the earlier scoring redesign.
The old redesign was labelled approved in the September 20 summaries, but the interview ledger did not preserve an explicit acceptance of that exact formula.
The present decision is explicit.

Each die contributes (showing face × die power + individual bonuses) × individual multipliers.
Let P be the sum of those contributions, n the group's size, k the number of preceding consecutive scored turns of that type, and G its accumulated progression.
Before other group effects, matching groups and straights score P × n + P × k + G.
All-different scores P × 2^k + G.
Its first use has multiplier ×1, then ×2, ×4, ×8, and so on.
A turn without a surviving scored All-different group resets its streak.
Streaks remain independent by type, advance once per turn, and reset between encounters.
Several pairs in the same turn advance the pair streak once.
Nullified groups do not advance tracks unless another surviving group scores that type.
Exact-face streak doubling remains removed.

V4 progression amounts are restored on the per-turn clock.
Matching groups and straights gain their group size once per scored turn; All-different gains one.
Progression remains additive after the multiplier, persists between encounters, and starts affecting later turns.
Existing Studious and Etched bonuses still add their per-die progression credit.
Double Take reads the pair track for its additional pair scores and advances it only once that turn.

A d4 has zero base contribution again; the proposed 1 + power alternative was not adopted.
The all-active-dice eligibility rule for All-different remains.
Dice allocated to Breaks affect eligibility but supply no scoring contribution.
Floor now means raw powered sum × group size for matches and straights, or raw powered sum for All-different, excluding streak, progression, and equipment.
Nullify still targets that highest floor.

The commitment preview and result breakdown now show face × power for each die, powered sum, multipliers, and additive progression.
The Double Take guide now scores 48 + 12 + 12 = 72.
The Nullify guide cancels the quartet with floor 80 and leaves the enhanced pair scoring 68.
Earlier numerical observations in this file describe the superseded formula.

### Catalogue conversions awaiting review

Bright, Weathered, and Tempered now add to the individual die contribution before its individual multiplier.
Improvisation now multiplies only the targeted die's contribution, as under the earlier individual-scoring model.
Metronome increases the effective streak used by its group; for All-different this affects the exponent.
Polished Edges, Empty Chair, and Working Capital were phrased in Force and have provisional conversions to additive group-multiplier bonuses.
Their numerical increments remain 1 per rerolled die per copy, 2 per removed permanent die per copy, and 1 per complete 10 coins per copy, respectively.
Those conversions keep the prototype playable but are not separately approved catalogue designs.
Review their interactions with exponential All-different rather than treating their conversion as settled.

The four-die opening, protection, Threat target timing, single Overflow turn, colours, and rarity sorting remain.
The assistant-selected 1.2 score scale also remains experimental; it was chosen before restoring V4 scoring and now needs reconsideration.
No claim is made that the new scoring and old targets are balanced.

### Verification and next session

Controlled execution verified the base pair score of 12, mixed-power straight score of 88, zero base contribution for d4s, individual bonuses and Improvisation, normal streak scores 12/20/28, and All-different scores 13/27/54/107 including progression.
It verified streak reset, progression persistence, two pairs advancing tracks only once, Nullify breaking the canceled type's streak, full-pool All-different eligibility, and Double Take's separate quartet/pair progression.
Both scripts parse, all six guided scenarios execute and generate views without undefined or NaN output, and whitespace checks pass.
Browser visual verification and full-journey balance testing remain outstanding.

The user requested that the next session focus on refining the catalogue and gameplay elements from these findings using grill-with-documentation.
Use that skill's grilling and domain-modeling components to work through the open decisions and update the glossary as terminology settles.
Keep rounds small and concrete, consistent with the user's earlier request for fewer questions per round.
Start with the provisional scoring-effect conversions, weakening and recovery, and score targets, then the low-roll charm and destruction-triggered boss trait.
The user requested an in-place update to the existing handoff, not a new handoff file.
