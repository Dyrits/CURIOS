# Proof: Crook muted dice and shop-choice modal guard

- **Verdict:** proven
- **Work:** working tree on `472e972f6bca7e2fdbe5f55ea790a77febdbea79`
- **Agreement:** Playtest investigation request: fix real bugs among four reported issues without changing balance, and add a regression test for each real fix (muted odd dice under The Crook must not trigger die Charms or retriggers; resource-costing shop actions must not charge bouquets while the shop-choice modal is open).
- **Environment:** macOS, Node 26.12.1 (`/opt/homebrew/bin/node`), Vitest 5.0.3, TypeScript 7.0.2, Vite 8.3.5.
- **Date:** 2026-12-06

## Claims

| # | Claim | Source | Verdict |
| --- | --- | --- | --- |
| C1 | Under The Crook, muted odd dice do not trigger die-level Charms or retriggers, while unmuted even dice still trigger their die Charms and the odd Pair still scores its base Applause × Encore. | Playtest item 3, V11 reference (`index.html:916`), `src/engine/scoring.ts` | proven |
| C2 | While the shop's `shopChoice` modal is open, other shop actions (`Refresh`, buying another ware, `Sell`, `Reserve`, `Reorder`, `Leave the shop`) do not go through or charge bouquets, their buttons are disabled, and cancelling (`DroppedShopChoice`) unblocks them. | Playtest item 4, `src/interface/update.ts`, `src/interface/screens.ts` | proven |

## Evidence

### C1: Muted odd dice under The Crook do not trigger die Charms or retriggers

- **Check:** `/opt/homebrew/bin/node ./node_modules/.bin/vitest run --exclude '.delta/**' tests/engine/jury.test.ts -t "silences die Charms"`
- **Shown able to fail:** Before-and-after in a detached worktree at `472e972` with `tests/engine/jury.test.ts` copied in: failed with `AssertionError: expected { act: 'pair', ... } to match object { applause: 12, encore: 2 }` — received `{ applause: 56, encore: 30 }` because `Odd Fellow`, `Snake Eyes`, and `Small Wonders` fired on the muted 1s.
- **Result:** Exit code `0`; `1 passed | 53 skipped (54)` on the end state.
- **Reproduced:** Fresh-context subagent ran the proof; `tests/engine/jury.test.ts` matched (`1 passed | 53 skipped (54)`, exit `0`), and re-verified with `--exclude '.delta/**'` so stale worktrees under `.delta/` are excluded.

### C2: Shop actions do not charge bouquets while the `shopChoice` modal is open

- **Check:** `/opt/homebrew/bin/node ./node_modules/.bin/vitest run --exclude '.delta/**' tests/interface/run-screens.test.ts -t "does not charge bouquets"`
- **Shown able to fail:** Before-and-after in a detached worktree at `472e972` with `tests/interface/run-screens.test.ts` copied in: failed with `AssertionError: expected 18 to be 20` because `ClickedRefresh()` charged 2 bouquets while `shopChoice` was open.
- **Result:** Exit code `0`; `1 passed | 30 skipped (31)` on the end state.
- **Reproduced:** Fresh-context subagent ran the proof; `tests/interface/run-screens.test.ts` matched (`1 passed | 30 skipped (31)`), and re-verified with `--exclude '.delta/**'` (without it, vitest also ran a stale Foldkit copy under `.delta/`).

## Regressions

| Check | Command | Starting commit | End state |
| --- | --- | --- | --- |
| Full test suite | `/opt/homebrew/bin/node ./node_modules/.bin/vitest run --exclude '.delta/**'` | pass (38 files, 1082 tests) | pass (38 files, 1084 tests) |
| Typecheck | `PATH=/opt/homebrew/bin:$PATH npm run typecheck` | pass | pass |
| Build | `PATH=/opt/homebrew/bin:$PATH npm run build` | pass | pass |

## Not proven

None.

## Reproduce

```sh
/opt/homebrew/bin/node ./node_modules/.bin/vitest run --exclude '.delta/**' tests/engine/jury.test.ts -t "silences die Charms"
/opt/homebrew/bin/node ./node_modules/.bin/vitest run --exclude '.delta/**' tests/interface/run-screens.test.ts -t "does not charge bouquets"
/opt/homebrew/bin/node ./node_modules/.bin/vitest run --exclude '.delta/**'
PATH=/opt/homebrew/bin:$PATH npm run typecheck
PATH=/opt/homebrew/bin:$PATH npm run build
```

## New files

None (regression tests were added to existing `tests/engine/jury.test.ts` and `tests/interface/run-screens.test.ts`).
