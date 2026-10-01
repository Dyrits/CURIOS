# Review and refactor done, Biome applied, issues published: all committed, none pushed

Prepared 2026-10-02 00:41 Europe/Paris.

Supersedes: [2026-10-02-0025-review-guidelines-biome-guardrails.md](2026-10-02-0025-review-guidelines-biome-guardrails.md). Its commit work is done (`aafe7cb`, `dae6d23`, `66d781d`, `6cf288d`, `cb3e9d4`); its open points are restated below.

## Resume here

**The user pushes `main`** (the Claude Code hook blocks agent pushes). Eight commits sit after `913190b`, the last is `5cbd358`. After that, the next piece of work is the engine event for a muted die (see Open points), then a playtest by eye of the cascade pacing.

## What changed

- **Review** (`/code-review-and-refactor`, fixed point `e5d1e11`): the report is `.refinement/core-gameplay/review/2026-10-02-v11-parity-review.md`. The reviewers were not re-consulted after the edits; own checks only (typecheck, 1073 tests, build).
- **Refactors:** Charm count text and tone keyed by `CharmEffect`; `parasolText`; `diceTaken`; `Armed` type; `heldAlteration` returns an Option; the Transfer prompt keys on `held === 'transfer'`; `Id` names written `Identifier` across the codebase.
- **Cascade parity:** Commit total ramps (`rampedTotal`, 14 steps of 18 ms), V11's pacing constants (act 300, Ensemble 280, Éclat 400, added 210), floaters clamped to the stage. Tests in `tests/interface/cascade.test.ts`.
- **Biome applied** (`b559aba`) with `useSortedKeys` and `useSortedProperties` turned **off**: sorting keys reordered the catalogues and broke five tests, because the order of those keys is data. Biome ignores `prototypes`, `.refinement`, `.agents`, `.zcode`, `index.html`, `skills-lock.json`.
- **Published** to `backlog/core-gameplay/issues/` as 04–25 (after the three playtests), all `Status: ready`, blockers renumbered by +3. The `.refinement/` drafts keep the old numbers and are unchanged. The refined `specification.md` was NOT published; it differs from the backlog one.

## Facts a fresh agent would not guess

- Do not run `biome check --write` with sorted keys on, and do not let it touch the prototypes.
- A muted die produces no engine event, and `eclatCounted` carries only the final value, so V11's "Muted" count and the Éclat sign and shake cannot be drawn yet.
- The previous review's findings P2 (counts of 1 hidden) and P4 ("Shattered!", "Again!") were wrong: V11 does both.
- Not renamed: kind-suffix file names (`.type.ts` and the rest) and PascalCase ids; both touch saved data or every file and need their own decision.

## Open points

- Add a muted-die event to the engine, then the "Muted" count (backlog issue 25); the cascade sounds are untested.
- The new pacing needs a playtest against V11.
- Biome still reports 21 errors, 51 warnings, 4 infos that need hand fixes.
- No pre-commit hook yet (`setup-git-hooks`); mechanical rules (engine never imports the interface, no `any`/`as`, contract test coverage) still have no check.
- Deploy workflow for the latest build: the user will set it up.
- `documentation/agents/ai-tooling.md` and `.agents/skills/` were committed earlier; the `foldkit` subtree the skill points at is still missing.

## Suggested skills

`/implement` for backlog issue 25; `setup-git-hooks`; `unslop` for prose.
