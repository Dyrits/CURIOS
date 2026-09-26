# V8 prototype brief

Status: draft experiment, requested with "/prototype V8" on 2026-09-26.
Artifact: [curios.v8.prototype.html](../../../prototypes/curios/curios.v8.prototype.html).

## Question

Do the rules settled after the first V7 playtest hold together over an 18-round run?
They are DECISIONS rounds 15 to 20:

- Every request pays 2 bouquets when fulfilled, and so does each request left unplayed when the goal is reached.
- Request bonuses last for the rest of the encounter.
- A clean performance earns an Ovation, with a choice of three rewards.
- Parasols and Safety nets ward off Heckles and Snubs, and a Claque answers any request.
- Mastery gives figures three stars that answer requests by depth.
- Skipping a round grants one of ten Favours.

A second question is whether the interface feedback from the V7 playtest makes the game easier to read.

## Sources

The rules come from rounds 15 to 20 of [DECISIONS.md](../loaded-redesign/DECISIONS.md), Batch 9 of [catalogue.md](../loaded-redesign/catalogue.md), and the vocabulary in [CONTEXT.md](../../../CONTEXT.md).
The interface points are 1 and 3 to 7 of the "Playtest feedback" section in the [V7 findings](../v7/FINDINGS.md).
The handoff that commissioned V8 is [2026-09-26-1803](../../../.agents/handoffs/2026-09-26-1803-v7-feedback-rules-settled.md).

## Shape

V8 is a copy of V7 with its rules model and page reworked in place, in one file.
The handoff left open whether to build rules first and interface second as two files. With no one to ask, the session chose one file.
The first script is still the DOM-free rules model with seeded randomness, and the page still animates dice and scoring the way V7 did.
[balance-bot.mjs](balance-bot.mjs) plays naive runs against that model with Node.

## Controls the handoff asked for

The notebook's Tuning tab edits all of these:

- the bouquets per request, fulfilled or unplayed (2);
- the bounties per encounter kind (3, 4, 5, 6);
- the Mastery star thresholds (6, 12, 24 scorings);
- the depth mix per cycle: General, Qualified and Exact weights of 0.75/0.25/0, 0.2/0.6/0.2 and 0/0.3/0.7, plus the share of compound requests from cycle 2 (0.3).
