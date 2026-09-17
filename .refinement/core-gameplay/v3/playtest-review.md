# Post-v2 design interview

Status: interviewing. The v3 prototype is concluded; current findings are in [`.refinement/core-gameplay/v3/FINDINGS.md`](FINDINGS.md). These notes retain historical rounds, with later decisions superseding earlier ones. [`.refinement/core-gameplay/v2/CURRENT-RULES.md`](../v2/CURRENT-RULES.md) describes the historical v2 experiment. The next playable milestone is being defined in [`first-playable-interview.md`](../v4/first-playable-interview.md); no production implementation has begun.

## UX prototype playtest feedback — 2026-09-16

User-confirmed corrections and preferences from hands-on v3 play:

1. Selecting dice that contain multiple exact subsets capable of breaking different enemy intents should enable every corresponding Break button. Activating one Break consumes only its matching subset from the selection.
2. Updated after income-stalling playtests: Break spends its matching subset for the turn. These dice cannot be reused or earn income. Only the newly awarded breaking d12 rolls immediately, without spending an ordinary reroll; other dice keep their faces. Arrival-turn income exclusion and decay remain unchanged.
3. Updated by explicit user correction: Growth rewards using dice during the turn, whether for attacks or Breaks. Both contribute their normal credit. The new breaking die joins the target, and either action can trigger Growth once per turn. Break-triggered Growth has no pending attack; revival returns a rolled, ready die, while charge and upgrade resume play.
4. Dice retain their current board order by default. Sorting is a deliberate button action rather than an automatic reaction to every roll or state change.
5. Four dice showing the same face may be divided into two same-valued pairs and played together. This qualifies as the two-pair composite pattern when its bonus is owned. A full house still requires the pair and triple to have different values.
6. Guarded health damage must be conspicuous. Show the predicted health damage near the opponent, including `0` with a Guard cue when all selected groups will be absorbed; retain the explanatory calculation below the selection.
7. The same dice may satisfy more than one combination definition, such as a full-pool 1–2–3–4 being both Straight and All-different. These are alternative interpretations, not simultaneous overlapping resolutions. The player must explicitly choose which combination to play; no damage, progression, streak, or perks from the unchosen interpretation apply.
8. Collecting rewards after a finishing phase still awards the turn's unused-dice income. Eligible dice left unused on the killing turn must not lose their payout merely because victory replaces the ordinary End turn action. Newly created breaking dice retain their existing first-turn income exclusion.
9. Prototype tuning correction: Soft Landing grants one shield only for exactly Three of a kind, including a full-house triple. Pairs and larger matching groups do not activate it.
10. Final tuning after human playtesting: Mossback has 512 HP and gains one die every two turns, starting on turn 3. This supersedes the intervening every-turn experiment. Added dice enlarge Break matches and eventually add actions; each increase restarts Guard + Attacks, with all Attack intents on intervening turns. The user reported much better balance for a basic opponent before this final cadence change and requested prototype closeout. See [FINDINGS.md](FINDINGS.md) for verification and historical observations; this is not production balance validation.

The user reports that targeting is clear and already likes the joyful visual direction, while observing that the prototype still reads more like a dashboard than a finished game. Initial Break availability may be easy, but this is acceptable for a first opponent. Balance is not rejected by this playtest. These are qualitative reactions, not final art direction or balance approval.

## Approved round 1

The user accepted all six recommendations in the first round.

1. Keep player-first turn resolution and announced enemy intents. Enemy attacks resolve in visible order against one pooled defense. Attacks 8 then 12 consume defense 20 as 8 then 12, granting perfect block on the final attack; defense 21 blocks both without a perfect reward. Earlier independent-shield alternatives are discarded. Combination-match boosts remain to define.
2. Sacrificing a permanent die exhausts it and immediately downgrades it by one size step. Sacrificing a d4 permanently removes it. Revival restores without further downgrade; victory restores exhausted dice at their current downgraded sizes. Bonus-die applicability remains to clarify because v2 treats bonus sacrifice differently.
3. Opponent sacrifice cancels only the lethal group's damage and preserves pre-hit HP. Remaining attack groups still resolve and may force further sacrifices. Example: 10 HP facing 15 then 20 can require two sacrifices. The relationship between opponent sacrifice dice and attack-generating dice remains open.
4. d4 power is zero, but the die still participates normally in combinations and group bonuses. A d4 three paired with a d6 three has base damage 6. All-d4 combinations can deal damage through progression or Charm bonuses. Starting and purchased dice remain d6.
5. Downgrade preserves player-selected printed faces: discarding two faces or selecting the retained faces are equivalent interfaces. A d6 can become a d4 with faces 1,3,5,6; faces remain equally likely. Upgrade face selection and Trick interactions remain open.
6. Recharge grants a universal stored charge, assigned to an owned Trick only when spent. Existing normal-use priority, carryover, and activation-phase restrictions are unchanged.

The requested Charm capacity is 12 distinct stacks; no per-stack copy cap was specified. Die enhancements, synergistic rewards, and risky economic stalling remain design directions with details pending.

## Approved round 2

The user's answers approve Q2–Q5, modify Q1 and Q6–Q7, and propose an escalation mechanism for Q8. This section supersedes the earlier open questions where resolved.

1. Resolve incoming attacks sequentially. Consume committed pooled defense against each attack; immediately before any remaining lethal damage lands, choose and sacrifice a die to cancel that group's damage. Repeat for the next attack as needed. Do not defer sacrifices until the sequence ends. Defense was already built, so sacrificing a participating die does not subtract its contribution from remaining defense. This frozen-defense interpretation was explicitly explained in the response to the user's tentative wording.
2. Defensive matching requires the same combination type AND printed faces. The matching defense boost replaces the old Mirror counterattack. Its arithmetic and correspondence between repeated matching groups remain unresolved.
3. Bonus dice remain disposable: sacrifice permanently removes them, with no downgrade, exhaustion, or revival. They otherwise persist across turns/encounters as before.
4. Opponents sacrifice the same dice they use to form attacks. Their already announced attack sequence stays committed for the current turn; reduced dice availability affects subsequent turns. The opponent's zero-dice condition remains unresolved.
5. Upgrading restores previously discarded faces, choosing which two return when more than two are available. On reaching a size never previously held, add the ordinary new faces (e.g. 7 and 8 on the first d6-to-d8 upgrade). How traits on discarded faces survive remains to clarify.
6. Nudge moves to the next available printed numerical value in the selected direction, skipping gaps: 3 can become 5 when no 4 exists. Echo may copy a face and its effect persists until the encounter ends. Whether Echo edits a specific physical face or applies a die-wide result override, and whether it copies traits, remain unresolved.
7. Traits can attach to individual faces or to the whole die: at most two per face and at most two for the whole die. The earlier one-slot recommendation was not adopted. Whole-die trait persistence through upgrades/downgrades remains the prior design direction; face-trait restoration and application need clarification.
8. Proposed escalation: opponent gains a new die every X turns. No interval, die size, arrival timing, or countdown presentation is yet approved.

## Next decision frontier

- Define "highest possible" fallback combination: fixed type ranking, largest group, offensive damage, or opponent-specific priority; define ties and handling of dice assigned to other successful actions.
- Define legal rolled results when an attempted scripted combination fails, so fallback checks actual faces rather than generating another guaranteed combination.
- UX/UI discussion: target device and inputs, board layout, Break/roll/commit interaction, and visible resolution feedback.

Later dependencies include trait activation and stacking, enemy combination generation, Echo interactions with discard/upgrade, rewards and synergy experiments, and a final agreed behavior review before implementation.

## UX interview — round 7: growth bonuses and attack order, 2026-09-15

1. Accept a per-turn growth counter where bonus credit reduces the number of dice required to attack. A new breaking die increases the requirement while growth is unclaimed; earned growth stays earned for the turn. Sources may include a Charm, a die trait that makes the die fill two slots, or other future bonuses. Distinguish starting bonus credit from additional credit when a particular die is committed; exact bonus catalogue, stacking, and edge cases remain unspecified.
2. The user observes that lowest-value-first seems best against Guard, and accepts manually defining the order. Manual ordering of constituent groups is supported. Assistant proposes lowest-damage-first as a convenience against Guard, with manual override because effects can change the preferred order; this automatic default is a recommendation, not yet approved. Groups played together still resolve separately and qualify jointly for the appropriate owned composite bonus.
3. A growth revival during the finishing phase may roll once and join the pending attack. This is an explicit exception to the no-further-rolls rule; ordinary rolls and Breaks remain unavailable.

The core interaction direction is ready for a shared-understanding check and a scoped visual/interaction prototype proposal. Production rules still need unresolved enemy-generation and effect-specific details; none are silently settled by this UX interview.

## UX interview — round 6: growth interruption and simultaneous patterns, 2026-09-15

1. Growth remains once per turn and is earned by committing all usable dice to attacks, including breaking dice. The user proposes a visible per-turn meter/counter and bonuses that prefill slots, allowing growth without using every die. The presentation and exact prefill arithmetic remain proposals to settle.
2. Correction to the prior assistant recommendation: growth occurs at commitment, BEFORE the qualifying attack resolves. Pause resolution for the growth choice; a revived die rolls and can join the pending attack before damage lands. This replaces retroactively extending an already resolved attack. Finishing-phase revival cannot be assumed to override the approved no-further-rolls rule; the precise exception or retained restriction remains to clarify.
3. Composite-pattern bonuses require constituent groups to be played together in one action. Two pairs can be played together or separately, but an owned two-pair bonus only activates when they are played together. Reject tracking separate attacks across the turn to assemble a full house or other composite bonus. The user suggests a visual cue and asks whether leniency would be preferable; assistant recommends retaining the explicit together-in-one-action rule.

Remaining questions: representation and arithmetic of growth prefill; ordering constituent groups within one attack action; whether finishing-phase growth allows a revival roll. No playable implementation changed.

## UX interview — round 5: finishing phase and action chains, 2026-09-15

The user accepts both recommendations:

1. A killing attack enters a finishing phase. Enemy intents deactivate; the player can make further attacks using already rolled dice, then press Collect rewards. No further rolls or Breaks are allowed. Excess damage from the killing attack and all subsequent finishing attacks contributes to Overflow. This supersedes the previous requirement that the full finishing sequence be committed before the killing attack. Trick eligibility and growth/revival timing during this phase are not yet settled.
2. While the opponent lives, attacks and Breaks can alternate: attack with one group, Break an intent with another, roll the returned dice together with eligible unrolled dice and the new breaking die, then attack again. Dice spent attacking remain spent. Remaining dice retain their available actions and existing limits; this does not grant additional ordinary rerolls.

Remaining immediate-resolution dependencies: growth eligibility/timing and revival behavior; special patterns across separately resolved attacks; effect eligibility in the finishing phase. No gameplay implementation changed.

## UX interview — round 4: immediate attacks, 2026-09-15

1. Drag selected dice onto an opponent's intent dice to Break that intent; drag onto the opponent to attack. Selecting dice and using Attack or Break icons provides equivalent actions without dragging.
2. The user explicitly confirms that an attack immediately decreases opponent health and applies its effects, and the player can continue playing remaining dice afterward. This supersedes preparing the entire attack sequence before resolution. The order of individual attacks now determines resolution order.
3. Finishing-turn behavior and eligibility for additional Overflow attacks remain unresolved. The prior prohibition on adding attacks after full-sequence commitment cannot simply be carried over to this new interaction model. Do not infer permission for further rolls, Breaks, or Tricks after a killing attack.

Dependent rules to reconcile before a playable implementation: post-kill actions and Overflow; growth timing and full-pool commitment; revival extension of an already resolved attack; composite-pattern recognition across immediate attacks; availability of rerolls/Breaks after attacking. Earlier rules remain historical context where immediate resolution makes them incompatible.

## UX interview — round 3, 2026-09-15

1. The user says dragging should be immediate, like adding the attack, represented by a sword or a die with a sword. The attack action's icon is settled; whether "immediate" means dealing damage immediately or immediately adding to the committed sequence still needs explicit clarification. Do not silently change full-sequence commitment or Overflow behavior.
2. Matching enemy intents also offer a Break button when matching dice are selected, alongside drag-and-drop.
3. Accept total damage with `(base | progression | streak)` breakdown, labels on inspection, explicit additional damage modifiers outside those three components, and separately labeled non-damage perks. Totals must include all applicable modifiers.
4. Accept portrait as the primary phone layout and a wide desktop layout, both with opponent above dice. On phones the combination panel becomes a compact area above the dice. Phone landscape support will be evaluated after testing this composition.
5. Accept replacing The Velvet House as the overall setting with a joyful, simple adventure through distinct biomes; a softly illustrated world with dimensional animated dice is the chosen visual direction. The traveler's identity and quest remain open. Suggested meadow, forest, coastline, and snowy-pass environments are visual examples, not a finalized content catalogue.

Immediate clarification: sword action execution versus attack-sequence allocation. Dependent decisions about turn commitment and finishing sequences wait for this answer. No playable implementation changed.

## UX interview — round 2, 2026-09-15

Confirmed user direction:

1. Break by dragging selected dice directly onto the matching enemy intent.
2. Accept ascending rolled-face ordering, with equal values consistently ordered by die power and die size/traits visible.
3. Every listed combination shows its total damage and a parenthesized breakdown in the order `(base | progression | streak)`. Presentation of damage modifiers from other sources still needs clarification.
4. Support dragging/dropping to attack or committing dice with a button. Whether this stages a group or resolves it immediately remains unresolved; preserve the existing full-sequence commitment rule unless explicitly changed.
5. Manual selection highlights its matching combination in the list. A visual clue indicates when adding another die could form a further combination, e.g. a selected pair with a third matching die available. The earlier proposal for two separate suggestion sections is not adopted.
6. Accept grouping equivalent physical-dice choices under one expandable combination entry, initially showing the highest-damage choice; expansion reveals alternatives and manual selection remains available.
7. The user pictures the opponent at the top and dice at the bottom. Landscape often feels better to them, but portrait may fit this composition better. Orientation support has not been finalized.
8. Reject the proposed occult-table and theatrical-casino visual directions. Prefer something joyful and simple, with different biomes along an adventure. A traveler with a quest is a tentative narrative idea, not a settled premise. The existing Velvet House setting in CONTEXT.md now conflicts with this proposed direction and needs explicit resolution before replacement.

Open UX frontier: attack staging versus resolution and drop targets; touch/button alternative for Break; complete damage accounting; mobile orientation scope; replacement of the previous setting. No gameplay or UI implementation changed.

## UX interview — round 1, 2026-09-15

Confirmed user direction:

1. Target both desktop and mobile. Start on desktop, but account for mobile interactions and layout from the beginning to avoid substantial redesign later.
2. Arrange dice in order after rolling. The sorting criterion is not yet specified.
3. Display all possible combinations at the side. Hovering a combination highlights its participating dice; clicking selects those dice. Manually selecting dice displays the possible combinations using them. Whether these must use exactly the selection or may include additional dice remains open.
4. The user wants an attractive presentation and is interested in a mixture of 2D and 3D animation, possibly 2.5D. No particular art direction or rendering technology is selected.

Next UX decisions: sorting and die identity; selecting versus allocating combinations to ordered attacks; exact-selection versus completion suggestions; handling multiple physical dice with the same value; touch preview; mobile orientation; visual direction. These are questions, not approved implementation choices. The runnable artifact remains v2.

## Approved round 11 and requested UX handoff

1. Each Random signature step has its own opponent-specific weighted action choices, constrained by available dice. Selected actions and exact faces are revealed before the player rolls. Percentages remain tuning.
2. A change in available enemy dice count RESTARTS the signature pattern, rather than continuing at the same position. The user gives a splitting-slime analogy as intent; no external-game factual assertion is needed to implement this rule. Already announced actions remain committed under the earlier accepted rule; the next generation uses the restarted pattern, and escalation before generation can restart immediately.
3. A failed intended combination can still produce an action: if the actual rolled dice form a valid combination, the opponent uses the "highest possible" one. This supersedes the strict rule that a failed attempt always yields no action or cannot reuse its assigned dice. Only a failure with no valid fallback is an opening. The ranking of "highest," tie-breaking, and treatment of already-used dice remain unresolved.
4. Unused enemy dice do nothing by default; special opponent abilities can give them a use.
5. The user asks through ask-someone-else when UX/UI design will be discussed, and explicitly requests handoff files in `.agents/handoffs/`: split the old root HANDOFF.md into its two historical documents and add a third for this session.

### Workflow recommendation, not a new implementation request

Begin interaction/UX design now with the agreed post-v2 loop: how the player reads enemy actions, performs a Break, rolls returned and new dice, builds ordered combinations, sees perk effects, commits growth, and resolves sacrifice/Overflow. A logic prototype tests those interactions; a separate UI-branch prototype can compare a few structurally different layouts and visual directions. Both stay in the existing in-project prototype area. Detailed visual polish can follow hands-on feedback.

Use ask-someone-else's prototype detour before the eventual production specification/tickets/implementation route. The user has requested advice and handoff, not construction of a new UI or a production build in this turn. The interview has not received a final shared-understanding review. Capture remaining mechanical ambiguities as questions or explicit prototype assumptions instead of reopening settled rules or silently inventing answers.

## Approved round 10: signature patterns with random steps

1. Each opponent has its own signature sequence, including fixed steps and explicit random steps. Fixed steps may specify combination types and multi-action outcomes with partial failure. The user example is: pair Attack → pair Guard → Random → Attack with one or two pairs (one can fail) → Guard. The repeated "4" in the example is treated as a numbering typo, giving five steps.
2. Failure consumes the current sequence step; it is not retried or postponed.
3. The signature pattern changes according to the opponent's available dice count, not merely the numerical damage of a fixed recipe. Exactly how sequence position maps across pattern versions remains open.
4. This supersedes the recommendation to defer all random combination variants until later: random steps are part of the intended signature model now. Each opponent defines its own specificity; the sample sequence is illustrative, not a mandated universal cycle or finished opponent catalogue.

Proposed next clarifications: each random step draws from an opponent-specific weighted list of legal action plans; changing dice-count tiers continues the current cycle position rather than restarting; dice assigned to a failed action do not generate unused-die benefits, while deliberately unassigned dice may activate that opponent's stated ability. These are recommendations, not yet accepted rules.

## Round 9: intent-first enemy design

### Confirmed

- Failure is an opening: no actions and no unused-die benefits on the failed turn.
- Uses for deliberately unused dice are opponent-specific abilities, not a universal enemy resource.
- Escalation adds a standard d6 at the start of turns 6,12,18,... before generating/revealing that turn's actions, with a visible countdown.
- Guard blocks one incoming attack, rather than mitigating a numerical damage amount.

### User direction and pending recommendation

The user prefers determining intent first (Attack or Guard, with additional categories later), following an opponent-specific pattern such as Attack → Guard → Attack. They are considering predictable combinations as well and explicitly ask for a reasoned recommendation. The previous random whole-turn table was not approved.

Assistant recommendation: a fixed learnable intent cycle, with a signature combination recipe per step, legal randomized printed faces, and optional opponent-specific failure chance. Start the experiment with fixed recipes; weighted combination variants can later add variety within a step without randomizing the fundamental intent rhythm. Reveal the current exact dice/actions and forthcoming intent rhythm.

Design rationale: the cycle supports planning income, protection, and finishing turns; changing exact faces keeps Break tactical. Predictable recipes let customized dice, Echo, and exact-combination perks reward opponent knowledge. With no player HP and one sacrifice per unprotected group, larger enemy damage numbers do not increase the direct hit cost. Escalation must affect independent action count, difficulty of matching a Break, or an explicit enemy ability to create pressure.

Recommended but unapproved: failure consumes the current scheduled step; it does not retry or postpone it. Added dice unlock stronger legal recipes at visible pool-size thresholds. Numerical odds, recipes, thresholds, and opponent catalogue remain provisional.

## Approved round 8 and opponent-generation proposal

1. Applicable broad and exact combination perks activate together. Each acquisition adds its effect. Enhanced versions are defined per perk rather than by a universal multiplier.
2. Breaking dice automatically shrink their standard face sets at each turn's end, including their arrival turn, without a face-selection menu. Survivors carry into the next encounter at their current size; shops cause no decay. Permanent dice retain face selection on downgrade.
3. Breaking dice count toward full-pool offense for growth and qualify for unused income beginning on the turn after their creation.
4. Echo copies numerical value only, leaving the target face's traits intact. The user notes that a future different Trick could copy a trait; that Trick is not currently specified. The previously recommended rule that temporary Echo edits expire at encounter end and cannot be made permanent through size changes remains the design direction.
5. Opponents roll their dice, but the user proposes opponent-specific probabilities of particular combinations, followed by random selection of legal numerical faces. This deliberately differs from uniformly rolling each physical die and accepting whatever pattern emerges.
6. Opponents may fail and produce no action; unused enemy dice might also have uses. The exact failure model and unused-die effects are open.

### Assistant proposal for the next round (not approved)

Use opponent-specific weighted whole-turn plans, each specifying disjoint groups and their action roles, then generate faces legally supported by the current dice. Include an explicit no-action failure probability, separate from plan feasibility. Filter impossible successful plans and redistribute successful probability among the remaining plans; if no plan is possible, take no action. This preserves a designed failure chance instead of making unavailable combinations silently add failures.

Illustrative four-die opponent only: 45% one pair attacks; 25% one pair guards; 20% two pairs attack; 10% no action. These numbers and actions are candidate tuning, not agreed rules or measured probabilities. Unallocated dice do not automatically create additional actions even if their faces happen to match.

## Approved round 7 and exact combination perks

1. For the next prototype, Overflow grants an in-run reward choice that may include a permanent die, collected after combat. Persistent currency and bonuses between runs remain a planned possibility and are deferred from the current prototype.
2. Overflow credit uses raw excess damage. Numerical level thresholds remain tuning. Carryover of leftover level progress and multi-level gains are recommended behavior but not separately confirmed by the user's "Raw excess" response.
3. With no usable dice, End turn remains available. Scheduled effects resolve at their usual times, enemy actions and escalation continue, and turns are not automatically skipped. No player HP or zero-pool auto-defeat is added.
4. Shields stack; each absorbs one incoming attack. Unused shields expire at turn's end unless a perk explicitly changes that. The user accepted this recommendation.
5. Newly acquired perks can be assigned broadly to a combination type or narrowly to exact faces for a stronger version, e.g. pairs generally versus a pair of twos specifically. How much stronger, repeated acquisitions, and interactions between broad and exact copies remain to clarify.
6. A full-house effect comes from an enabling Charm or other bonus and applies on top of the triple/pair groups' own damage and perks. It does not replace the constituent effects. The actual effect catalogue is still deferred.

All decisions remain design documentation; no playable implementation has changed.

## Approved round 6 and reward alternatives

1. Overflow counts the full committed finishing sequence. Against 20 HP, attacks for 30 then 40 yield 50 Overflow, including damage after the killing group. The user explicitly wants this overkill behavior. Further actions cannot be added after commitment; cancelled damage was recommended to contribute nothing, consistent with sacrifice cancelling the entire group's damage.
2. The Overflow meter spans the whole run. The user confirmed scope; raw-versus-normalized credit, numerical thresholds, and multiple-level/remainder behavior were not separately specified.
3. Reward options remain alternatives: a die; a choice of reward; and/or currency spent outside a run to grant permanent bonuses affecting runs. No particular reward schedule, currency, persistence implementation, or metaprogression scope is approved.
4. Breaking dice downgrade once every turn. This accepts the turn-based decay cadence; automatic face selection and encounter carryover were not separately resolved by the brief response.
5. Resolving a combination deals its damage AND applies its perk. A protection perk does not require giving up that group's attack damage.
6. Zero usable dice does NOT immediately cause defeat, whether or not breaking dice remain. Defeat occurs on a subsequent unprotected hit when no sacrifice is available. Losing the last die through sacrifice or expiry is not independently terminal. Future damage-over-time or other delayed effects might still win the encounter; these are reasons to allow continuation, not approved effect implementations.

The previous recommendation to lose when the last breaking die expires is superseded. Player HP remains absent. The prototype is still unchanged pending the completed interview.

## Approved round 5 and Overflow addition

This section overrides earlier alternatives where they conflict.

1. Adopt one independent temporary d12 breaking die per Break. Multiple breaking dice coexist; they decay through d10,d8,d6,d4 before dismissal and cannot be sacrificed. Precise decay timing, automatic face removal, and encounter carryover still need decisions.
2. A Break roll includes every currently unrolled die, including the dice returned by Break and the new reward. Already rolled dice remain on the board with their results and cannot join this roll for free. The prior normal-reroll-free Break roll remains accepted; the user corrected its eligibility restriction, not its cost.
3. Keep dice-based player survival, add no player HP, and replace numerical defensive mitigation with combination-granted powers such as absorbing one incoming attack. Uncancelled and unabsorbed attacks require sacrifice. Exact protection duration, activation, and stacking are pending.
4. Combination perks are acquired, with some innate perks supplied by the character. Perks may also target combinations of combinations, such as unlockable full-house or two-pair effects. The user deferred detailed catalogue decisions ("We'll see"); no full-house/two-pair effect or activation model is approved yet.
5. Add Overflow: damage exceeding the defeated opponent's health fills a leveling reward bar, granting rewards as it levels. This is intended to reward players who maximize damage. How subsequent committed groups contribute, meter lifetime, thresholds, normalization, and rewards are unresolved.

The runnable v2 experiment remains unchanged. Its numerical defense, persistent bonus dice, and lack of Overflow are historical implementation behavior, not the newly agreed design.

## Round 4 answers and new alternatives

### Settled

- Break matches the full printed dice faces of one enemy action, regardless of powers, and cancels that action without dealing damage. The user accepted the unified replacement of the earlier special block/break mechanics. Numerical ordinary blocking was then reopened by the player's new combination-power proposal below.
- The PLAYER'S matching dice return to the pool ready to roll, together with the newly earned breaking die in the same turn. The previous next-turn reward recommendation was rejected. Clarify roll-button timing, other eligible dice, and normal reroll cost rather than assuming an automatic reroll.
- A 666 combination will enable devil pacts in a future 2.0.0 version, explicitly NOT in 1.0.0. No pact mechanics are specified or authorized for the current scope.

### Breaking-die alternatives (choice pending)

- Previous design: grant a persistent d6 or upgrade an existing bonus die; it can be sacrificed under the earlier rules.
- New proposal: each Break grants its own d12 (power 4), downgrading every turn through d10, d8, d6, d4 before dismissal. Multiple breaking dice can coexist. These dice cannot be sacrificed.
- The user asks for a preference; the assistant recommends the new temporary design for immediate rewards and a distinction between attack resources and survival resources. This recommendation is not yet a user decision.
- Dependent details: when decay occurs, automatic versus chosen discarded faces, encounter carryover, survival with only breaking dice, and interaction with growth, income, and other modifiers.

### Player survival and combination powers (proposed)

- Player health has NOT been approved. The user points out that dice already function as player health and is reconsidering the recommendation to add HP.
- Proposed direction: numerical values serve attack damage; combinations can activate powers such as a shield that absorbs one hit, replacing value-based shield mitigation.
- Combination perks could enhance or unlock these effects. Availability, acquisition, dice consumption, activation timing, and interaction with damage/progression are unresolved.
- The assistant recommends retaining dice-based survival while evaluating this power-based defense, before introducing player HP. Await user decision.

## Round 3 answers and reopened combat direction

The user proposed a simpler unified Break instead of answering the previous defense-boost arithmetic question. Do not treat the old special-defense rules as final while this replacement is under discussion.

### Settled clarifications

- Echo temporarily changes the target's currently showing physical face for the rest of the encounter: [1,2,3,4,5,6] showing 2 can become [1,5,3,4,5,6]. It does not force every roll to the copied value. Copying traits was not explicitly answered.
- Only retained faces keep their traits after downgrade. Traits on discarded faces do not return when their numerical faces are restored by upgrading.
- Ordinary opponents do not sacrifice. Only certain special opponents use sacrifice to avert lethal damage; additional sacrifice-triggered powers are a possible future design space. The previously recommended universal enemy zero-dice defeat rule was not accepted.
- Enemy die-gain escalation occurs on turns 6,12,18,... rather than 4,7,10,... Other details of the proposed d6/countdown/before-intent presentation have not been explicitly confirmed.

### Proposed replacement: Break

- Match an opponent's dice to cancel its corresponding action, whether attack or block.
- Break itself deals no damage. Dice used for it reroll; whose dice and when they become available again need explicit confirmation.
- Earn a "breaking die" reward, following the previous bonus-die progression for both attack and block cancellation. Timing and naming remain unsettled.
- Clarify replacement of perfect block, defensive-match boost, perfect/nearly-perfect guard breaks, stun, vulnerability, and the old Mirror counter (already removed in round 2).

### Reopened player survival

The user is considering player health so that sacrifice could support different character playstyles. This is a proposal, not yet approval to replace the current every-hit-is-lethal model. Character-specific sacrifice access, timing, and nonlethal uses depend on that decision.

## Previous round 2 frontier (resolved where stated above)

- Player sacrifice count and timing across multiple unblocked attack groups; effect on already committed actions.
- Exact combination-match defense boost and whether it replaces the old Mirror counter mechanic.
- Whether bonus dice use the new exhaustion/downgrade lifecycle or retain disposable sacrifice.
- Whether opponent sacrifice dice also power its future attacks.
- Restoring or adding faces when upgrading a customized die.
- Nudge/Echo eligibility when printed face sets have gaps.
- Whether enhancements are die traits, and initial per-die capacity.
- Visible opponent escalation against economic stalling; magnitude versus attack count depends on multi-hit sacrifice resolution.

Reward catalogue research follows these foundations; no reward or escalation numbers are approved.

## Original brainstorming (historical; approved round 1 overrides conflicts)

- Starting and purchased dice remain d6. Add d4 at power 0 through downgrade; it participates in combinations without its own damage contribution.
- Recharge should provide a charge for any Trick; whether this is a transferable charge or a choice of recipient remains unresolved.
- Consider choosing which faces survive a downgrade.
- Opponents may sacrifice dice to avoid lethal damage; any unblocked player damage is lethal and requires sacrifice to nullify it.
- Move downgrade from revival to sacrifice, creating a persistent run cost. Availability after sacrifice and d4's lower boundary remain unresolved.
- Combat must be turn based. Clarify what changes relative to v2's player-first turns with announced enemy intents.
- Several defense alternatives were considered and then withdrawn. Latest preference: pooled blocking consumed by successive attacks; an exact remainder against the final attack grants perfect block. Matching an attack's combination gives a defensive boost. Boost mechanics, Mirror identity, and sacrifice timing/count remain unresolved.
- Add die enhancements alongside Charms and Tricks. The existing glossary has `Die trait`; settle whether these name the same concept before changing terminology.
- Proposed Charm capacity: 12 distinct stacks, replacing 20. No new per-stack copy cap was specified.
- Rewards should emphasize synergies, drawing inspiration from Balatro Jokers and similar games. Concrete reward research/catalogue is pending the combat foundations.
- Economic stalling can be a valid risky strategy; the opponent might escalate after several turns. Trigger, visibility, and form of escalation remain open.

## First decision frontier

1. Turn structure and pooled attack/block sequence.
2. Sacrifice lifecycle, persistent downgrade, and the d4 floor.
3. Opponent lethal-hit cancellation and remaining queued damage.
4. Whether zero power removes only the die's powered contribution or also suppresses group bonuses.
5. Whether downgrade preserves chosen printed faces, implying customizable face sets rather than standard 1–N dice.
6. Whether Recharge creates a universal stored charge or assigns a charge to a selected owned Trick.

Dependent rounds: per-volley sacrifice count/timing, partial-match defense bonus and Mirror reward, custom-face upgrade/Trick behavior, die-enhancement vocabulary and effects, synergistic reward experiments, and visible anti-stalling pressure.

No gameplay changes are authorized by merely collecting these alternatives. Record settled terminology in [`CONTEXT.md`](../../../CONTEXT.md) as decisions crystallize; keep behavior and tuning here and in the rules document when approved.
