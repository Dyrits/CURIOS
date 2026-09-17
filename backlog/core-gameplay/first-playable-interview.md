# First playable adventure — design interview

Status: confirmed; V4 prototype authorized and implemented on `prototype/adventure-v4`. Builds on the concluded v3 experiment and its human feedback. This document records the agreed prototype scope and historical interview rounds; it is not a production spec. Later rounds and playtest revisions supersede earlier alternatives.

Sources: [v3 interview](playtest-review-v3.md), [prototype findings](../../prototypes/curios/FINDINGS-v3.md), and the root glossary. The earlier spec's first-playable scope is historical input to this interview, not automatically the scope of the next build.

## Current agreed scope

- Finishing permits spending the turn's remaining rerolls on ready dice, through Reroll selected or Reroll all. It does not reset the reroll allowance or return spent dice; fresh ordinary rolls and Break remain unavailable. This later playtest revision supersedes the earlier blanket finishing-roll restriction.
- A game-like adventure prototype in one illustrated biome: five regular encounters then a boss, along a sequential path marked with six die faces. Two opponent choices at each regular stage, and a shop after each regular encounter.
- Start with four d6s, Nudge, and Soft Landing. Use the current direct-action combat, immediate resolution, ordered Guard, dice-based survival, sacrifice, upgrades, and temporary breaking-die decay.
- Break spends its matching subset for the turn, earning Growth credit but no unused income. Only the new d12 rolls immediately and joins the Growth target. Per the September 17 revision, that new die earns income on arrival if unused, and an available breaking die may be sacrificed by destroying it outright, even after spending it.
- Growth occurs at most once per turn through attacks or Breaks plus applicable credit. Attack-triggered revival rolls a die that may join the pending attack; Nudge/Echo may modify that revived die while committed dice remain fixed. Break-triggered revival restores a die only for the next turn, with no immediate roll, play, or income.
- Guard cancels one group's damage according to resolution order, including any attached damage bonus, but non-damage perks activate. Composite bonus damage attaches to the last group. All-different requires the full usable turn pool, including already spent dice.
- Every victory pays a previewed coin bounty. Each opponent has one individually tuned Overflow threshold and a specific previewed prize; Overflow resets between fights. The boss's threshold grants a victory distinction. No run-wide reward levels or three-option reward selection.
- Increasing per-die unused income (1, 2, 3, … on consecutive eligible unused turns), with visible coin payout cues. Break/attack expenditure resets the die's unused sequence; counters reset between encounters. Retain the existing bank.
- Six additive, stackable Charms: Soft Landing, Companion Knot, Twin Masks, Procession, Prismatic Lens, Patient Patron. Nudge and Echo are the two Tricks, usable during finishing with remaining uses or universal charges; Echo may use a spent die's visible value as its source. No face traits or die traits in this milestone.
- Shop: three randomized offers from permanent d6s, Charms, and unowned Echo. Purchases remove slots for that visit; refresh remaining slots for 2, 3, 4, … coins, resetting next shop. Upgrades and bank are separate services.
- Four recurring opponents with stronger later variants, plus one boss. Signatures contain fixed and explicit random steps; printed values vary. Escalation is opponent-specific and previewed. Generate legal actions directly; failure/fallback and reacting to the player's roll are deferred.
- UI: real-world d4/d6/d8/d10/d12 shapes, readable face and ×0–×4 power, visible income cue, illustrated battlefield, contextual damage/intent/Growth information, collapsible Possibilities (may stay open on desktop), optional diagnostics, and a six-face biome route. Keep desktop and phone portrait usable.
- Numerical tuning and exact signature recipes within these identities are delegated for documented prototype iteration. No production build, persistent metaprogression, or full reward catalogue is implied.

## Approved round 1

1. Revival after Break-triggered Growth rolls the revived permanent die and returns it ready for normal play. Revival during an attack instead extends the pending committed attack under the existing restrictions.
2. Guard cancels a scoring group's damage, but its combination perks still activate. Three of a kind played into Guard therefore still grants Soft Landing's shield.
3. Each die should show its rolled face prominently and an explicit smaller ×0–×4 power label. Distinct shapes or frames distinguish die sizes; colour reinforces the distinction but is not the only cue. This is approved design direction, not a completed visual implementation.
4. The next milestone is a short playable adventure with several encounters, rewards, a shop, and a final opponent. The purpose is to assess whether acquiring and developing dice makes successive encounters interesting. Exact content and run length remain open.

## Approved round 2

1. The adventure has five regular encounters followed by a boss. The six stages are represented by the faces of a die; face six represents the boss. Route branching, exact representation, and shop cadence are not yet confirmed.
2. Start with four d6s, Nudge, and Soft Landing. This replaces the proposed six-die start for the milestone.
3. Retain increasing payouts for consecutive unused turns, rather than the prototype's flat income. Each die needs a visible cue showing its increased coin payout. The existing rule is one, two, three, … coins on successive eligible unused turns, resetting on use and between encounters; newly created breaking dice remain ineligible on arrival.
4. Each Overflow level grants a choice of three rewards, potentially including permanent dice or Charms. Keep leftover Overflow toward the next level, grant one choice per earned level even when several levels are earned together, and claim rewards after combat before shopping. Concrete rewards and thresholds remain open.

## Round 3 — confirmed scope and reopened rewards

1. Confirmed: one biome, sequential faces 1–6, two opponent choices at each regular stage (1–5), and one fixed boss at six. The die represents progression rather than randomly selecting stages.
2. Confirmed: shop after each regular encounter, including before the boss; claim combat rewards before shopping.
3. Confirmed: Overflow rewards can offer permanent dice and Charms; shops additionally offer upgrades and Tricks. Start with a small catalogue supporting matching groups, straights, All-different, and income.
4. The user proposed that defeating an opponent may itself grant a reward, and requested a comparison with Balatro's round payouts. Guaranteed victory rewards are not yet decided.
5. Overflow scope is reopened: the user is choosing between opponent-specific rewards for excess damage and run-wide progression, leaning toward opponent-specific rewards. The earlier run-wide carryover and per-level payout decisions are conditional on this unresolved choice. Do not treat the preference as a final decision. The proposed final-boss summary-only treatment was not approved.

## Approved round 4 — victory bounty and opponent-specific Overflow

1. Every defeated opponent grants a guaranteed coin bounty, even with zero Overflow. Show the bounty before the player chooses the encounter. Unused-die income is additional.
2. Overflow unlocks a special reward tied to the defeated opponent. Show the reward and required Overflow before combat; reset Overflow between encounters. This replaces the run-wide meter and carryover. The earlier per-level, three-choice reward structure is not automatically retained: threshold count and fixed-versus-choice rewards are the next decisions.
3. This is a design decision for the next playable adventure. The concluded v3 artifact still uses its historical reward preview; it has not been changed by this interview.

## Approved round 5 — reward structure and dice shapes

1. Each opponent has exactly one Overflow threshold, not multiple reward tiers.
2. Its specific reward is revealed before selecting the encounter. Reaching the threshold grants that prize rather than a post-combat choice among three. This supersedes round 2's three-option level rewards.
3. For this prototype milestone, meeting the final boss's Overflow threshold grants a special victory distinction on the results screen, rather than an item with no remaining encounter in which to use it. Persistent unlocks remain deferred.
4. Each die size uses its corresponding real-world die shape: tetrahedral d4, cubic d6, octahedral d8, ten-sided trapezohedral d10, and dodecahedral d12. This refines round 1's shape-or-frame proposal into distinct physical shapes, while retaining a prominent rolled value and explicit ×0–×4 power label. Colour may reinforce the distinction.
5. The user describes this next adventure as a prototype. Treat its six-encounter scope as a playable design experiment; do not infer production implementation authorization from earlier milestone terminology.

## Round 6 — thresholds, All-different, and revival correction

1. Each opponent has its own tuned Overflow threshold rather than a universal percentage of health.
2. The user answered no to scoring All-different from the remaining ready dice after a Break. Retain the full usable turn-pool requirement, including spent dice; leftover dice alone do not qualify.
3. The user corrected revival: a revived die is rolled and played only to join the last pending attack; when Break triggers revival, it is not played. This supersedes round 1's ready-for-normal-play behavior after Break. Clarify whether Break-triggered revival restores the die but leaves it unavailable until next turn, or whether revival is unavailable as a choice without a pending attack. Do not infer an immediate ready die or settle income eligibility before this distinction is answered.
4. The v3 artifact still returns a ready die after Break-triggered revival. This discrepancy is recorded for the next prototype; the concluded artifact has not been changed during the interview.

## Approved round 7 — deferred revival after Break

1. Break-triggered Growth may choose Revival. It restores the exhausted permanent die without another downgrade, but the die remains unavailable until next turn: no immediate roll, play, or income.
2. Attack-triggered revival retains its immediate roll and pending-attack extension. Neither form returns a die to unrestricted normal play during the current turn.
3. This resolves round 6's ambiguity and supersedes round 1's ready-die rule. The next prototype must implement deferred availability after Break; the concluded v3 artifact remains unchanged.

## Approved round 8 — ordered Guard and largest fallback

1. Composite bonus damage attaches to the last group resolved. One shield/Guard blocks one attack, so chosen resolution order determines which group's damage, including any attached composite bonus, is cancelled. Non-damage combination perks still activate as previously agreed.
2. When an enemy falls back from its planned combination, choose the legal combination involving the most dice in its actual roll. Numerical damage is not the criterion, because enemy attacks have no relevant numerical damage value in this model. This replaces the proposed opponent-specific ranking.
3. Ties between equally large combinations, the dice eligible for fallback across multiple actions, and whether fallback preserves the failed action's Attack/Guard category remain to clarify. The user's answer establishes the largest-group criterion without silently settling those details.

## Round 9 — proposal to simplify enemy generation

1. If equal-sized enemy combinations need a tie-break, the user prefers the combination least similar to the player's rolled dice, making Break harder, rather than random selection. A precise similarity metric and timing are not settled. Current enemy intents are revealed before the initial player roll, so applying this preference would require resolving that timing conflict.
2. The user questioned the complexity of random failure and proposed not considering failure for now. Proposed simplification for confirmation: each opponent's signature directly produces its intended legal actions and displayed faces, using its current dice count, without failed attempts or fallback. Keep escalation-driven recipe changes and reveal intents before the player rolls.
3. No answer was given on allowed fallback types. Suspend fallback tie-breaks, allocation, and type questions while deciding whether fallback is in scope at all; do not interpret the omission as approval.
4. If the simplification is confirmed, rounds 8–9's fallback preferences become deferred design notes rather than requirements for this adventure prototype. Opponents must not retroactively change revealed intents in response to player rolls.

## Approved round 10 — signature-controlled randomness

1. Enemy behavior follows an opponent-specific signature containing fixed combination steps and occasional explicit random steps. Randomness belongs to the pattern; it is not a failed attempt followed by fallback.
2. Printed face values may differ between occurrences of the same combination. A scripted pair is still a pair even when its values change from 2–2 to 5–5.
3. For this prototype, generate legal intended actions directly, respecting the opponent's current dice count and disjoint allocation across actions. Keep enemy intents revealed before the player rolls, with no reactive changes after that roll. Failed-attempt and fallback rules are deferred; the proposed comparison against player faces is therefore also deferred.
4. The exact fixed steps, random-step alternatives, probabilities, and dice-count-dependent recipe variants belong to the opponent catalogue. This carries forward the earlier signature-pattern direction without introducing a universal failure system.

## Approved round 11 — focused content and game presentation

1. The adventure prototype starts with six Charms and two Tricks, Nudge and Echo, alongside ordinary dice and upgrades. Face traits and die traits are deferred from this milestone; their broader design remains recorded for later work.
2. The user additionally requires a UI that looks more like a game. This extends the next prototype beyond model exploration: preserve the joyful illustrated biome direction and real-world dice shapes, but replace v3's dashboard-like presentation with a game-oriented interface.
3. Proposed presentation details, not yet confirmed: emphasize the battlefield and dice; make the combination helper contextual/collapsible; move model state and journal to optional inspection; represent the six-stage route as a path of die-face markers. Preserve readable power, income, damage, intents, and available actions.

## Approved round 12 — combat layout and adventure path

1. The battlefield and dice are the main combat focus. Possibilities is a collapsible helper rather than an obligatory permanent sidebar. The user notes that it is not especially space-consuming on desktop; allow it to remain visible on roomy desktop layouts rather than unnecessarily hiding useful assistance.
2. Keep enemy intents, selected-action damage, Growth, and coin payouts readily visible. Move journal and detailed model state behind optional inspection.
3. Present the six stages as a path through the biome marked with die faces one through six. Selecting the next regular stage reveals two opponents, their bounties, and their Overflow prizes; face six leads to the boss.

## Approved round 13 — small roster and individual escalation

1. Use a recurring roster of four regular opponents plus one boss, with stronger variants later in the adventure, rather than ten distinct regular opponents. Each has a recognizable signature and reward.
2. Escalation cadence varies by opponent and is visible before combat. Mossback retains +1 die every two turns as its current prototype baseline; do not impose this cadence universally.

## Approved round 14 — six Charms, stacking, and finishing Tricks

1. Approved prototype catalogue (per-copy baseline values; tuning remains provisional):

| Charm | Baseline effect |
| --- | --- |
| Soft Landing | Exactly Three of a kind grants one shield; starting Charm. |
| Companion Knot | Two pairs in one attack gain +8 damage; a full house gains +12. |
| Twin Masks | Pairs deal +4 damage. |
| Procession | Straights deal +10 damage. |
| Prismatic Lens | All-different deals +6 damage after its multiplier. |
| Patient Patron | Each eligible unused die earns one additional coin. |

2. Duplicate Charms must stack to improve their effects, using the existing shared Charm stack rather than separate inventory slots. Exact per-copy scaling remains to confirm; do not infer an unapproved cap or multiplicative scaling.
3. Nudge and Echo may modify remaining ready dice during the finishing phase, using their ordinary remaining encounter uses or stored universal charges. These manipulations neither reroll dice nor make spent dice available again. The user explicitly sees no reason to prohibit this use.

## Approved round 15 — additive Charm stacks

1. Each additional copy of one of the six prototype Charms adds its full baseline effect again. Two Soft Landings grant two shields per exact triple; two Companion Knots give +16 for two pairs or +24 for a full house; two Twin Masks give +8 pair damage; two Patient Patrons add two coins per eligible unused die. Procession and Prismatic Lens scale in the same additive way.
2. Copies occupy one shared Charm stack/inventory slot, and the UI displays the combined effect. No separate upgrade rule or new per-stack cap was introduced.

## Approved round 16 — Echo sources and revival manipulation

1. Echo may copy a spent die's visible value, including one spent on an attack or Break. The source supplies a value without being used again; normally the target must be ready. Echo never reactivates a spent die.
2. During attack-triggered revival, Nudge or Echo may modify the newly revived die before the player chooses whether it joins the pending attack, spending an ordinary remaining use or a stored charge. Already committed attack dice remain fixed.
3. Revival after Break remains unavailable until next turn, with no immediate roll or Trick target.

## Approved round 17 — shop offers and refreshes

1. Each shop presents three randomized offers drawn from permanent d6s, Charms, and Echo. Purchased offers disappear for that visit. Owned Charm types remain eligible because copies stack; exclude Echo once owned.
2. Die upgrades are a separate service, and the existing bank remains accessible alongside them.
3. Refreshing the remaining offer slots costs 2 coins initially, then 3, 4, … within that visit; reset the refresh price at the next shop. These are approved starting tuning values. A refresh replaces only unpurchased offers rather than reopening bought slots.

## Approved round 18 — roster and delegated tuning

| Opponent | Combat identity | Overflow prize |
| --- | --- | --- |
| Mossback | Balanced Attack/Guard pattern | Soft Landing |
| Brambleguard | More defensive, slower escalation | Permanent d6 |
| Twinbud | Multiple smaller attacks | Companion Knot |
| Prismoth | Straights and occasional random combination steps | Prismatic Lens |
| Meadow boss | Combines these patterns across a longer signature | Victory distinction |

1. The user approved this starting roster. Later variants become harder while retaining recognizable behavior. Remaining Charms are available through shops.
2. The user delegated remaining numerical values and adjustment through model playtests, preserving agreed rules and documenting tuning changes. Starting economy: 8 coins; permanent d6 8 coins; upgrade 4 coins; Echo 6 coins; Charms around 5–8 coins. Opponent health, bounties, Overflow targets, and random-step probabilities are adjustable prototype values.
3. Next step is final shared-understanding confirmation, then the adventure prototype workflow. No new gameplay decision is needed merely to choose a delegated tuning value.

## Existing decisions carried into the interview

- Browser-based, desktop-first presentation with phone portrait accounted for; joyful illustrated biomes and dimensional dice.
- Break spends only matching dice, which earn Growth credit but no unused income. Only the new d12 rolls immediately; it joins the Growth target and retains its first-turn income exclusion and decay.
- Starting and purchased ordinary dice are d6. Start with four d6s, Nudge, and Soft Landing.
- Overflow means raw excess damage and now unlocks opponent-specific rewards with no cross-encounter carryover. Rewards may include permanent dice and Charms. Between-run progression and 666 pacts are deferred.
- Mossback's 512 HP and +1 die every two turns are the final prototype tuning, not a universal opponent schedule.

## Design tree and current frontier

- Adventure: five regular encounters then boss, represented by sequential die faces; two opponent choices per regular stage; shop after every regular fight. Four recurring regular opponents plus one boss, with stronger later variants and individual escalation cadences → concrete signatures, rewards, and boss behavior.
- Starting kit: four d6s, Nudge, Soft Landing → early encounter tuning and reward availability. Mossback's prototype used six dice, so its 512 HP is not proven tuning for this starting kit.
- Economy: increasing consecutive-unused income, with visible per-die coin payout; three shop offers, separate upgrades/bank, and refresh costs 2, 3, 4, … per visit → remaining initial prices and bounty tuning. Revival after Break grants no income that turn.
- Rewards: guaranteed victory bounty plus one individually tuned opponent-specific Overflow threshold and fixed previewed prize; boss threshold grants a victory distinction → concrete values and opponent prize assignments. Six-Charm catalogue and additive stacking approved in rounds 14–15. Run-wide levels, carryover, and three-option rewards are superseded.
- Combat: All-different requires the full usable turn pool including spent dice; revival after Break is deferred until next turn; composite damage attaches to the last resolved group. Enemy signatures contain fixed and explicit random steps with variable printed values; failure/fallback is deferred. Define concrete opponent recipes and random-step alternatives in the catalogue. Restore-face chooser rules already exist in the v3 interview and need carrying into the next artifact.
- Presentation: explicit power label and real-world polyhedral shape for each die size; battlefield-first layout with collapsible Possibilities (roomy desktop may keep it visible), optional diagnostics, and a six-face biome path. Rendering approach and touch validation remain future work.
- Content scope: round 14's six Charms, Nudge and Echo (also usable during finishing), ordinary dice and upgrades; face traits and die traits deferred.

No ADR proposed: these are currently reversible gameplay and scope decisions. The user confirmed the scope and requested V4. Concrete tuning, signature recipes within the approved roster, rendering details, and validation are prototype work. Do not create production implementation tickets from this experiment without a later decision.

## September 17 — V4 playtest revision

The user reports that balance feels good so far; retain the current V4 tuning while collecting further remarks. Newly created breaking dice now earn unused income on their arrival turn. Available breaking dice can also be sacrificed instead of permanent dice, destroying them immediately with no downgrade or exhaustion. This supersedes every arrival-income exclusion above; spent Break inputs still earn no income. See [V4 findings](../../prototypes/curios/FINDINGS-v4.md) for implementation, verification limits, and design concerns.
