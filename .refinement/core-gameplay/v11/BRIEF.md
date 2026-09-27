# V11 prototype brief

Status: draft experiment, built on 2026-09-27 from the V10 playtest and played live by the user the same afternoon. Handoffs: [2026-09-27-1248-v11-build-in-progress.md](../../../.agents/handoffs/2026-09-27-1248-v11-build-in-progress.md) and [2026-09-27-1824-v11-live-playtest-round-32-done.md](../../../.agents/handoffs/2026-09-27-1824-v11-live-playtest-round-32-done.md).
Artifact: [curios.v11.prototype.html](../../../prototypes/curios/curios.v11.prototype.html).

## Questions

1. Does the run bite now? Goals are three times V10's, prices double, and a run starts with 6 bouquets. The user found goal scale 2 "more balanced, economy more challenging, still a little easy" and has not played at 3.
2. Does "Skip the shop" become a real choice, now that it is the only way to be paid for not buying?
3. Do the two trials stay? One sorts the dice after each roll into one row per act (answer 15). The other puts the Charms in a column on the left and the score along the bottom (answer 18).
4. Does the screen read with less text? Requests carry marks instead of labels, the programme shows only act rows, and keywords explain themselves in a second popup.
5. Is "Fit the request" the right answer to a line-up that drops a request for score?

## Sources

- Rules and interface come from round 32 of [DECISIONS.md](../loaded-redesign/DECISIONS.md), answers 1 to 29. Where answers conflict, the later one wins.
- The first nine answers adopt the "Playtest feedback" section of the [V10 findings](../v10/FINDINGS.md). Answers 10 to 29 came from the live playtest of V11.
- The vocabulary comes from [CONTEXT.md](../../../CONTEXT.md).

## Shape

V11 is a copy of V10 with the rules model and the page changed in place. The first script is still the DOM-free rules model, so [balance-bot.mjs](balance-bot.mjs) loads it with Node.

## Controls

The notebook's Tuning tab edits the goal scale, the price scale, bounties, the Bow's pay per turn left, the Patronage price, the payout for skipping the shop, the request mix per encounter, star thresholds and the depth mix.
The gear menu turns the dice sorting off, and so does `?sort=off` in the address.
The bot takes a policy for the choice at the goal, a goal scale and a price scale:
`node .refinement/core-gameplay/v11/balance-bot.mjs [runs] [clean|bow|curtain] [goal scale] [price scale]`.
