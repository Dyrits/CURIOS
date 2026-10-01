# Review and refactor of the V11 parity pass

Range `e5d1e11..cb3e9d4` (`src` and `tests`), reviewed 2026-10-02 against `GUIDELINES.md` and the V11 prototype. Draft, kept in refinement.

## Checks

Typecheck clean, 1071 of 1071 tests, `npm run build` succeeds, before and after. The refactors are uncommitted. The reviewers were not re-consulted after the edits.

## Standards

Applied: `CHARM_COUNT_TEXT` and `CHARM_TONE` as `Record<CharmEffect, …>` (S2, part); `parasolText` (S11, part); `picksOf` renamed `diceTaken` and the `Armed` type named (S10, part).

Accepted, not done: shown text into tables (S1); remaining closed-union switches in `regions.ts`, `screens.ts`, `update.ts` (S2); dropping the `'gilder'` fallback in `heldAlteration` (S3); the engine exposing how many dice an Alteration takes instead of `max === 2` (S4); `Shift` type, held-Trick helper, module split (S8, S9, S13); the other renames (S10); mirrored button loops (S11); `charmById` called twice and merged icon cases (S12).

Dismissed or deferred: past commit hygiene (S7); `Id` renames, waiting on the decision about existing names (S5); a fixture helper for `tests/interface/cascade.test.ts` (S6).

Worst remaining: S3.

## Specifications

The previous review's P2 (counts of 1 hidden) and P4 ("Shattered!", "Again!" unrequested) were wrong: V11 does both. Open, all red/green work, tracked in issue 22:

- P1 Commit's total appears at its final value; V11 ramps it in 14 steps of 18 ms.
- P3 Pacing differs from V11: `ENSEMBLE_MS` 450 against 280, `ACT_MS` 500 against 200–300, Éclat reuses 450 against 260/400, added counts 230 against 210/240. Only `MULTIPLIED` and `LEAD` match.
- P5 Floater stacking is untested and `floatOverDie` does not clamp to the stage (`FINDINGS.md:32`).
- P6 A lone Éclat floats at the stage centre and ignores the sign and the shake V11 uses.
- P7 V11's "Muted" count has no counterpart in `src`; whether the engine emits an event for it is unchecked.
- P8 The new cascade sounds are untested.

Worst remaining: P3.
