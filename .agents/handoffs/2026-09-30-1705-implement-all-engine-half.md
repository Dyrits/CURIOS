# Implement-all: engine half merged, seven tickets left

Prepared 2026-09-30 17:05 Europe/Paris.

Supersedes: [2026-09-28-0731-tickets-drafted.md](2026-09-28-0731-tickets-drafted.md). Its "Facts a fresh agent would not guess" (via the 0726 handoff) still hold.

## Resume here

`/implement-all` ran on the 21 draft tickets in [.refinement/core-gameplay/issues/](../../.refinement/core-gameplay/issues/). Tickets **01, 02, 03, 04, 05, 06, 09, 10, 11, 13** are merged into `main` (fast-forwarded from `feature/core-gameplay-engine`, pushed): 468 tests pass, `npm run typecheck` is clean for engine and interface. Tickets and specification are still `Status: draft`; nothing is published to `backlog/`.

The session limit stopped six agents at once, resetting 19:50 the same day. They left no merged work. Remaining: **07, 08, 12, 14, 15, 16, 17, 18, 19, 20, 21**.

## Unmerged work worth reusing (local worktree branches, `.claude/worktrees/`, untracked by git)

- **12 Charm catalogue**: `worktree-agent-a91395d4bcc313a1b`, last commit `ee993ee` (WIP, **tests failing**: engine-contract and interface end-of-encounter tests). Already merged with the engine up to ticket 13. Finish it rather than restart.
- **07 Mastery**: `worktree-agent-a2976e0adcb742068`, `b039ece`, only `tests/engine/mastery.test.ts` (untested WIP).
- **08, 14, 15, 19**: worktrees hold nothing committed. Restart them.
- No draft PR exists: `gh` is not installed. The GitHub MCP tools can create it.

## Next

1. Finish 12 (resume from its branch), then run 07, 08, 14, 15, 19 in parallel, merging one at a time. Merge conflicts are heavy in `state.ts`, `actions.ts`, `events.ts`, `run.ts`, `choices.ts`, `scoring.ts` and `tests/engine/engine-contract.test.ts` (the exported-keys list). Give merges to a subagent and keep the interface (`src/interface/`, exhaustive matching) compiling.
2. Then 16, 20; then 17, 21; then 18. Then `/code-review` on the branch and the PR.
3. Confirm with the user before or right after 08: two answer-31 inferences (see 08's "to confirm").

## Decisions and open points from this run

- **Foldkit kept** after the spike: [.refinement/core-gameplay/foldkit-spike/FINDINGS.md](../../.refinement/core-gameplay/foldkit-spike/FINDINGS.md) and the update in ADR 0003. Not measured: phone frame rate, Capacitor/Tauri loading.
- **Unconfirmed by the user**, chosen by agents: (a) ticket 11 picks the Lead act before Charms (spec and CONTEXT say so; V11 picked after). (b) Steel multiplies Éclat after Charms, Glass doubles the Encore before Charms add to it. (c) A Parasol earned this turn wards this turn's Snub. (d) A Favour Alteration emits `alterationTaken`, not `sleeveFilled`. (e) Ticket 04's worked examples use the new act table (full house 298, four 5s 272, two pairs 152), not V11's old numbers.
- **Engine seams for later tickets**: `answer()` in `choices.ts` ends in `conclude()`, so choices raised outside a scored turn need the `resume` mechanism from ticket 10 (shop purchases, Ovation). `clearEncounter` in `round.ts` pays the bill and carries Scandals, so call it only when the encounter truly ends. Claque and `coveredByMastery` are wired for 07. `Encounter.trickTargets` is left for 14, `Encounter.mutedValues` for 16. Rejected reasons and events are exhaustive unions.
- **Interface** (`src/interface/`) has placeholder bands for every engine choice; hidden dice (Stage fright) and a Charm-slot screen do not exist yet.
- `vitest.config.ts` excludes `.claude/` so agent worktrees stay out of the test run. Prettier flags many files; formatting was never applied.

## Suggested skills

- **test-driven-development** and **codebase-design** for engine tickets; **foldkit**, **generate-program**, **frontend-design** for 19–21.
- **code-review** at the end; **domain-modeling** if a name changes; **unslop** for anything written.
- Personal skills (`/implement-all`, `/to-tickets`, `/hand-off`) live in `~/.claude/skills/` and may not be listed.
