# Human review after the first prototype

Started: 2026-09-14. Updated: 2026-09-15. Status: revised prototype implemented; awaiting human playtest.

This is the chronological interview record and retains superseded alternatives. For the current experiment, read the [consolidated v2 rules](../../prototypes/curios/CURRENT-RULES.md), [runnable v2 prototype](../../prototypes/curios/curios.v2.prototype.html), and [v2 findings](../../prototypes/curios/FINDINGS-v2.md). The earlier [spec](specifications.md) and [v1 findings](../../prototypes/curios/FINDINGS.md) preserve the original design.

## 2026-09-15: exponential all-different streak confirmed

- All-different now uses exponential streak scaling, replacing the earlier linear sum × rank formula.
- First resolution has no preceding streak and uses ×1. Consecutive resolutions use ×2, ×4, ×8, ×16, and onward.
- Damage = sum of offensive effective values × 2^k + existing all-different progression, where k is the number of preceding consecutive all-different resolutions. Progression still increases by +1 after each use.
- The first resolution therefore has k = 0; it must not begin at ×2. Progression is added separately, not multiplied by the exponential factor.
- This change applies to offensive all-different. Other combinations retain their existing scoring rules, and defense remains base-only.
- The proposed prototype comparison should cover singleton, small, and large pools. The assistant recommended no additional exact-face repetition doubling for all-different; the user explicitly confirmed the exponential sequence, not a separate new exact-face bonus.

## Previous confirmations: income counters and removal of singleton mitigation

- Unused-die income counters reset between encounters.
- Usable bonus dice qualify for unused-die income as well as permanent dice.
- The user removes single-die mitigation: singletons no longer reduce the opponent's incoming ATTACK. The user explicitly corrected “defense” to “attack.” Leftover singletons remain unused and earn money rather than contributing defensive value.
- Combination blocking is compared against the original incoming attack value; there is no preceding single-die reduction. Prior examples using a mitigating single to achieve a perfect block are superseded.
- The user explicitly confirmed that an entire one-die pool still qualifies for offensive all-different. It is a scoring combination, not an unused leftover; the same die cannot both resolve that combination and receive unused-die income for the turn.

## Previous direction: unused dice replace printed-one payouts

- The user removes money payouts from the printed value one. One remains a numerical face for combinations.
- The new proposed payout is $1 multiplied by the number of consecutive turns a die has remained unused. Under a per-die interpretation, successive unused turns pay $1, $2, $3, etc. each turn, rather than a flat $1.
- Clarify “unused”: whether it means no offensive combination, defensive combination, or mitigation; rolling/manipulating versus allocating; and eligibility for exhausted, just-revived, and bonus dice.
- Counter reset when used, encounter-boundary behavior, and payout timing remain to be settled. The former offensive-one payout rule is superseded, not an additional income source.
- This creates a proposed third use for available dice: offense, defense, or growing income. Leaving dice unused also prevents the existing full-pool offensive growth qualification. Bank rules are unchanged.

## Previous confirmation: stored Trick charges

- Growth recharge grants one stored extra charge attached to the chosen Trick.
- Stored charges carry between encounters until consumed. They do not permanently increase the Trick's normal per-encounter allowance.
- Normal encounter uses are consumed before stored charges, preserving unspent stored charges.
- Charges can only be activated during the Trick's normal activation phase; receiving a charge during growth does not reopen that phase.
- This replaces encounter-expiring extra charges and resolves the duration question below.

## Previous discussion: Trick timing confirmed; charge duration reopened

- The user confirms a newly granted charge cannot be used during growth because this is not a phase in which Tricks may be activated. Recharge changes available uses, not activation timing.
- Charge duration is reopened. The user considers a permanent increase potentially too strong, but questions whether an encounter-only use competes with upgrading or reviving. Its value depends on the available Tricks.
- Current encounter-only behavior remains the last selected version pending a replacement decision. Neither a permanent increase nor a consumable charge carried across encounters has been approved.

## Previous decision: third growth option — Trick charge

- Growth has three standing options: upgrade a permanent die, revive a permanent die with the agreed downgrade, or grant +1 use to a Trick for the current encounter.
- Trick recharge is an always-available category of growth choice, not merely a fallback for a fully upgraded pool. The cash fallback proposal is rejected.
- Extra uses are encounter-scoped. This explicitly extends the earlier once-per-encounter baseline for Tricks rather than changing their ordinary initial allowance.
- The user retains the current bank and offensive printed-one payout rules, while noting that the role of ones may be reconsidered later.
- Clarify whether the newly granted use can affect this turn after offensive commitment or is first usable next turn. The existing commitment rule fixes original dice faces and offensive allocations.

## Previous confirmations: guard lifecycle, upgrades, sacrifice, and money

- Guard expires at the end of its Guard turn; a subsequent Guard action creates a new intact shield. Stun consumes the next scheduled opponent action rather than postponing it.
- Growth can upgrade active OR exhausted permanent dice. Upgrading an exhausted d6 to d8 makes it eligible for a later growth revival back to d6. Upgrading a participating active die affects its current outgoing attack.
- A just-revived die can be selected to absorb an unblocked hit, becoming exhausted again while retaining the downgrade. This is not defensive allocation. If not selected, it remains available next turn even if its roll did not extend the attack.
- Normal money payouts apply only to offensive combinations containing a printed one: $1 per participating die, unaffected by offensive power. Defensive combinations and mitigating singles pay nothing.
- The user asks for another growth option when the permanent pool is fully available and upgraded to d12. This reward is not settled. A cash fallback is under consideration; amount and whether it is available only when upgrade/revival are unavailable require a decision.

## Previous confirmations: attack-only revival extension

- On qualifying full-pool offensive commitment, growth may revive a permanent die by downgrading it one step, then roll it immediately once.
- Existing committed dice keep their faces and offensive allocations. The revived die may extend an existing offensive combination, but cannot redirect committed dice or start a new defense allocation.
- The revived die CANNOT defend or mitigate that turn. The player explicitly narrowed the earlier attack-or-defense proposal to attack extension only.
- The revived die receives no normal reroll. An otherwise available Trick may manipulate it under the Trick's normal use limits.
- If it does not extend a committed combination, it leaves the existing plan unchanged. Original full-pool validity is retained: the additional die cannot invalidate a previously legal all-different combination.
- Only the final extended group scores and advances progression/streak. A pair extended to a triple scores as a triple once; the earlier pair is not resolved separately.
- Growth remains one reward per turn; extending the plan does not trigger a second growth reward.
- Whether a just-revived die may be chosen to absorb the incoming unblocked hit has not been explicitly answered since revival gained an immediate roll. Attack-only allocation does not automatically settle sacrifice eligibility.

## Previous confirmations: guard depletion and reopened revival roll

- Guard absorbs ordinary damage cumulatively; overshoot reaches opponent life. Example: guard 10, attacks 8 then 5 → guard breaks and 3 damage reaches life.
- Perfect and nearly perfect breaks compare one combination against the original intact guard. Once guard has taken damage, neither special break can be earned by matching its remainder.
- Visual intent for a future UI: show the intact shield, then a visibly damaged shield after any guard damage, communicating that a perfect break is no longer available. This is design direction, not a request to implement presentation now.
- Mirror block counterattack damage equals the opponent's original attack value. The user explicitly confirmed that amount; prior proposals about vulnerability multiplication and timing should be read alongside ordinary damage rules, not as separately confirmed exceptions.
- Perfect-block rewards upgrade the lowest-sided surviving bonus die. If no bonus dice exist or all are d12, grant a new d6. Progression is d6 → d8 → d10 → d12 → d12+d6 → …; no separate streak counter is needed for this mechanism.
- Revival availability is REOPENED: the user proposes rolling the revived die immediately and permitting an extra combination phase to complete the current combination or allocate it to blocking, while the already locked dice remain locked. Clarify whether “locked” means fixed faces, fixed group allocation, or both; do not restore the abandoned cracked-die system by inference.
- Preserve the agreed one-growth-choice-per-turn boundary while discussing the extra phase. Confirm whether the original groups may be extended or rearranged, whether revived dice get rerolls/Tricks, and when progression is applied. No extra revival-roll behavior is implemented yet.

## Previous confirmations: revival availability and guard outcomes

These confirmations supersede the open questions in the preceding interview rounds below.

- Growth revival downgrades exactly one step: d12 → d10, d10 → d8, or d8 → d6. A d6 cannot be revived through growth. The downgrade persists after victory; encounter recovery restores availability, not lost upgrade levels. No arbitrary once-per-encounter revival limit applies.
- A revived die has not been rolled this turn and CANNOT be used for defense that turn. It was already excluded from the committed offensive plan. Whether it can immediately be selected to absorb an unblocked hit remains to be clarified.
- Mitigation is mainly for leftover singles beside defensive combinations. Single-die mitigation may reduce incoming attack to zero without earning a block reward; declaring a legal multi-die defensive combination can instead qualify for one.
- Defensive combinations and mitigation dice are selected before receiving the attack. Singles reduce the incoming value first; defensive combinations are compared with the remaining attack. Example: attack 12, mitigating single 4, defensive pair of twos worth 8 → perfect block.
- Defensive scoring uses printed faces and base combination multipliers only: no offensive die power, progression, or streak bonuses.
- Mirror block requires matching the opponent's original combination and printed faces in addition to achieving an exact block after mitigation, per the accepted recommendation.
- Nearly perfect grants vulnerability alone. Perfect break grants both stun and vulnerability. A nearly perfect combination matches guard when its damage is evaluated without streak and progression, but does not already qualify as a full-damage perfect break.
- The matching guard-breaking combination is absorbed by guard. Vulnerability applies immediately to later combinations in the same turn, and lasts through the end of the following player turn. Those later combinations deal double damage.

## Previous revision: revival cost, mitigation, and offensive power

This section records the newest interview direction and supersedes conflicting earlier proposals below.

- The user accepted growth offering Upgrade or Revive, with new permanent dice bought in shops. Growth qualification covers all currently usable dice in one or more offensive combinations, measured before its reward. One growth choice per qualifying turn was part of the accepted proposal.
- Instead of a once-per-die revival limit, the user proposes reviving a die while downgrading it. A d6 cannot be revived this way. Exact downgrade steps, persistence, upgrade eligibility, and resetting the die after victory require explicit treatment; do not impose the earlier once-per-encounter limit as agreed.
- “Mirror block” is the accepted name for the stronger defensive match that earns a block reward and counterattack. Exact comparison details from the previous recommendation have not all been explicitly confirmed.
- A defensive singleton cannot block but can reduce the opponent's attack by its value. The interaction between this reduction, full mitigation, remaining attack value, perfect blocks, and mirror blocks is open.
- Die power is offensive power and is omitted from defense. Defensive comparison uses printed faces rather than powered values. Defensive progression/streak/Charm treatment still needs clarification; the user did not explicitly accept every part of the prior base-only proposal.
- A perfect attack against guard stuns the opponent and makes it vulnerable until the end of the next turn. Vulnerability doubles damage taken. The user proposes nearly perfect granting either stun alone or vulnerability alone; no choice between them is settled. The earlier extra-reroll proposal was not accepted.

Open interactions include whether vulnerability affects later groups in the current turn, whether it changes later perfect-match qualification, and the relative order of single-die mitigation and combination blocks.

## Previous revision: growth choices before damage and combination-based defense

This section supersedes earlier rules where explicitly stated. Further interview decisions are required before implementation.

### Confirmed or explicitly directed

- Phase order: rolling → combination selection → combination resolution including growth → outgoing damage resolution → blocking resolution → sacrifice if incoming damage is not blocked.
- Growth qualification accepts one OR MORE scoring combinations covering the full pool. The reward is being redesigned as a choice: upgrade a permanent die, revive a permanent die, and possibly acquire a new permanent die. The third option is explicitly uncertain; buying permanent dice in shops is an alternative.
- The user wants to explore applying a growth upgrade to the current turn's outgoing damage. Revived dice do not join the already-selected scoring combinations, but could potentially block that turn. These interactions need exact rules.
- Defeat occurs when no usable dice remain; reward dice may sustain the encounter after all permanent dice are unavailable.
- Block rewards persist until sacrificed, including across encounters.
- Perfect attack compares a combination's FULL calculated damage against guard, including progression and streak. The user additionally wants a non-stunning “nearly perfect” result when its damage without streak and progression would match exactly; its effect and handling of other bonuses remain open.

### Reopened blocking model

Exact matching is restored for perfect blocking. Exceeding the incoming attack blocks without the perfect reward.

The user proposes enemies announcing a combination, such as a pair of twos. Matching both its numerical attack value and its combination with corresponding faces would earn the block die reward AND a counterattack. Matching its attack value without matching its combination would earn the block die reward only. Whether die sizes/powers must also match, the counterattack value, and timing remain open.

The user is considering requiring defensive combinations. All-different could serve as a fallback within the defensive dice because attacking dice are excluded, but the handling of a matching group plus a leftover singleton is unresolved. Do not assume offensive all-different eligibility or single-die scoring rules automatically change with this defensive proposal.

### Consequences to resolve

- Same-turn growth revival can create a repeatable sacrifice loop: score with the sole active die, revive an exhausted die, sacrifice the revived die, repeat. This remains possible even if acquiring new dice is removed from growth. A revival limit or another explicit resource cost is required IF this guaranteed survival route is not intended.
- Growth eligibility must specify which pool is measured and when; newly revived dice should not retroactively invalidate the completed combination plan.
- If an upgrade changes current damage, it also changes perfect/near-perfect attack matching. Determine growth choice timing before final damage is calculated, avoiding circular qualification.
- Defensive group scores, progression/streak sharing, all-different scope, leftover singles, reward frequency, and what counts as mirroring need decisions.

## Previous revision: recoverable permanent dice and lasting block rewards

This revision supersedes the earlier defense-loss and temporary-reward rules below. The interview is still in progress; no code changes are authorized by these notes alone.

### Confirmed direction

- Opponents have visible Attack and Guard turns. A single combination exactly matching the opponent's guard value causes a perfect break and stuns the opponent for the following turn. Other queued combinations may still deal damage during the breaking turn. Example at zero progression and no bonuses: a pair of twos from two d6s produces 8 against guard 8, then a pair of threes can attack.
- Permanent dice disabled by incoming damage are not permanently destroyed. They can be reactivated and recover between encounters, preserving their individual upgrades and properties. Canonical terminology and any in-encounter reactivation methods remain open.
- A rewarded block now requires defensive power equal to OR GREATER THAN the attack, replacing the exact-match-only requirement. Whether defensive combinations are required is explicitly reopened.
- Block reward dice can be sacrificed. They remain until sacrificed rather than expiring after one turn, and cannot carry die-specific bonuses or modifiers. Another qualifying block upgrades the reward die; at d12 it grants an additional die. Growth-reward dice and block-reward dice must not be conflated.

### Still open

- Growth for a single full-pool combination versus multiple scoring combinations collectively covering the pool. The user values both the incentive to make large combinations and preserving a preferred combination build.
- Incoming growth reward eligibility for the same turn's damage payment. Automatic sacrifice and player selection are alternatives the user proposes; this reopens the old survival-before-growth order. Newly received dice could gain benefits from acquired effects, so a fresh die is not necessarily the least valuable choice.
- Defeat after permanent dice are disabled: the prior zero-permanent rule needs reinterpretation because disabled permanent dice still exist. Decide whether remaining block-reward dice can sustain the encounter.
- Growth reward type, whether disabled dice are excluded from full-pool checks, and participation of block rewards in those checks.
- Guard absorption, overshoot, whether perfect matching uses full damage including progression/bonuses, and original versus remaining guard value. Stun was approved for the following turn; exact action handling remains open.
- Block reward starting size, upgrade selection with multiple rewards, persistence across encounters, global effects versus forbidden die-specific modifiers, and whether the earlier block-streak concept has any remaining role.

The following sections retain earlier interview rounds as history. Use the latest explicit decision when they conflict.

## Earlier scoring decisions

- Remove predictions (reading “Plus de prédiction” as removal).
- Singles are unused dice with no damage, progression, or automatic money payout. They do not themselves break streaks. The user subsequently confirmed that a turn with no scoring groups breaks the streak.
- All-different requires the full dice pool. Damage = sum × streak rank + existing progression; rank begins at one, progression increases by one after each use. For a repeated sum of 9, before any separately applicable bonuses: 9, 19, 29. Minimum pool size, exact-value repetition bonus, and interactions with straights remain open.
- Die upgrade range becomes d6 → d8 → d10 → d12. Associated powers: 1, 2, 3, 4. Each die contributes face × power when summing damage; group multipliers apply afterward. A pair of threes from d6/d6 has base damage 12; d6/d12 has base damage 30. The user confirmed that printed faces determine combinations, while powered values determine damage. Application to defensive sums and money is not yet settled.
- Cracked replaces locked. Cracked dice cannot be rolled; shattering from rolling is lore explaining a prohibited action, not a deliberate sacrifice action. Nudge, Echo, and other non-roll Tricks can manipulate their retained faces.

## Defense discussion history (superseded by decisions below)

The user proposes a visible opponent attack value between 6 and 12. The player could use one or more dice to match it and block; blocking dice would become unable to roll for the next turn or until the next encounter (duration unresolved). The user is weighing this against the previous automatic locking system.

Potential consequences of failing to block include losing immediately or losing a die, with defeat at zero dice. These are alternatives under discussion, not accepted rules. Resolve whether offense and defense share dice, what defensive value counts, exact versus at-least matching, cracked-die eligibility, duration/recovery, and failure consequences before implementation. Full-pool all-different conflicts with reserving disjoint dice for defense and must be considered explicitly.

### Latest alternatives from the user

- Shared dice: a combination attacks, and a subset also blocks (e.g. a 1,2,3,4 straight, with 2 and 4 blocking an attack of 6). Blocking dice become damaged and cannot roll next turn, retaining faces 2 and 4. The user explicitly corrected the earlier typo.
- Separate dice: scoring and blocking allocations are disjoint. Blocking dice do not become damaged and CAN be rerolled normally on the following turn. The user explicitly corrected the earlier wording. Selection between these alternatives remains open.
- One-die comeback: having one die should not itself end the run. If the player survives the attack, the singleton pool satisfies all-matching and grants a second die. Confirm growth timing and the consequence of an unblocked attack; this is a proposed exception to immediate depletion pressure, not a single-die scoring combination.

### Agreed resolution sequence

The user accepted: resolve player damage; cancel the attack if the opponent dies; otherwise resolve blocking; an insufficient block destroys one die; zero surviving dice means defeat; if the player survives, check all-matching on the surviving pool and award a new die available next turn. A singleton pool can therefore regrow after surviving an attack, including when destruction reduces a two-die pool to one.

The user explicitly left WHICH die is destroyed open. Do not treat the earlier recommendation of player choice as approved. Reward expiry and temporary-die interactions are also not settled by this sequence.

### Initial perfect-block reward proposal (superseded below)

The user supports powered defensive values and proposes rewarding an exact match to the attack value. Candidate: temporary dice for the next turn, escalating with consecutive perfect blocks: d6, d8, d10, d12, d12+d6, and onward. A counterattack is another candidate. Reward choice, escalation after the stated examples, reset conditions, duration, participation in permanent growth, and loss eligibility remain open. No reward has been implemented.

## Current defense decisions

- The user selected separate scoring and blocking allocations. Each die attacks, blocks, or remains unused; blocking does not damage dice or prevent normal rolling next turn. The cracked-die proposal is no longer the ordinary defense model.
- Blocking uses powered values. An exact total is a perfect block; an oversized total blocks successfully without the perfect reward.
- An insufficient block destroys one permanent die chosen by the player. Temporary dice cannot be sacrificed. Clarify whether losing the last permanent die ends the run while temporary dice remain.
- Perfect blocks grant temporary dice for the following turn. The user accepted the proposed progression d6 → d8 → d10 → d12 → d12+d6 → …, with each reward available for one turn and replacing the expiring reward rather than accumulating all previous rewards. Full-pool participation and permanent-growth interactions remain open.
- An exact block advances the perfect-block streak. An oversized block or an unblocked attack resets it. Killing the opponent causes no block event, so does not itself advance or reset that streak. Whether the encounter boundary separately resets it remains OPEN; the user suggests possible bonus-enabled carryover.
- The user suggested a future bonus, perhaps from a boss, permitting combinations to block (e.g. pairs). Its detailed effect is deferred; do not equate it automatically with shared attack/defense use or implement it now.

The agreed attack/block/loss/growth sequence above still applies, with permanent-die selection now settled. Which dice count toward the survival check and full-pool checks remains to be clarified for temporary rewards.

## Latest decisions and reopened growth question

This section supersedes earlier open questions or accepted rules where explicitly stated.

- Perfect-block streak resets between encounters by default; a future bonus may preserve it. This boundary reset is separate from killing an opponent, which is not a failed block event.
- Zero permanent dice means defeat, even if temporary dice remain. The survival check precedes growth.
- All-different is valid with a one-die pool. This is an explicit exception to the earlier no-single-damage direction: an isolated die within a larger pool does nothing by itself, but the entire singleton pool can resolve all-different using its ordinary formula.
- Temporary-die participation in growth is NOT settled. The user rejects counting them for the earlier all-matching growth condition, but would consider including them if growth instead rewards using the entire pool.
- The user reopened the growth trigger itself: perhaps consuming the entire pool in scoring should grant a die, whether all-matching, straight, or another pattern. Whether multiple scoring groups count, whether defense allocations count, reward frequency, and the precise meaning of “using” remain open. Do not retain all-matching as the final approved trigger.
- The user identifies a trade-off: committing the full pool to offense leaves no block, so one permanent die could be destroyed and a new die awarded in the same turn. Automatically losing the newly awarded die is a proposed alternative, not a decision; it would change loss selection and potentially growth timing. Preserve the accepted zero-permanent-dice defeat rule unless explicitly revised.
- The user proposes opponents having non-attacking turns, such as defending, to create openings for full-pool offense. A perfect attack might break defense and stun the opponent on the following turn. Enemy intent types, defense arithmetic, perfect-attack definition, and stun behavior remain proposals.

## First interview frontier (historical)

1. What remains of singles: unused dice, or a deliberate non-damage action with an economic benefit?
2. Does all-different require the entire pool or an eligible subset, and what minimum size?
3. What precisely does sum × streak mean, including the first resolution and +1 progression? Work with power-1 dice to isolate this decision.
4. What does die power multiply or add? Compare a pair of threes from d6/d6 with d6/d12.
5. What is the lifecycle of cracked dice: optional rolling, scoring retained faces, another attack, shattering, recovery, and defeat?

The new direction addresses the old prototype's strong singles/prediction baseline. Avoid evaluating the revised game using the old damage totals. Keep all proposed answers separate from user-approved decisions, and record subsequent rounds here.
