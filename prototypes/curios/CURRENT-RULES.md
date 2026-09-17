# Curios v2 — current prototype rules

Consolidated 2026-09-15 from the user's design interview. This is the working reference for this experiment; the earlier prototype and the chronological review preserve prior versions, not competing specifications.

Question: Do offense, defense, unused income, and growth create interesting decisions without making each turn cumbersome? In particular, can exponential all-different coexist with pair builds, defense rewards, and economic investment?

## Dice, allocation, and scoring

- Permanent dice have sides d6/d8/d10/d12 and offensive power 1/2/3/4. Printed faces determine combinations. Offensive sums use face × power; defense ignores power, progression, streaks, and offensive Charms.
- One initial roll and up to two optional rerolls. Before commitment, selected dice form ordered offensive groups, defensive groups, or remain unused. A die belongs to only one allocation.
- Matching groups of size 2–5 score powered sum × size + existing progression + streak bonus. Straight groups contain at least four consecutive faces; each length is a separate type and uses the same formula. Each use adds its size to its progression track afterward.
- For matching groups and straights, streak bonus = powered sum × number of preceding consecutive groups of the same type. Repeating the previous group's exact printed faces doubles only that bonus. A different scoring type breaks the streak. An empty offensive turn breaks it. Offensive streaks reset between encounters; progression persists.
- Offensive all-different uses the full usable pool at commitment, including bonus dice. All printed faces must differ; a singleton pool qualifies. Damage = powered sum × 2^k + progression, where k is the number of preceding consecutive all-different resolutions. Multipliers begin ×1, ×2, ×4, ×8… Progression gains +1 after each use. No additional exact-face doubling is applied in this prototype.
- Defensive all-different may use a selected group of at least two distinct faces and contributes their unpowered sum. Defensive matching groups and straights use unpowered sum × size. Multiple defensive groups add their values. Singles cannot attack outside singleton full-pool all-different and cannot block or mitigate.

## Commitment and growth

Commitment freezes the original dice faces, allocations, and resolution order. If one or more offensive groups cover all usable dice, earn ONE growth choice before damage calculation:

1. **Upgrade:** increase one permanent die by one size step, including exhausted dice. A participating die's new power affects this attack.
2. **Revive:** restore an exhausted permanent die and downgrade it one step. d6s cannot be revived this way. Roll it once immediately, with no normal rerolls; an available Trick can manipulate only this new die during the extension phase. It can extend one existing offensive group, not start a group, defend, or mitigate. If it does not fit, the original plan remains valid, including all-different. Only the final group scores and progresses. The downgrade persists after victory.
3. **Recharge:** grant a stored charge to one owned Trick. Charges carry across encounters until spent; normal encounter uses are consumed first. Receiving a charge does not reopen the Trick phase.

No extra growth is earned from extension. A revived die may be chosen to absorb an unblocked hit. New permanent dice are bought in shops rather than awarded by growth.

## Enemy intents, shields, and defense

- Opponents announce Attack or Guard. Player offense resolves first. Killing the opponent cancels its action. All queued offensive groups finish resolving in this prototype.
- A Guard lasts that turn only. Hits cumulatively remove shield; excess reaches life. After ANY shield damage, the shield is visibly damaged and cannot yield a special break. Subsequent Guard intents create a fresh shield.
- A single group's full calculated damage matching an intact guard causes **perfect break**: the shield absorbs that hit; opponent is stunned and vulnerable. Stun skips the next scheduled enemy action, consuming it. Vulnerability doubles damage from later groups immediately and through the end of the following player turn.
- A group's damage without progression and streak matching intact guard, while full damage does not match, causes **nearly perfect break**: vulnerability only. Ordinary overflow of the breaking hit is NOT doubled by the vulnerability it just applies.
- Blocking succeeds at or above an Attack's value. Exact total earns **perfect block**, granting a new d6 bonus die or upgrading the lowest-sided existing bonus die. When all bonus dice are d12, grant another d6. No block-streak counter.
- A perfect block that also matches the original enemy combination and printed faces is **Mirror block**. It also counters for the original attack value. The normal vulnerable multiplier applies to counterdamage in this prototype.
- If an attack gets through, choose one usable die: permanent dice become exhausted; bonus dice are sacrificed and disappear. Any remaining usable die, permanent or bonus, sustains the encounter. Zero usable dice means defeat.
- Victory restores all exhausted permanent dice, preserving their current sides and traits. Bonus dice persist across turns and encounters until sacrificed and cannot acquire individual upgrades or traits through shops/growth. They can use ordinary rolls and Tricks.

## Money, inventory, and run

- One does not pay money. Each surviving eligible die left out of both offense and defense increments its unused-turn counter and pays that many dollars: $1, then $2, then $3… Using it resets the counter. Usable bonus dice qualify. Exhausted dice do not earn income. Counters reset between encounters.
- Bank deposits and withdrawals are free in shops. Victory credits floor(balance/5), doubled for a boss, directly to the bank. Credited interest compounds. Report balance, remaining principal, and lifetime credited interest separately.
- One base use of each Trick per encounter; stored extra uses persist. Four Trick slots; up to 20 distinct Charm stacks, duplicates sharing a slot. Each experimental Charm describes its copy effect.
- The run remains two regular encounters and a boss, with two opponent options at each stage, randomized shops, individual upgrades, new permanent dice, Echo, and six test Charms. Start with four d6s and Nudge. Final boss reward is an end-of-run preview.

## Explicit prototype assumptions and tuning

- Initial roll includes every usable die. Only dice usable at the start of the roll can earn unused income that turn. New block rewards and freshly revived dice start earning on the following turn; this avoids paying a newly arrived die merely for lacking an allocation opportunity. Sacrificed/exhausted dice receive no end-turn income.
- Nearly-perfect comparison keeps flat offensive Charm bonuses but removes progression and the entire streak contribution. Existing vulnerability multiplies damage to life, not shield matching or shield absorption. This preserves readable guard targets when an enemy is already vulnerable.
- A revived die's extension may change group type (pair → triple, straight-4 → straight-5). Group order remains fixed. It cannot split or rearrange the original groups.
- A Mirror block requires exactly one defensive group matching the enemy's type and sorted faces. One reward and at most one counter per enemy attack.
- All-different has no exact-face repetition reward on top of its exponential factor. Matching groups larger than five remain outside the test catalogue. Suggestion lists are bounded for readability; manual grouping remains available.
- Bank interest credits on victory before shop access. Withdrawals consume earned interest before principal for reporting. No flat victory payout.
- Nudge is ±1 within face bounds, without wrapping. Echo copies a face into another die within its side count. Bonus dice can be manipulated by Tricks; only individual persistent modifiers are forbidden. Global offensive Charms affect bonus dice normally.
- Enemy HP, intent scripts, starting $8, new die price $8, upgrade price $4, Echo price $6, and all Charm effects are provisional. They are not claims of balance. The two opponent choices have different intent orders and HP, with no extra victory payout for the harder choice.
- No saves, backend, production architecture, destructive attacks beyond bonus sacrifice, or new Hex system. Three-encounter free play and controlled walkthroughs are the experiment.

Sources: [design interview](../../backlog/core-gameplay/playtest-review.md), [glossary](../../CONTEXT.md), and [original scope](../../backlog/core-gameplay/specifications.md). The original scope's d4s, prediction, locking, single damage, and one-face payouts are superseded here.
