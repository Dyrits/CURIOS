# Handoff: Effect UI migration and playtest feedback

Supersedes: none
Workspace: /Users/dgerrits/Codelab/Dyrits/CURIOS (branch `feat/effect-ui-migration-and-feedback`)

To resume: read this whole file first. Treat every claim in State not marked verified as unverified, and check it against the Sources. Read the superseded handoff only when something here cannot be resolved from this file and its Sources. Confirm what was in flight and what you will do next with the user before starting. Never edit this file: a later state goes into a new handoff.

## Goal

Migrate Curios's interface and test suite from Foldkit to Effect UI (`@effect/ui`, `@effect/ui-kit`, `@effect/ui-devtools`, `effect@4.1.7`), resolve the approved playtest feedback items (F1 doubled article on the Academy offer button and F3 distinct Heckle penalty vs. Momentum reward overlays), and ship the changes on a PR branch for review.

## State

- **Work commit (verified by `git commit` and pre-commit hook):** `7576eeb` (`Migrate interface from Foldkit to Effect UI and address playtest feedback`) on branch `feat/effect-ui-migration-and-feedback`, based on `origin/main` (`c54ec1b`, nothing behind).
- **Dependencies and build (verified by `npm run typecheck`, `npm test`, `npm run build`):** Replaced `foldkit`, `@foldkit/ui`, `@foldkit/vite-plugin`, and `@effect/platform-browser` with exact pinned `effect@4.1.7` and `pkg.pr.new` snapshots at commit `9a74c82` for `@effect/ui`, `@effect/ui-kit`, and `@effect/ui-devtools`. All 38 test files (1,081 tests), TypeScript checks, and `vite build src/interface` pass.
- **Review and refactor (verified by independent Standards and Specifications reviewers):** All 5 Standards findings (STD-1 through STD-5: `Component.noop` for silent commands, `sortableList` naming, `: RunState` annotations, shared `svg` helper, direct values in `UiStruct.evolve`) and both Specifications findings (SPEC-1 live-region announcements in `SortableList`, SPEC-2 `[data-moving]`/`[data-drop-position]` CSS replacing dead `.ghost`) are resolved with 0 open findings and 0 regressions.
- **Verification proof (verified and independently reproduced):** Recorded in `documentation/verification/2026-12-01-effect-ui-migration-and-feedback.md` — overall verdict **proven** (5/5 claims proven: C1–C5).
- **Playtest feedback status:**
  - F1 ("Perform the The Academy") — fixed and tested (`src/interface/screens.ts`, `tests/interface/run-screens.test.ts`).
  - F2 (`winNow`/`jumpRound`/`setDice` on `window.CuriosPage.actions`) — confirmed absent from `src/interface/` (exists only in legacy standalone root `index.html`).
  - F3 (Heckle decay overlay looks like Momentum reward) — fixed with `.banner-penalty` vs. `.banner-reward` styling and tested (`src/interface/view.ts`, `src/interface/styles.css`, `tests/interface/choices.test.ts`).
  - F4 (Round 6 Jury is a harsh wall) — confirmed by `npm run bot` (55 of 105 runs reaching round 6 died there, 52.4%; 13/200 wins, median round 6); left unedited pending a balance decision.

## Decisions

- **Pin Effect UI snapshots to commit `9a74c82`:** `@effect/ui` is not yet published to npm; pinning to a specific `pkg.pr.new` commit SHA honours `GUIDELINES.md`'s exact-pinning rule. Note that `npm` 12 requires `--allow-remote=all` when installing tarball URLs.
- **Keep `src/engine/` untouched in this PR:** F4 (round 6 Jury difficulty) was held as Blocked until the owner selects which balance lever to tune, keeping this PR focused on the Effect UI migration and interface polish.
- **Point agent docs at `node_modules/@effect/ui/AGENTS.md`:** Updated `CLAUDE.md`, `GUIDELINES.md`, and `README.md` to reference Effect UI and its bundled `AGENTS.md`.

## Next

1. Review and merge the GitHub PR opened from `feat/effect-ui-migration-and-feedback` into `main` (and visually spot-check the `.banner-penalty` / `.banner-reward` overlays and `SortableList` drag feedback in `npm run dev`).
2. Settle the F4 balance lever (for example, lowering `goal.kindMultiplier.jury` from `2.5` to `2.0`, softening early `goal.ante` anchors, or excluding the harshest rules from `NEVER_ROUND_6` in `src/engine/jury.ts`) and verify the new survival curve with `npm run bot`.
3. Optionally decide whether to remove or gate `window.CuriosPage.actions` in the legacy standalone root `index.html` if that file is still published.

## Open questions

- Which balance lever should address F4 (round 6 Jury 52.4% mortality in `npm run bot`)? Answered by the owner / game designer.
- Should the legacy standalone V11 prototype `index.html` at the repository root keep `window.CuriosPage.actions` for its Notebook walkthroughs, or strip/gate them? Answered by the owner.

## Sources

- Work commit: `7576eeb` (`Migrate interface from Foldkit to Effect UI and address playtest feedback`)
- Verification proof: `documentation/verification/2026-12-01-effect-ui-migration-and-feedback.md`
- Effect UI announcement: https://ui.effect.website/article.md
- Bundled Effect UI guide: `node_modules/@effect/ui/AGENTS.md`
- Project guidelines: `GUIDELINES.md` and `CLAUDE.md`
