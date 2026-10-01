# The published backlog is built, the finished drafts are dropped: committed, not pushed

Prepared 2026-10-02 01:11 Europe/Paris.

Supersedes: [2026-10-02-0048-muted-die-event-and-pre-commit.md](2026-10-02-0048-muted-die-event-and-pre-commit.md). Its work is committed (`7d3bab7`, `b882450`, `4e099d5`); its open points are restated below.

## Resume here

**The user pushes `main`** from a real terminal: the `pre-push` hook refuses any push without one, and the Claude Code hook blocks agent pushes. Thirteen commits are unpushed, the last is the one adding this file, after `db5f4ca`. Then the playtest of the cascade by eye, which is the user's.

## What changed

- **Backlog state:** every issue from 04 to 25 in `backlog/core-gameplay/issues/` has its ticks checked, except one in issue 22 ("Non-score counts keep their word or icon (bouquets, wards, Muted)"). Its note says the engine emitted no event for a muted die; `dieMuted` now exists and a test pins the count, so the tick can be checked once the user has seen "Muted" on a real run. Issues 01–03 are playtest issues with no ticks.
- **Drafts dropped** (`db5f4ca`): `.refinement/core-gameplay/issues/` held 22 drafts under the old numbers; 21 were removed. Only `19-encounter-screen.md` stays, because its published copy (backlog 22) has the open tick. Delete it when that tick is checked. The rest of `.refinement/` (`v1`–`v11`, `next/`, `review/`, findings) was not touched. `git revert db5f4ca` restores the drafts.

## Facts a fresh agent would not guess

- Draft and published numbers differ by 3: draft 19 is backlog 22, draft 22 is backlog 25.
- The "backlog" question this session was about my shell's working directory drifting into `backlog/core-gameplay/issues`, not about moving files; the layout in `documentation/agents/issue-tracker.md` is unchanged.
- Chaining `git push` onto any command makes the Claude Code hook block the whole command, including the commit before it.

## Open points

- Push `main` (user); playtest the cascade pacing and the sounds (user).
- Check backlog issue 22's Muted tick, then delete the draft 19.
- Biome: 21 errors, 51 warnings, 4 infos need hand fixes; they block a commit only when a staged file carries them.
- Mechanical rules (engine never imports the interface, no `any` or `as`, contract test coverage) still have no check.
- Deploy workflow for the latest build: the user will set it up.
- The `foldkit` subtree the skill points at is still missing.
- Not renamed: kind-suffix file names and PascalCase ids; each needs its own decision.

## Suggested skills

`/improve-agent-environment` for the missing mechanical checks, before clearing the session; `/grill-with-documentation` for the next piece of work, since the backlog is exhausted; `unslop` for prose.
