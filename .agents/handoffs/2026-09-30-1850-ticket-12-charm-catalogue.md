# Ticket 12 mostly done, 14 next

Prepared 2026-09-30 18:50 Europe/Paris.

Supersedes: [2026-09-30-1800-ticket-08-bow-ovation.md](2026-09-30-1800-ticket-08-bow-ovation.md).

## Resume here

`/implement` on `main`, tickets in order, boxes checked, a handoff per ticket. Done and checked: 01 to 11 and 13, plus 12 except its first two boxes. Next: **14** (Tricks and Strain), then finish 12, then 15, 16, 17, 18, 19, 20, 21. 697 tests pass, typecheck clean. `/code-review-and-refactor` is deferred to the end.

Ticket 12 (`41de726` merges the earlier WIP branch, then finishes it): 47 Charms with V11's rarity and price. Implemented in this pass: Soft Landing and Patient Hands (`Charm.shelter`, once per encounter through `Encounter.charmsUsed`, run in `commit` right after `settleTraits` so the Parasol wards the same turn), Aftercare (`afterHeckle`) and Rainy Day (`ransom`, answer `{kind:'heckle', ransom:true}`, rejection `noRansom`), Snake Charmer (in `wild.ts`), Coquette and Rave Review (in `bowRewards`).

## Still open on ticket 12

Sleight and Improvisation wait for ticket 14 (Tricks and Strain, `Encounter.trickTargets`); Nest Egg waits for ticket 15 (shop reserve). They are records with `awaiting` set in `src/engine/charm-catalogue.ts`. When those tickets land, replace `awaiting` with the hook, add a test each (also the "does nothing yet" test and the `awaiting` list test in `tests/engine/charm-catalogue.test.ts`), then check ticket 12's first two boxes. The ticket file's Notes section lists the V11 versus ledger differences for the user.

## Facts a fresh agent would not guess

- Stage by path, never `git add -A`; `.claude/` is ignored. Local worktree branches under `.claude/worktrees/` are obsolete except as history.
- Ticket 08's two "to confirm" inferences are implemented and unconfirmed by the user.
- A goal reached before turn 6 opens the Bow choice, so test fixtures that expect `cleared` use `turn: 6`.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. No `gh`; no draft PR.

## Suggested skills

test-driven-development, codebase-design; code-review-and-refactor at the end; unslop for prose.
