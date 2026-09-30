# All 21 tickets done; review and publication next

Prepared 2026-09-30 20:14 Europe/Paris.

Supersedes: [2026-09-30-2010-ticket-20-run-screens.md](2026-09-30-2010-ticket-20-run-screens.md).

## Resume here

Every ticket of [.refinement/core-gameplay/issues/](../../.refinement/core-gameplay/issues/) is implemented on `main` and every acceptance box is checked (the ticket files keep notes at their bottom on what was decided and what is left out). 985 tests pass and the typecheck is clean for engine, tools and interface. `npm run bot -- 200` reads 13 wins in 200 runs (`.refinement/core-gameplay/engine-bot/FINDINGS.md`).

Ticket 21: `settings.ts`, `save.ts`, `sound.ts`, Commands `SaveText` and `ForgetKey`, Model fields `settings`, `settingsOpen`, `actions`, `dirty`, `saved`; the title offers "Continue the run"; notes at the bottom of ticket 21.

## Next

1. **`/code-review-and-refactor`** over the whole run (it was deferred to the end, as `/implement` asks). Things already known: `src/interface/regions.ts` and `screens.ts` are long; `update.ts` carries many near-identical message handlers; `src/engine/encounter.ts` and `round.ts` grew large with the Bow, Jury and Charm hooks; Prettier was never applied to the repository (`npx prettier --check` flags many files).
2. **Publishing**: the specification and the 21 tickets are still `Status: draft` in `.refinement/core-gameplay/`; nothing is in `backlog/core-gameplay/issues/` beyond the three old playtest issues. Publishing needs the user's explicit word (the `to-tickets` skill crosses that boundary only on request): copy to `backlog/core-gameplay/`, resolve numbers against the old `01` to `03`, set `Status: ready`, link the drafts.
3. **Questions for the user**: the two answer-31 inferences in ticket 08 (implemented as stated, unconfirmed); five rulings made by agents (Lead act before Charms, Steel after Charms, Glass before Charms, a Parasol earned this turn wards this turn, a Favour Alteration emits `alterationTaken`); the V11 versus ledger differences listed in ticket 12 and ticket 17.
4. **Not built**: Capacitor and Tauri wrappers (no ticket; they need the mobile layout), a mobile layout, the installed Foldkit skills (the user runs `/plugin marketplace add foldkit/foldkit` then `/plugin install foldkit-skills@foldkit`), vendoring Foldkit's source as a subtree (`git subtree add --prefix=repos/foldkit https://github.com/foldkit/foldkit.git "foldkit@0.163.0" --squash`; not needed so far, the package's typings sufficed).
5. No draft PR exists (`gh` is not installed); work went straight to `main`.

## Facts a fresh agent would not guess

- Stage by path, never `git add -A`; `.claude/` is ignored. Interface test helpers are in `tests/interface/support.ts`; story tests that assert Commands need the model muted and clean (see `encounter-screen.test.ts`).
- Visual checks: `npx vite src/interface --port 5199` and a Chrome DevTools script (`/tmp/cdp/shot.mjs`, not committed) for screenshots, clicks, drags and reloads; `npm run build` output needs an HTTP server, not `file://`.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Suggested skills

code-review-and-refactor, then to-tickets only if the user asks to publish; unslop for prose.
