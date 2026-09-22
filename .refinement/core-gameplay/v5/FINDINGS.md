# Curios V5 encounter experiment

Prepared 2026-09-23 on `prototype/encounter-v5`.
The runnable artifact is [curios.v5.prototype.html](../../../prototypes/curios/curios.v5.prototype.html).
The question and primary rules are in [BRIEF.md](BRIEF.md).

## What is playable

V5 is a single offline HTML file with a pure in-memory model and a browser shell.
It has five regular encounters followed by the Meadow Keeper, two revealed opponent choices at each regular stage, five-offer shops, and an adjustable numerical setup.
The player rolls, uses up to two rerolls and owned Tricks, allocates exact-face Breaks, chooses a scoring plan, and commits the hand once.
The plan list selects the best projected arrangement for each distinct set of combination types and also offers idle income.
The selection shows each group's face Value and body-plus-power Force before acquired effects.
Commitment resolves score, Nullify, Threat, Hex, protection, income, Momentum, temporary die decay, and the choice to stay or leave.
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
| Starting permanent pool | Six d6s |
| Starting coins | 10 |
| Break counter threshold | 4 |
| Starting breaking die | d12 |
| Shop upgrade | 4 coins |
| Permanent d6 offer | 8 coins |
| First shop refresh | 2 coins |

The four regular opponent baselines use clearing lines from 130 to 150 and prize lines from 215 to 245 before stage scaling.
The boss uses 650 to clear and 950 for the distinction.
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
In the Clean Break fixture, two Breaks starting from counter 3 produced two queued dice, reset the counter to 1, and raised the active pool from four to six on the following turn.
In the Nullify fixture, the 160-floor quartet was canceled and the 16-floor pair scored 256 after staged Improvisation effects.
The stay fixture crossed the 130 clearing line at 185 score, then allowed the next turn and escalation.
The shop fixture bought Bright for a physical face, upgraded its die, reserved Double Take, and preserved that offer through a refresh.

The Chrome browser rendered the opening map, opponent cards, dice, field notes, and guided controls.
I clicked the dormant-face walkthrough through downgrade and reactivation and saw the d8 return with Bright on its original physical face.
I clicked the Clean Break walkthrough through commitment and saw the counter at 1 of 4 with two dice queued for the next turn.
In free play, a rolled five-die straight showed a 20 Value by 10 Force floor, scored 200, crossed the 130 clearing line, and opened the stay-or-leave choice.
Leaving awarded the eight-coin bounty and opened a shop with three equipment offers and dedicated die-trait and face-trait offers.
The full six-encounter journey, touch interaction, balance, and large-pool plan generation have not been playtested.

## What to learn next

Play the free route through several encounters and compare leaving at the clearing line with staying for the prize.
Check whether six starting dice and the current line and cadence values create a real choice rather than routinely clearing on the first turn.
Try the Double Take and Clean Break guides, then judge whether their rewards feel proportionate to the risk and the Break counter.
Decide the open Momentum treatment of breaking dice and whether Double Take's extra pair scores should advance the pair track.
Confirm or change the prototype's Hex targeting, shield timing, and Aftercare interaction before treating those details as rules.
The remaining catalogue and all tuning still need a separate decision pass.
