# V9 prototype brief

Status: draft experiment, requested on 2026-09-26 with "Go for the next steps up to the V9 prototype, findings and bot run if needed".
Artifacts: [curios.v9.prototype.html](../../../prototypes/curios/curios.v9.prototype.html) and the [Kandinsky mock-ups](../../../prototypes/curios/curios.v9.mockups.prototype.html).

## Questions

1. Do the rules settled on the V8 findings hold together over an 18-round run? They are DECISIONS rounds 22 to 27:
   - Requests left unplayed pay nothing.
   - Once the goal is reached before turn 6, the player bows or calls the curtain. A Curtain call plays every remaining turn.
   - The Overflow goal, prize and turn are gone.
   - An Ovation needs all six requests fulfilled or warded.
   - The pool holds at most 8 dice. A die reward with a full pool can replace a die.
   - Each request prints the Mastery that answers it, and its depth sets the stars.
2. Which Kandinsky composition should the interface adopt, and does it read better than V8's?

## Sources

- The rules come from rounds 22 to 27 of [DECISIONS.md](../loaded-redesign/DECISIONS.md) and the vocabulary from [CONTEXT.md](../../../CONTEXT.md).
- The interface direction comes from rounds 25 and 26: geometric Kandinsky, no boxes, no emojis, two dot timelines, random dice landing, and a dice setting.
- Round 27, answer 4 set the order of work: mock-ups first, then V9 on the chosen mock-up, then the economy check of round 24, answer 4.

## Shape

The mock-ups are one static file with three variants (A, B, C) of the performance screen, the shop and the encounter choice. There is no game logic in it.

V9 is a copy of V8 with the rules model changed in place and the page restyled after mock-up C. The first script is still the DOM-free rules model, so [balance-bot.mjs](balance-bot.mjs) can load it with Node.

## Controls

The notebook's Tuning tab still edits the goal scale, bounties, bouquets per fulfilled request, star thresholds and depth mix. The Overflow ratio is gone.
The bot takes a policy for the choice at the goal, a bounty bonus and a goal scale:
`node .refinement/core-gameplay/v9/balance-bot.mjs [runs] [bouquets per request or -] [clean|bow|curtain] [bounty bonus] [goal scale]`.
