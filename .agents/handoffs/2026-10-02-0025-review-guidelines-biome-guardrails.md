# Review of the V11 parity pass, Guidelines written, Biome and git guardrails added: all uncommitted

Prepared 2026-10-02 00:25 Europe/Paris.

Supersedes: [2026-10-01-0854-v11-parity-pass.md](2026-10-01-0854-v11-parity-pass.md), whose open points still stand apart from what this one did.

## Resume here

Next session's focus: **commit and push**. Nothing from this session is committed. Push is blocked for agents on purpose (see Guardrails), so the user pushes, or lifts the guardrail. Commit on `main` in small commits, staging by path (`.zcode/` is scratch and stays out; `.agents/skills/` is to be committed, the user said so). Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. The user also said the latest build must be deployed when committing; that workflow is not set yet, so raise it.

Suggested commits, in this order:

1. The refactors: `src/interface/icons.ts`, `message.ts`, `regions.ts`, `update.ts`, `tests/interface/screen.test.ts`. Checks passed before the Biome install: typecheck clean, 1071 tests, `npm run build`.
2. `GUIDELINES.md`.
3. Biome: `biome.json`, `package.json`, `package-lock.json`. Do not run `npm run check` first; see Open points.
4. Guardrails: `.githooks/pre-push`, `opencode.json`. `.claude/` is gitignored, so the Claude Code hook stays local.
5. `.agents/skills/` and `skills-lock.json`, if the user confirms. `documentation/agents/ai-tooling.md` was modified before this session; ask what it is before including it.

## What changed

- **Review** (`/code-review-and-refactor`, fixed point `e5d1e11`, the parent of `966339a`): Standards and Specifications reviewers ran, but were not re-consulted after the edits (step 6 skipped; own checks only). Applied: `hasIcon` deleted; `armedTrick` and the inline sleeve check merged into `isArmed` in `regions.ts`; `ClickedUseTrick` and `ClickedUseAlteration` removed with their handlers, the two `screen.test.ts` cases rewritten to go through `ArmedTrick`, `ToggledDie`, `ChoseArmedDirection`; `icons.ts` now has `IconName` and `ICONS: Record<IconName, string>`.
- **Specifications findings, all red/green work, none done:** P1 Commit's running total jumps at the end instead of rising (`turnScore` is set once in `turnScored`; `cascade.test.ts` would pass either way); P2 Ensemble and Éclat counts of 1 are no longer shown; P3 pacing constants changed without a playtest; P4 new "Shattered!" and "Again!" pops nobody asked for; P6 `LeftStage` and floater stacking are untested; P7 screens not checked by eye.
- **`GUIDELINES.md`** at the root: written from a three-batch interview with the user; nine groups. Read it rather than relying on a summary.
- **Biome:** `biome.json` copied from `/Volumes/APFS-G-DRIVE/Codelab/Dyrits/ORMX/biome.json`, `@biomejs/biome` 2.3.8 pinned as a dev dependency, script `check` = `biome check --write`.
- **Git guardrails** (`/setup-git-guardrails`, project scope): `.claude/hooks/block-dangerous-git.sh` wired in `.claude/settings.json`; `opencode.json` deny rules; `.githooks/pre-push` active through `core.hooksPath`, refusing a push made without a terminal.
- **Memory:** the `index-html-mirrors-prototype` note now says copying the prototype over `index.html` is no longer a rule.

## Facts a fresh agent would not guess

- `git push` is blocked by the Claude Code hook. Tell the user to push, or ask them before changing the hook. The pre-push hook's behaviour in a real push by the user is untested.
- The pre-push hook's no-terminal test may not stop an agent whose shell has a terminal; the Claude Code hook is the real guard.
- Existing code breaks the new guidelines: no file has a kind suffix (`.type.ts`, `.service.ts`, `.utility.ts`), `random.ts` uses `as unknown as`, and short names like `Id` are everywhere. The user has not decided whether to rename or to apply the rules to new code only.
- The engine has no Effect code. The engine rule in `GUIDELINES.md` is a direction, not a description. The `repos/foldkit/` subtree the `foldkit` skill points at is missing from the project.
- The user prefers an object lookup, `{ A: 1, B: 2 }[condition]`, to a `switch`.

## Open points

- **Biome formatting not applied.** `npx biome check` reports 5,856 errors, 1,090 warnings and 947 infos over 134 files, mostly formatting (double quotes, 160 columns, sorted keys). Applying it rewrites almost every file and sorted keys can change behaviour (spreads, `Schema.Struct` order). Plan: its own commit, then typecheck and tests. The user has not said to run it.
- Mechanical rules that should be checks, not guidelines: engine never imports the interface, no `any` / `as` / `@ts-ignore`, every `src/engine/index.ts` export in the contract test. No linter or CI job enforces them yet, and there is no pre-commit hook; `setup-git-hooks` could wire Biome, typecheck and build.
- Deploy workflow for the latest build: the user will set it up.
- Everything under "Open points" in the previous handoff still stands.

## Suggested skills

`setup-git-hooks` for a pre-commit hook; `code-review-and-refactor` once the Biome commit lands, against the new `GUIDELINES.md`; `unslop` for prose.
