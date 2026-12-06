# Handoff: Playtest investigation — Crook muted dice and shop-choice modal guard

Supersedes: `2026-12-01-1722-effect-ui-migration-and-feedback.md`
Workspace: `/Volumes/APFS-G-DRIVE/Codelab/Dyrits/CURIOS`, branch `main`

To resume: read this whole file first. Treat every claim in State not marked verified as unverified, and check it against the Sources. Read the superseded handoff only when something here cannot be resolved from this file and its Sources. Confirm what was in flight and what you will do next with the user before starting. Never edit this file: a later state goes into a new handoff.

## Goal

Investigate four playtest findings plus two follow-up shop checks on the Effect UI build without altering balance, fix only real bugs with regression tests, and ship the verified changes to `origin/main`.

## State

- **Work committed (verified by `git log -n 1`):** `156dcea` (`Silence die Charms on muted dice and guard shop actions while a shop choice is open`) on `main`, containing:
  - `src/engine/scoring.ts`: muted dice are skipped in `scoreLineUp()`'s die-Charm and retrigger loop (reusing `act.muted` while still advancing `position`, matching V11).
  - `src/interface/update.ts` and `src/interface/screens.ts`: shop actions (`Refresh`, buying another ware, `Sell`, `Reserve`, `Reorder`, `Leave the shop`) are guarded by `whenShopReady` / `whenShopAllowsWare` and disabled via `isShopBusy` while `model.shopChoice` is open.
  - Regression tests in `tests/engine/jury.test.ts` and `tests/interface/run-screens.test.ts`.
  - Verification proof at `documentation/verification/2026-12-06-playtest-crook-and-shop-modal.md` (overall verdict: **proven**; C1 proven, C2 proven; both shown able to fail against `472e972` and reproduced).
- **Review status (verified by independent Standards and Specifications reviewers):** 0 open findings (STD-1 through STD-4 and SPEC-1 resolved and verified).
- **Checks (verified by running on the committed tip):**
  - `/opt/homebrew/bin/node ./node_modules/.bin/vitest run --exclude '.delta/**'`: 38 test files, 1084 tests passed.
  - `PATH=/opt/homebrew/bin:$PATH npm run typecheck`: passed.
  - `PATH=/opt/homebrew/bin:$PATH npm run build`: passed.
- **Confirmed intended behaviour (verified by reading engine, interface, and tests):**
  - Four matching dice detect as `fourOfAKind` and display as `"Four of a kind"`; `The Magician` resets Trick Strain; `Triad` and `Soft Landing` match `threeOfAKind` only; Straight/Wild arrangements outscoring Four of a kind are picked automatically.
  - `The Lovers` Parasols persist across rounds and encounters until automatically spent on a failed Heckle or Snub.
  - Under `The Crook`, muted odd dice still form acts scoring base `Applause × Encore` while contributing 0 face×power and no traits.
  - Mid-encounter 10% goal rise is the `critics` Scandal (`goalRaised` updates `model.shown.goal`, plays sound, and logs).
  - `The Hermit` doubles remaining bouquets after paying its price (capped at `+24`), and buying a duplicate Charm when all slots are full stacks onto the existing Charm in both engine and interface.
- **Unrelated untracked files left untouched in the working tree:** `certificat.crt`, `markdopw.md`, `test.html`.

## Decisions

- **Preserve act base scoring for muted dice under The Crook:** kept matching V11 and `tests/engine/jury.test.ts`; only fixed the missing mute check on die-level Charms and retriggers in `src/engine/scoring.ts`.
- **No balance changes:** all tuning numbers and catalogue prices/effects were left untouched.

## Next

1. Push `main` to `origin/main` (immediately following this handoff commit in the current wrap-up).
2. Run any further live playtesting on the updated Effect UI build and investigate new reports as they arise.

## Open questions

None.

## Sources

- Work commit: `156dcea` (`Silence die Charms on muted dice and guard shop actions while a shop choice is open`)
- Verification proof: `documentation/verification/2026-12-06-playtest-crook-and-shop-modal.md`
- Modified files: `src/engine/scoring.ts`, `src/interface/screens.ts`, `src/interface/update.ts`, `tests/engine/jury.test.ts`, `tests/interface/run-screens.test.ts`
- Domain glossary and rules: `CONTEXT.md`, `GUIDELINES.md`, `index.html` (V11 reference)
