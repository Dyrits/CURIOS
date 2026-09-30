# Engine balance bot: readings against V11's bot

Run with `npm run bot -- [runs] [policy] [goal scale] [price scale]`. The bot lives in `tools/balance-bot.ts`, is not part of the test suite, and imports only the engine's public interface. 200 runs take about 25 seconds.

## Readings at default tuning (goal scale 3, price scale 2, 200 runs)

| | V11's bot on V11's model | Engine bot on the engine |
| --- | --- | --- |
| Runs won, policy clean | 9 | 13 |
| Runs won, policy bow | 1 | 0 |
| Runs won, goal scale 2, policy clean | not finished | 17 |
| Defeats in rounds 1 to 5 | 93 | 95 |
| Defeats at the round 6 Jury | 56 | 55 |
| Defeats at the round 12 Jury | 29 | 17 |
| Defeats at the Academy | 5 | 7 |
| Median round reached | 6 | 6 |
| Ovations per cleared encounter | not read | 30.6% (1.7 per run) |

## What the comparison says

- The engine bot lands where V11's bot does: 13 wins against 9 (the earlier handoff quoted 3 to 8), the same median round, and the same shape of defeats, about half of them before round 6 and a quarter at the first Jury. The bots differ in small ways (the engine bot has no Claque or Trick use either, but reads Fit through `previewFit`, and evaluates wares through `apply` and `previewLineUp` over 24 fixed draws instead of 64), so a gap of a few wins is inside what the bots' own randomness gives. There is no sign that the engine plays a different game.
- A Bow-only policy wins nothing in either bot: the Curtain call is what carries the Ovation and the wins.
- The engine bot never uses a Trick or skips a round, and only uses a Claque it happens to hold (it never buys one), so these numbers are a floor, as V11's FINDINGS say of its own bot. Only the goal scale and the price scale can be changed from the command line; another tuning table needs an edit of `play` in `tools/balance-bot.ts`.
- Spending: about 47 bouquets per run, half on Charms and a third on act levels; a Bow pays 10 per run; Ovations average 1.7 per run, taking a die more often than upgrades.

## Known limits of the bot

- It never refreshes, sells, reserves or buys a Patronage, and plays no Trick.
- It has no view of a request's Mastery cost beyond what `answersRequest` says.
- Its pool shrinks to about 4 dice by the end of a run, as V11's does, since Heckles take the smallest die.
