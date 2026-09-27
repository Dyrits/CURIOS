# V10 prototype brief

Status: draft experiment, requested on 2026-09-27 with "Let's do the /prototype V10", from the handoff [2026-09-27-0242-v10-rules-bow-rewards.md](../../../.agents/handoffs/2026-09-27-0242-v10-rules-bow-rewards.md).
Artifact: [curios.v10.prototype.html](../../../prototypes/curios/curios.v10.prototype.html).

## Questions

1. Do the rules settled on the V9 playtest hold together over an 18-round run? They are DECISIONS rounds 28 to 31:
   - A Bow pays 2 bouquets for each turn left and carries Word of mouth, `goal × goal / (4 × score)`, into the next encounter played. A Curtain call earns neither. Is that a real choice?
   - Fulfilled requests pay only their printed bonus. New dice come only from the Ovation, Momentum and two Favours. Does the run still grow without the Overflow?
   - The shop holds six wares, one of them the product of the day at half price, and a Patronage per cycle. Leaving it empty-handed pays. Tricks come only from Juries and stack.
   - The High die joins other acts and has its own level, Mastery and streak.
2. Do requests read better as dice boxes, and does the stage without a box give the dice enough room?

## Sources

- Rules come from rounds 28 to 31 of [DECISIONS.md](../loaded-redesign/DECISIONS.md). Where they conflict, the later round wins, so the Overflow stays dropped.
- The interface points come from the "Playtest feedback" section of the [V9 findings](../v9/FINDINGS.md), which round 28 adopts as written.
- The vocabulary comes from [CONTEXT.md](../../../CONTEXT.md).

## Shape

V10 is a copy of V9 with the rules model changed in place. The first script is still the DOM-free rules model, so [balance-bot.mjs](balance-bot.mjs) loads it with Node.

## Controls

The notebook's Tuning tab edits the goal scale, bounties, the Bow's pay per turn left, the Patronage price, the payout for leaving the shop empty-handed, the request mix per encounter, star thresholds and the depth mix.
The bot takes a policy for the choice at the goal, a bounty bonus, a goal scale and a shop policy:
`node .refinement/core-gameplay/v10/balance-bot.mjs [runs] [clean|bow|curtain] [bounty bonus] [goal scale] [random|save]`.
