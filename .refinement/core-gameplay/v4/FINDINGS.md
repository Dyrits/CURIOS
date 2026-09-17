# Curios v4 — the meadow adventure

Prepared 2026-09-17. Capture branch: `prototype/adventure-v4`. Throwaway prototype, not production.

## Question and artifact

Does a six-encounter adventure, with revealed opponent prizes and shops, make acquiring and developing dice satisfying?

Open [curios.v4.prototype.html](../../../prototypes/curios/curios.v4.prototype.html). It is one offline HTML file, with in-memory state, no dependencies, no network, and no saves. V3 remains unchanged. The approved interview is in [`.refinement/core-gameplay/v4/first-playable-interview.md`](first-playable-interview.md) in the parent repository.

The prototype skill shaped the portable reducer, single-file delivery, visible state, and five guided experiments. The frontend-design skill shaped the illustrated parchment-and-meadow presentation. The user's request for game-like visuals overrides the logic skill's default restraint on animation. Dice are shaded SVG polyhedral projections, not simulated physical objects.

## Implemented scope

- Five regular encounters, two revealed choices per stage, then a boss; six die-face route markers. Four starting d6s, Nudge, Soft Landing, eight coins.
- Direct selection, drag/button Attack and Break, explicit combination interpretation, ordered composite groups, separate Sort and Natural order controls, collapsible Possibilities, optional model state and journal.
- Distinct d4/d6/d8/d10/d12 silhouettes, explicit power multipliers, and prospective per-die income. Matching groups of 2–5, straights, full-pool All-different, two-pair and full-house composites.
- Break spends only matching dice, contributes Growth, and rolls a temporary d12. **Latest user revision:** an unused new breaking die earns income immediately; an available breaking die may be sacrificed outright, including after spending it. Spent dice do not earn income. Temporary dice decay at each completed combat turn, including victory.
- Once-per-turn Growth: upgrade, charge, or revive. Attack revival can extend a pending group; Break revival waits until next turn without rolling, acting, or earning income. Nudge/Echo can modify the revived die without altering committed dice.
- Exact triples alone grant Soft Landing shields. Guard blocks one group's damage and attached bonus, not its non-damage perks. Composite bonus attaches to the final group.
- Six additive Charm stacks, Nudge and purchasable Echo, retained/discarded physical faces, face-restoration choice, universal Trick charges. Echo changes the current physical face until encounter end.
- Guaranteed victory bounty plus one revealed opponent-specific Overflow threshold/prize. Finishing allows remaining rerolls on ready dice, but no fresh ordinary rolls or Break. No global Overflow levels.
- Three shop offers, purchased slots stay empty, remaining-slot refresh costs 2/3/4… per visit, separate four-coin upgrades, and bank deposits/withdrawals. Interest is floor(bank/5), doubled at boss victory, before any subsequent shop deposit.
- Increasing consecutive-unused income, reset by spending and between encounters. Patient Patron adds one coin per copy to each eligible die.
- Five deterministic walkthroughs: Break/Growth, finishing/reward/shop, deferred revival, temporary/permanent sacrifice, and shop/bank/refresh.

## Current numerical proposals

| Opponent | Base HP | Extra die every | Base bounty | Base Overflow | Prize |
| --- | ---: | ---: | ---: | ---: | --- |
| Mossback | 150 | 2 turns | 7 | 32 | Soft Landing |
| Brambleguard | 175 | 3 turns | 9 | 38 | Permanent d6 |
| Twinbud | 130 | 2 turns | 8 | 28 | Companion Knot |
| Prismoth | 140 | 3 turns | 9 | 36 | Prismatic Lens |
| Meadow Keeper | 440 | 5 turns | 25 at stage 6 | 100 | Victory distinction |

Regular variants add 36 HP, one bounty coin, and nine required Overflow per later stage. Starting enemy dice are 4 + floor((stage−1)/2), including six for the boss. Each gain restarts the signature. Random steps select equally among attack, mixed, split, and straight styles; face values vary. Legal actions directly consume the enemy dice pool without failure/fallback or reacting to the player's roll. Signature lengths were corrected so their random steps remain reachable before escalation restarts them.

Permanent d6: 8 coins. Upgrade: 4. Echo: 6. Charms: 5–8. These numbers are experimental. V3's 512-HP Mossback used a different starting pool; it is not silently carried into the four-die adventure. The user reports that current V4 balance feels good; no further retuning was applied in response to the latest playtest.

## Verification actually performed

Both actual inline scripts parse in Node. Temporary, uncommitted checks evaluated the actual reducer in Node's VM; no permanent test framework or suite was added.

Controlled observations cover:

- Exact Break subset spending, untouched unrelated dice, new d12, preserved ordinary rerolls, combined Break/attack Growth, spent-die reuse rejection.
- Arrival-turn temporary income; temporary-only survival; outright sacrifice of a spent d12 without changing permanent dice; loss when no eligible sacrifice remains.
- Soft Landing for exactly three dice, not 2/4/5, with additive stacks; Guard still permits its shield. Composite preview agrees with resolved health damage.
- Deferred Break revival and next-turn availability; attack revival extended through Echo from a spent source; committed-die manipulation rejected.
- Increasing income, Patient Patron, killing-turn income, interest, one-time prize collection, bank principal, bought-slot refresh behavior, and restored-face choice.
- Enemy allocation across twelve turns per type, including escalation and reachable signature steps.
- All five actual UI walkthrough callbacks execute using a DOM stand-in. **This is not browser interaction testing.**
- A separate six-stage transition fixture reached the victory screen state through five shops and six reward collections. It deliberately reduced enemy HP to one and removed intents; it verifies adventure transitions, **not achievable balance**. Finishing roll/Break restrictions were checked there too.

Ten seeded encounters/adventures used the actual LCG and a simple policy: take the first route; Break available matches before attacking; choose highest health damage plus 15 per shield; reroll leftovers; sacrifice temporary dice first; buy selected useful offers and upgrade; revive/upgrade through Growth. It did not use Tricks or targeted reroll planning. Seeds 1–3, 5–8, and 10 lost at stage one; seed 4 completed three encounters before losing at stage four; seed 9 completed two before losing at stage three. All reached a terminal state within the 700-action limit (28–131 actions). These results are neither player win rates nor evidence that the game is too hard: the policy is strategically weak and no full ordinary-policy victory was observed.

### Browser limits

In Arc, inspected the route screen, selected Mossback, rolled the starting dice, and inspected the combat accessibility tree and screenshot. The route, meadow, intents, die values, power labels, and income cues rendered. That inspection exposed disabled-button opacity fading the creature; its opacity was corrected in the file afterward.

Later attempts to reconnect for revised browser walkthroughs failed with `cgWindowNotFound`; another navigation attempt reported concurrent user activity. The latest income/sacrifice controls, final rendering fixes, complete browser adventure, drag outcomes, portrait layout, and actual touch behavior remain unverified. Do not conflate reducer observations with browser playthroughs or mobile validation.

## Feedback: promising and risky

**Promising:** spending Break inputs creates a real offense/defense choice. Sacrificing a temporary die is understandable and gives decay a useful tactical role. Revealed prizes make opponent selection purposeful. Visible power and prospective coins expose decisions that were hidden in V3. The user reports good balance so far; that human experience is more relevant to feel than the simplistic automated policy.

**Main concern:** Break now cancels an intent and supplies a high-power die that can earn coins or absorb a later hit. It may remain the best choice too often, especially against easy matching recipes. Spending that new die and then sacrificing it is legal and particularly valuable. This is a hypothesis to watch, not a demonstrated exploit in these checks.

**Other risks:** increasing income, additive charms, and cheap upgrades can compound early success; exhaustion can conversely make recovery abrupt with only four starting dice. Larger pools may overload the helper and obscure the reason one action is preferable. Suggestion variants are bounded; manual selection supports more alternatives but not arbitrary multi-group partitions. The bank has no liquidity pressure until the next shop, so its meaningful trade-off is investment versus purchases, not access to deposited money during combat.

## Verdict and next observation

Later playtest revision: added Reroll all and allowed both reroll controls during finishing, using the remaining turn allowance without reactivating spent dice. Controlled execution of the actual handlers after a killing hit confirmed both buttons consume one reroll, preserve spent dice, and reject exhausted allowance. Fresh ordinary rolls and Break remain rejected. Both scripts parse; browser interaction remains unverified. The user also reports that consistent Breaks are difficult, providing human evidence against treating their strong payoff alone as a balance defect; leave tuning unchanged.

The scoped model supports the agreed adventure transitions and latest revisions. It does not establish six-stage balance, long-run strategic variety, or touch usability. Continue the user's free play before expanding production scope. Most useful next evidence: whether Break feels mandatory, whether a temporary die is normally spent then sacrificed, and whether purchasing an upgrade versus a Charm leads to noticeably different next encounters. Keep tuning unchanged until those observations or the user's remaining remarks give a concrete reason to change it.
