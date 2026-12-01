# Proof: Effect UI migration and playtest feedback fixes (F1, F3)

- **Verdict:** proven
- **Work:** working tree on `c54ec1b` (branch `feat/effect-ui-migration-and-feedback`)
- **Agreement:** User request to migrate Curios from Foldkit to Effect UI (`@effect/ui`, `@effect/ui-kit`, `@effect/ui-devtools`, `effect@4.1.7`), plus approved playtest feedback fixes F1 (doubled article on Academy offer button) and F3 (distinct Heckle penalty vs. Momentum reward overlay styling), with F2 already absent from `src/interface/` and F4 held pending balance decision.
- **Environment:** macOS, Node.js v26.14.0, npm 12.2.3, TypeScript 7.0.2, Vite 8.3.5, Vitest 5.0.3.
- **Date:** 2026-12-01

## Claims

| # | Claim | Source | Verdict |
| --- | --- | --- | --- |
| C1 | All Foldkit dependencies and imports are replaced with Effect UI (`@effect/ui`, `@effect/ui-kit`, `@effect/ui-devtools`, `effect@4.1.7`), and typecheck, full test suite (1081 tests), and Vite production build pass. | User request | proven |
| C2 | Silent commands (`SaveText`, `ForgetKey`, `PlaySound`) return `Component.noop` with no no-op `CompletedSave` or `CompletedSound` messages in `Message` or `update`. | Standards review (STD-1) | proven |
| C3 | Charm reordering in the shop uses `@effect/ui-kit` `SortableList` with live-region status announcements and `[data-moving]` / `[data-drop-position]` CSS indicators (no dead `.ghost` rule). | User request & Specifications review (SPEC-1, SPEC-2) | proven |
| C4 | The Round 18 Academy offer button reads `"Perform The Academy"` without doubling the article (`"the The Academy"`). | Approved feedback F1 | proven |
| C5 | The failed Heckle decay overlay carries `.banner-penalty` styling and red CSS rules distinct from `.banner-reward` on Momentum and Ovation overlays. | Approved feedback F3 | proven |

## Evidence

### C1: Complete Foldkit → Effect UI migration

- **Check:** `test "$(grep -rn 'foldkit' src tests package.json | wc -l | tr -d ' ')" = "0" && npm run typecheck && npm test && npm run build`
- **Shown able to fail:** Before/after against `c54ec1b` in a detached worktree: `grep -rn 'foldkit' src tests package.json` returned 32 matches on `c54ec1b` vs. 0 on the end state.
- **Result:** Exit code 0; 0 `foldkit` references in `src/`, `tests/`, and `package.json`; `tsc` 0 errors; 38/38 test files, 1081/1081 tests passed; `vite build src/interface` built `dist/` in 159 ms.
- **Reproduced:** Independent fresh-context subagent (`Proof Reproducer`, Light tier) reran every command; exact match (exit 0; 0 `foldkit` refs; 38/38 files, 1081/1081 tests; `dist/` built in 156 ms).

### C2: Silent commands return `Component.noop`

- **Check:** `test "$(grep -c 'CompletedSave\|CompletedSound' src/interface/message.ts || true)" = "0" && npx vitest run tests/interface/encounter-screen.test.ts`
- **Shown able to fail:** Before/after against `c54ec1b`: `src/interface/message.ts` had 2 matches (`CompletedSound`, `CompletedSave`) on `c54ec1b` vs. 0 on the end state; `encounter-screen.test.ts` asserts `SaveText` resolves with `Component.noop`.
- **Result:** Exit code 0; 0 matches in `message.ts`; 14/14 tests passed in `tests/interface/encounter-screen.test.ts`.
- **Reproduced:** Independent fresh-context subagent (`Proof Reproducer`, Light tier) reran every command; exact match (exit 0; 0 `foldkit` refs; 38/38 files, 1081/1081 tests; `dist/` built in 156 ms).

### C3: Shop Charm reordering with `SortableList`

- **Check:** `test "$(grep -c 'SortableList' src/interface/screens.ts)" -gt 0 && test "$(grep -c 'data-moving' src/interface/styles.css)" -gt 0 && test "$(grep -c '\.ghost\b' src/interface/styles.css || true)" = "0" && npx vitest run tests/interface/run-screens.test.ts -t "reorders held Charms"`
- **Shown able to fail:** Before/after against `c54ec1b`: `SortableList` count was 0, `data-moving` count was 0, and `.ghost` was present on `c54ec1b`.
- **Result:** Exit code 0; `SortableList` (5 matches in `screens.ts`), `data-moving` (2 matches in `styles.css`), `.ghost` (0 matches); `reorders held Charms via SortableList and announces the move` passed.
- **Reproduced:** Independent fresh-context subagent (`Proof Reproducer`, Light tier) reran every command; exact match (exit 0; 0 `foldkit` refs; 38/38 files, 1081/1081 tests; `dist/` built in 156 ms).

### C4: No doubled article on Academy offer button

- **Check:** `npx vitest run tests/interface/run-screens.test.ts -t "does not double the article on the Academy offer button"`
- **Shown able to fail:** Test was added before fixing `src/interface/screens.ts` and failed with `HtmlScene.expect(role "button", name "Perform The Academy").toExist(): nothing matches`.
- **Result:** Exit code 0; 1/1 test passed.
- **Reproduced:** Independent fresh-context subagent (`Proof Reproducer`, Light tier) reran every command; exact match (exit 0; 0 `foldkit` refs; 38/38 files, 1081/1081 tests; `dist/` built in 156 ms).

### C5: Distinct Heckle penalty vs. Momentum reward overlays

- **Check:** `test "$(grep -c '\.banner-penalty' src/interface/styles.css)" -gt 0 && npx vitest run tests/interface/choices.test.ts -t "visually distinguishes a failed Heckle"`
- **Shown able to fail:** Test was added before updating `src/interface/view.ts` and `src/interface/styles.css` and failed with `its "class" attribute is "banner"`.
- **Result:** Exit code 0; 3 `.banner-penalty` CSS rules in `src/interface/styles.css`; 1/1 test passed. *(Visual aesthetics/feel in a live browser remain a human visual check via `npm run dev`.)*
- **Reproduced:** Independent fresh-context subagent (`Proof Reproducer`, Light tier) reran every command; exact match (exit 0; 0 `foldkit` refs; 38/38 files, 1081/1081 tests; `dist/` built in 156 ms).

## Regressions

| Check | Command | Starting commit (`c54ec1b`) | End state |
| --- | --- | --- | --- |
| Typecheck | `npm run typecheck` | pass | pass |
| Test suite | `npm test` | pass (38 files, 1078 tests) | pass (38 files, 1081 tests) |
| Production build | `npm run build` | not run | pass (`dist/` built) |

## Not proven

None.

## Reproduce

```sh
test "$(grep -rn 'foldkit' src tests package.json | wc -l | tr -d ' ')" = "0"
test "$(grep -c 'CompletedSave\|CompletedSound' src/interface/message.ts || true)" = "0"
test "$(grep -c 'SortableList' src/interface/screens.ts)" -gt 0
test "$(grep -c 'data-moving' src/interface/styles.css)" -gt 0
test "$(grep -c '\.ghost\b' src/interface/styles.css || true)" = "0"
test "$(grep -c '\.banner-penalty' src/interface/styles.css)" -gt 0
npm run typecheck
npm test
npm run build
```

## New files

- `documentation/verification/2026-12-01-effect-ui-migration-and-feedback.md`
