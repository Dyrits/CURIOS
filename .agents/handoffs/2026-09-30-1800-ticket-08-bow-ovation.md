# Ticket 08 Bow, Curtain call and Ovation done, 12 next

Prepared 2026-09-30 18:00 Europe/Paris.

Supersedes: [2026-09-30-1725-ticket-07-mastery.md](2026-09-30-1725-ticket-07-mastery.md).

## Resume here

`/implement` on `main`, tickets in order, boxes checked, a handoff per ticket. Done and checked: 01 to 11 except 12, plus 13. Next: **12** (Charm catalogue; partial work on local branch `worktree-agent-a91395d4bcc313a1b`, `ee993ee`, tests failing), then 14, 15, 16, 17, 18, 19, 20, 21. 543 tests pass, typecheck clean. `/code-review-and-refactor` is deferred to the end.

Ticket 08 (`ed2f634`): `src/engine/bow.ts` (`curtainEnd`, `bowRewards`, `ovationEarned`), new phase `bowChoice`, actions `bow` and `curtainCall` (rejection `curtainUnavailable`), pending choice `ovation` (answers `bouquets`, `die`, `upgrades`, the last opening two `dieUpgrade` choices), `RunState.wordOfMouth`, `Encounter.curtain`, `bowed`, `won`, `earned`, bill sources `bow` and `ovation`, tuning `bowPerTurn` (2) and `ovationBouquets` (6). `conclude()` in `encounter.ts` now branches: goal reached on the last turn wins; under a Curtain call it wins at `curtainEnd`; otherwise it offers the Bow. `Encounter.won` marks "won, only choices remain" so answering the last choice goes to the bill, not to another Bow.

## Facts a fresh agent would not guess

- Test fixtures: a goal reached before turn 6 now opens the Bow choice. Fixtures that expect `cleared` set `turn: 6`; `aClearedEncounter` does it itself. `answerTo` answers `ovation` and `dieUpgrade`.
- An Ovation needs at least one played request, so encounters built without requests never earn one.
- Ticket 12 must hook into ticket 08: **Coquette** adds to `tuning.bowPerTurn` per copy and **Rave Review** doubles Word of mouth per copy, both in `bowRewards`; **Another Hand** adds a turn in `chooseEncounter`.
- The two "to confirm" inferences (answer 31) are implemented as the ticket states, boxes checked, still unconfirmed by the user.
- Stage by path, never `git add -A` (a mistaken commit once added `.claude/worktrees/`; fixed, `.claude/` is ignored).
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. No `gh`; no draft PR.

## Suggested skills

test-driven-development, codebase-design; code-review-and-refactor at the end; unslop for prose.
