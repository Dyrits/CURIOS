# Muted die event, Éclat shake and pre-commit hook done: committed, not pushed

Prepared 2026-10-02 00:48 Europe/Paris.

Supersedes: [2026-10-02-0041-review-refactor-and-publish.md](2026-10-02-0041-review-refactor-and-publish.md). Its first open point (the muted-die event) and its pre-commit hook point are done; the rest is restated below.

## Resume here

**The user pushes `main`** from a real terminal: the `pre-push` hook refuses any push without one, including `!` inside Claude Code, and an attempt there already failed. Ten commits are unpushed, the last is `b882450`. After that, the work left on backlog issue 25 is the playtest by eye of the cascade pacing, which is the user's.

## What changed

- **Pre-commit hook** (`7d3bab7`): `.githooks/pre-commit` runs lint-staged (`.lintstagedrc`, Biome only), then `npm run typecheck`, then `npm run build`. A `prepare` script sets `core.hooksPath`. Prettier was left out on purpose: it would reformat the Markdown and HTML that Biome ignores.
- **Issue 25** (`b882450`): the engine tells `dieMuted` (die, act) right after the `actScored` of the act the die sits in, built from `ScoredLineUp.muted`. The replay floats "Muted" (tone `muted`, 260 ms), the log and the failure sound follow. A multiplied Éclat (a Charm's `eclatMultiplied`, or a Steel `eclatTimes` trait) sets `Model.shakenAt`, and `view.ts` puts `shaking` on the frame for 320 ms unless motion is reduced. `eclatAdded` text is signed, though no Charm subtracts. All ticks of the issue are checked; its Notes say what is left.
- Checks: typecheck clean, 1078 tests pass, build passes.

## Facts a fresh agent would not guess

- `code-review-and-refactor` ran inline: no Standards or Specifications subagents were dispatched, because the diff was about 130 lines. Own review against `GUIDELINES.md` only; one finding (a hand-built Steel fixture in a test) was fixed by using `aRollWith`.
- The commit hook runs Biome on staged files only, so the 21 existing Biome errors block a commit only when a staged file carries them. This commit went through.
- Issue 19's "Muted" tick (the other open tick in [19](../../backlog/core-gameplay/issues/)) may now be closable: the engine emits the event it waited for. Not checked.

## Open points

- Push `main` (user).
- Playtest the cascade pacing against V11 (act 300, Ensemble 280, Éclat 400, added 210) and listen to the sounds (user).
- Biome: 21 errors, 51 warnings, 4 infos still need hand fixes.
- Mechanical rules still have no check: the engine never imports the interface, no `any` or `as`, contract test coverage (`/improve-agent-environment` can turn them into checks).
- Deploy workflow for the latest build: the user will set it up.
- The `foldkit` subtree the skill points at is still missing.
- Not renamed: kind-suffix file names and PascalCase ids; each needs its own decision.

## Suggested skills

`/improve-agent-environment` for the missing mechanical checks; `/implement` for the next backlog issue once one is chosen; `unslop` for prose.
