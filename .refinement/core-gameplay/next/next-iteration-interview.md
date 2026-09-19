# After V4 — next iteration interview

Status: interviewing. No next-prototype implementation scope approved yet.

Sources: [V4 agreed scope](../v4/first-playable-interview.md), [V4 findings](../v4/FINDINGS.md), current V4 artifact, and subsequent human playtest feedback. [`backlog/core-gameplay/specification.md`](../../../backlog/core-gameplay/specification.md) was rewritten on 2026-09-18 from the decisions in this ledger and carries the settled rules; the individual catalogue effects remain under review and are not settled there.

## Settled baseline

- Keep the current balance pending specific contrary playtest evidence. The user finds consistent Breaks difficult, so a generous payoff alone is not evidence of imbalance.
- Breaking dice earn unused income on arrival and may be sacrificed outright, including after spending them.
- Both selected and all-ready rerolls are available during finishing using the remaining turn allowance; spent dice remain unavailable, and fresh rolls/Break remain prohibited.
- V4 remains a six-encounter, single-biome adventure experiment. These rules do not by themselves authorize new biomes, traits, production implementation, or persistence.

## Approved round 1 — broaden build variety

1. The user considers current balance good. Keep the baseline rather than retuning it pre-emptively.
2. The user has lost some runs and reached the boss twice. Boss victories, specific purchase choices, and boss difficulty were not reported; do not infer them.
3. The next iteration should strengthen the game with many different Charms, traits, and related effects. This establishes content/build depth as the direction, not an approved catalogue, count, or implementation scope.

## Approved round 2 — catalogue size and inspiration

1. Target catalogue: 48 Charms, 12 whole-die traits, 12 face traits, and 4 Tricks. Counts are treated as catalogue totals, including existing content, following the preceding question's framing.
2. Effects should enable new ways of playing, primarily through synergies between effects. This does not approve particular rule exceptions, automatic trigger chains, or infinite loops.
3. Random opportunities with deliberate customization are approved: discover effects through offers and choose the eligible die or face receiving a purchased trait. Balatro and Slay the Spire are the main inspirations. Their specific rarities, shop layouts, and reward systems are not automatically adopted.

## Design tree and open frontier

1. Trick pricing and Momentum reset scope are settled in round 9 → review revised former charge effects, remaining Trick effects, and reset timing.
2. Revised catalogue proposals and selective fusion recipes → content review, acquisition tuning, and specific reaction boundaries.
3. Normal-game build inspection and consolidated next specification → final shared-understanding review before prototype implementation.

Later dependencies include trait persistence through decay/downgrade, temporary-die eligibility, growth-credit sources, and readable build/progression summaries. Existing trait slot rules are two whole-die traits and two per face; existing Charm capacity is twelve stacks. These are documented baseline rules, not new unanswered questions.

## Read-only implementation observations

- Ordinary V4 cannot trigger Growth directly with a Break: it adds a new unused d12 before checking the all-used target, and no obtainable effect grants extra credit. The deferred-revival fixture supplies artificial credit. Future credit effects can make the already implemented branch reachable without changing the core rule.
- Temporary decay recreates its faces and therefore erases Echo early, despite the encounter-long description. Resolve this interaction before introducing temporary-die face traits.
- Combination suggestions and physical alternatives are bounded; simultaneous actions support only two-pair/full-house composites, not arbitrary group partitions.
- Combination progression persists across encounters, but a complete overview is currently diagnostic JSON rather than a normal-game build summary.

Implementation facts are being checked separately. Ask decisions of the user, not facts obtainable from the repository. After the answers, consolidate current rules and explicit proposals separately; preserve historical interviews. Do not start the next prototype until shared understanding is confirmed.

## Approved round 3 — catalogue structure and trait ownership

1. Use overlapping synergy themes: combinations/streaks, face manipulation, Break/temporary dice, Growth, sacrifice/revival, economy, and finishing/Overflow. Include cross-theme effects rather than isolated numerical-bonus sets.
2. Common, Uncommon, and Rare tiers are approved. Common effects can enable builds, uncommon effects connect mechanics, and rare effects can change a rule. All content is accessible from the start of the prototype without persistent unlock requirements.
3. Shops retain three equipment offers and add one dedicated whole-die-trait offer and one dedicated face-trait offer. Upgrades and bank remain separate. Opponent-specific Overflow prizes remain; an expanded prize catalogue is not yet chosen.
4. Purchased traits apply only to permanent dice. Charms can still affect temporary breaking dice globally.
5. No identical whole-die trait twice on one die, and no identical face trait twice on one physical face. The same trait may occur on different dice/faces. Preserve two whole-die slots and two slots per face; explicitly choose a trait to replace when full. Charms remain stackable.

## Inspiration evidence

- Balatro's official description distinguishes Jokers, individual-card Tarot enhancements, hand-type Planet upgrades, and run-wide Vouchers: [Steam](https://store.steampowered.com/app/2379780/Balatro/). Its [official FAQ](https://www.playbalatro.com/faq) emphasizes careful use of Joker slots and effects on scoring, cards, and income.
- Slay the Spire's official description emphasizes selecting cards that work together, relic interactions, and varied run opportunities: [Mega Crit's Steam description](https://store.steampowered.com/app/646570/Slay_the_Spire/).
- Design inference: borrow layered interactions, constrained choices, and adaptation to offers. Exact shop probabilities, rarity weights, or copied effect catalogues are not adopted from these sources.

Historical rule confirmed by document lookup: discarded face traits are lost and do not return when the numerical face is restored. Whole-die traits remain attached through size changes. Echo copies value, not traits. These are baseline constraints for the next catalogue, not new assumptions.

## Approved round 4 — triggers, refresh, replacement, drafting

1. Traits use explicit activation conditions (attack, Break, income, roll, etc.), not a blanket trigger whenever their die is used. On-roll effects must deliberately account for rerolling.
2. Refresh replaces all five unpurchased offer slots, preserving each slot category. Costs remain 2, 3, 4… coins per visit; purchased slots stay empty.
3. There is no selling. At the Charm-stack limit, use explicit replacement to acquire a new type. Treatment of multiple copies in the outgoing stack and accumulated effect counters still needs precise wording; no automatic replacement is authorized.
4. The assistant is authorized to draft all 76 effects, proposed rarity, price, and example synergies, then review consequential rule changes. This authorizes a design document, not prototype implementation or automatic acceptance of all proposed effects.

Draft: [Next catalogue — 76 effects](next-catalogue-draft.md). All new entries and shared effect semantics there are proposals until reviewed. Existing six Charm effects and Nudge/Echo remain the approved baseline.

## Round 5 — human inline review and redesign direction

The user's inline comments remain verbatim in the catalogue. Do not overwrite them with inferred approvals. The catalogue was explicitly criticized for lacking originality and relying too heavily on damage, Growth, and coin bonuses. Even several existing Charm effects are reopened; V4 itself remains unchanged during the interview.

### Confirmed outside the table

- Growth must be renamed; no replacement name approved yet.
- At Charm capacity, replacement removes the entire selected stack without compensation. This includes multiple copies; no selling.
- The user did not understand the proposed ban on automatic action chains. It is not approved; explain with concrete examples before deciding.
- Breaking dice cannot be affected by Tricks or traits. This supersedes the proposed Echo/decay modification and V4's broader Trick targeting. Whether an unaffected breaking die may supply Echo's source value is still ambiguous.
- Optional marked test-loadout tooling is approved.

### Explicit numerical and trigger revisions to incorporate

- C09: coin reward per participating die, not one per group.
- C13: trigger on rerolled dice, not Trick-targeted dice; +3 per die. This is a mechanical change, not merely a rewording. Exact place in damage arithmetic needs clarification.
- C16: shield when playing a combination before any dice have been rerolled that turn, replacing the manipulated-dice condition. Whether every eligible group grants a shield should be made explicit.
- C18: replace flat group bonus with doubling the targeted die's damage for the turn per Trick, no arbitrary activation cap. Repeated doubling and copy stacking arithmetic need confirmation.
- C20 and C33: +6 instead of +3/+4; C34: +12 per exhausted die; C42: 4 coins; C45: +6; C47: 6 Overflow per eligible unused permanent die.
- C36: a distinct shield that does not expire before absorbing a hit is requested. Confirm cross-encounter persistence and shield consumption priority.
- C41: remove the three-idle-turn cap. C44: remove the starting-reroll allowance ceiling. Avoid redundant player-facing once-per-encounter wording for events that inherently occur once.
- F01: +6 to the face's damage without changing its numerical value. F10: +12 to the face's damage during finishing. Confirm whether these bonuses enter the powered sum before combination/streak multipliers.
- F02: remove the extra once-per-turn limitation. F05: no once-per-encounter shield cap. F11/F12: once per turn rather than once per encounter.

### Accepted directions, tentative changes, and rejections

- Explicit positive comments: C01, C07 (stacking important), C10, C17, C19, C22, C23 (rewrite wording), C26, C27, C30, C35, C37, C46, C48; C31 tentatively accepted with clarification that replacing an item is not a sacrifice.
- Rework/not convinced: C02–C06 (C03–C06 may be worthwhile if easy to stack), C08, C11, C12, C14, C15, C21, C24, C25, C28, C29, C32, C38, C43, D09, F07, F08.
- C28 explanation needed: its pending attack has not resolved yet when the reward interrupts it; previously resolved groups are not rescored. This does not count as acceptance of the effect.
- D01–D03, D05, D12 and F03/F04/F06/F09 receive positive comments. D04/D06/D08/D10/D11 should favor individual-die damage contributions; proposed values are +2 per Trick, +2, +4, +6, and +2 per prior distinct type without a cap respectively. Several are explicitly tentative ("maybe"). D07 could grant its shield for a straight or another combination instead of duplicating the exact-triple theme.
- T04 Recast was not understood and is not approved. Explain it as spending a Trick use/charge to reroll up to two eligible permanent dice, even with zero normal rerolls. Other Trick rows received no specific acceptance in this round; do not infer blanket approval.
- The user questions the bank's usefulness and suggests likely removal with money-based effects instead. This is a direction to confirm, not authorization already settled.
- The user proposes Charm fusion, e.g. two copies of the same Common becoming an Uncommon, and requests consideration. No fusion rule is settled; distinguish consuming copies from merely improving a stack.

## Approved round 6 — Momentum, individual damage, fusion, Aegis

1. Rename Growth to **Momentum**. The once-per-turn reward and existing upgrade/revival/charge choices remain; renaming is not a new mechanic. Historical V4 and the user's annotated first catalogue retain their original wording as records; next-iteration documents and glossary use Momentum.
2. Individual die/face damage bonuses enter the contribution before combination multipliers without changing matching values. Approved example: d6 face 3 with +6 contributes 9; paired with an ordinary d6 three, base damage is (9+3)×2 = 24. One copy of the proposed Trick-targeting doubling effect compounds across Trick uses that turn: ×2, ×4, ×8…; stacking several copies of the Charm is still to specify.
3. Rule-changing directions such as holding a face across turns, d4 attack wildcards (not Break), and borrowing next-turn rerolls are welcomed. Clearly described automatic reactions are allowed; target choices remain the player's and repeating interactions require an explicit stopping condition. This is direction approval, not a fully specified implementation of those examples.
4. Remove bank deposits, withdrawals, and interest from the next iteration. Money-related effects may inspect carried coins. The user additionally suggests some Tricks could cost money with increasing prices, reset per encounter or accumulated over the run; payment model and horizon are not yet settled.
5. Selective Charm fusion is approved: in shops, consume two identical Common copies for a fixed, revealed Uncommon result. Not all Charms have recipes. Additional fee, result availability outside fusion, recipes, and later tiers are not settled.
6. Name persistent protection **Aegis**. It survives turn and encounter endings until it absorbs a hit. Ordinary expiring shields are consumed first.
7. Breaking dice cannot be Trick targets or carry traits, but may supply an unchanged value as Echo's source. Nudge, Recast (if retained), and both Exchange targets must be permanent dice. Charms may still affect breaking dice.

## Round 7 — free uses, price escalation, fusion cost, stacking

1. The user specifies a free encounter use for money-priced Tricks. Whether later activations accept a universal charge instead of coins was not explicitly answered; do not assume either exclusive coin payment or a payment choice.
2. Coin prices increase by 2 per use and reset per encounter. Confirm the concrete sequence (recommended free → 2 → 4 → 6) and whether charge-funded uses affect that sequence when resolving the payment model.
3. Fusion has no additional fee: consuming the two matching Common copies is the cost. Availability of the Uncommon result as a normal shop offer was not explicitly answered.
4. Repeated Trick-targeted damage multipliers are approved: with n copies, each Trick targeting the die multiplies its damage contribution by (1+n), compounding for the turn. One copy yields ×2/×4/×8; two yield ×3/×9/×27. This does not change matching values or impose an activation cap.

## Round 8 — escalating Trick prices and resets; clean catalogue revision

1. The price sequence is free, 2, 4, 6, 8… within an encounter. There is no alternative universal-charge payment. Momentum's former charge reward becomes a Trick price reset, returning the sequence to free, then 2, 4, etc. A reset is not a stored charge. Whether the reward resets one chosen Trick or all owned Tricks remains to clarify, as does whether all four Tricks use this model or only a subset.
2. Fusion results may also appear as ordinary Uncommon shop offers. Two identical eligible Commons are consumed with no additional fee; only selected types have revealed recipes.
3. The user explicitly requests rewriting [`next-catalogue-draft.md`](next-catalogue-draft.md) in place, removing inline comments and incorporating them. This supersedes the earlier plan to leave that file annotated and create a separate revision. Round 5 retains the feedback ledger. New replacement effects must remain labeled proposals, not inferred approvals.

The clean catalogue revision is now written in place with 76 entries and Retained/Revised/New labels. Confirmed numerical revisions, Momentum/Aegis, no bank, permanent-only Trick targets, and the price-reset model are incorporated. Former charge-granting effects are explicitly marked Revised rather than silently converted into approved reset effects. New recipes, duplicate-offer assistance, and rule-changing replacement effects remain proposals. V4 has not been modified during this catalogue rewrite.

## Approved round 9 — Trick reset scope and independent pricing

1. Momentum immediately resets **one chosen owned Trick**.
2. All four Tricks use **free → 2 → 4 → 6…** coin pricing, restarting each encounter.
3. Each Trick has its own independent price counter. Using or resetting one does not change the others.

These answers settle pricing and the base Momentum reward, not the proposed effects of Exchange, Recast, or the revised reset-granting equipment. Reset timing within an activation and copied-trait allowances remain interaction proposals. No next-prototype implementation scope is approved by this round.

## Round 10 — Conductor as a face trait; replace Recast

1. Full Bloom and Encore are approved as presented in the reset-reward review, including their per-copy target counts.
2. Conductor becomes a face trait, applicable only to a 1. It resets one chosen Trick whenever that face conducts a straight, without an encounter or other added activation limit. The draft places it in F12, replacing Reset Sigil, which the user permits removing or changing. D12 remains open for a new whole-die trait. Printed versus temporarily edited 1 eligibility and copied-trait interactions need precise confirmation.
3. Spare Ribbon is not yet understood or approved. Explain its extra free activation and price reset with an example; optional timing is still only a proposal.
4. Recast is rejected; the user requests a better Trick. Balance is now drafted as a replacement proposal, transferring one numerical value between two ready permanent dice. It is not approved.
5. The prior reset-within-Recast timing question received no approval; its motivating interaction is removed with Recast and Reset Sigil.

## Approved round 11 — slots filled, Break unchanged, redesign commissioned

Conducted 2026-09-19. The user asked for fewer questions per round and more precise refinement; later rounds are deliberately smaller.

**Settled.**

1. **Break rewards are unchanged.** A decay rate scaled to the broken combination's size was proposed and withdrawn by the user, as was mirroring the broken dice. One temporary d12 decaying one step per completed combat turn-end remains the rule. The motivating observation stands and is not addressed by any rule: bigger combinations are harder to break and pay the same.
2. **No cap on simultaneous breaking dice**, and no new rule governing them.
3. **D12 is Metronome** (R / 10): groups using this die score their streak as one longer; the recorded streak is unchanged. The user accepted it while noting the first wording was unclear, so the trait is stated in one sentence.
4. **T04 is Whistle** (U / 7): move one revealed opponent action's printed faces one value up or down, every die in that action, same direction, no wrapping. Balance is dropped with Recast. Whistle is the first player effect that edits a revealed intent.
5. **Spare Ribbon is cut**, replaced by **Steady Hand** (R / 12): the first Trick activation each turn is free and does not advance that Trick's price. The user rejected Spare Ribbon as a convoluted restatement of a normal reset.
6. **The five fusion recipes and the duplicate-offer assistance are approved** (one of the three equipment slots has a 25% chance to offer a copy of an owned Common).
7. **Three interaction readings are confirmed**: Conductor applies only to a printed 1, though an edited Conductor face still activates when it supplies the straight's 1; copied traits share the source trait's activation allowance; Momentum's Trick reset applies after the triggering activation has advanced its own price, so the reset frees the next use.

**Open, asked and not answered.** Whether Momentum should exclude breaking dice, so that they neither raise the Momentum target nor supply credit. The recommendation on the table is to exclude them entirely, removing the quirk where the Break that earns a die also raises the target on the same turn and can cost the Momentum it was about to earn.

**Redesign commissioned.** The user judged the game to have nothing outstanding against its comparators and asked for a review, then asked for the whole review to be drafted. Three proposal documents were written on 2026-09-19 and are **unreviewed**:

- [redesign-scoring.md](redesign-scoring.md) — replace the eight-stage damage stack with **Value × Force** plus rare ×Multipliers, and the consequences of doing so.
- [redesign-play.md](redesign-play.md) — cut composite actions, two Trick slots, a proposed reversal of the round 7–9 coin ladder, preview-the-floor resolution, and three starting identities.
- [redesign-catalogue.md](redesign-catalogue.md) — the catalogue filtered to engines, leaving 27 Charms, with the 23 cuts and their reasons.

[next-catalogue-draft.md](next-catalogue-draft.md) is deliberately **not** edited, so the reviewed state under the current scoring survives if the redesign is rejected. Nothing in the redesign is settled and none of it has reached [`backlog/core-gameplay/specification.md`](../../../backlog/core-gameplay/specification.md).
