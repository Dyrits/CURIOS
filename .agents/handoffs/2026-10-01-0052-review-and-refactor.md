# Review and refactor done on the whole run

Prepared 2026-10-01 00:52 Europe/Paris.

Supersedes: [2026-09-30-2014-ticket-21-settings-sound-save.md](2026-09-30-2014-ticket-21-settings-sound-save.md).

## Resume here

All 21 tickets are implemented and their boxes checked; `/code-review-and-refactor` ran over the whole run (fixed point 5d3efde) with a Standards and a Specifications reviewer, and both verified the result. 1002 tests pass, typecheck clean. Nothing is published to `backlog/`, no draft PR exists (`gh` is not installed).

## Specifications axis: 7 findings, all resolved

- **P1** hidden dice (Stage fright, The Fog) now show "?" and are left out of every preview (`seenState` in `playback.ts`); the engine still counts them on commit.
- **P2** "A word with the Jury" taken the round before the Jury left the old rule and goal on the offer: fixed in `taking-favours.ts` (`withRuleOnOffer`, and the `roundOffered` event tells the new offers); tests at the end of `tests/engine/jury.test.ts`.
- **P3** Rainy Day can be paid from the Heckle band (engine query `ransomOffer`). **P4** stacked Nudge and Whistle offer a step count per copy. **P5** choice bands name Alterations, Sleeves and Charms and carry tooltips (the full-pool band keeps "→ discarded"). **P6** the save stores the tuning table (`SAVE_VERSION` 2) and a corrupt save is discarded, not a crash. **P7** bot docs fixed.
- Also fixed: a third Sleeve could not be replaced (answer `replace` was typed `0 | 1`); a bad Sleeve index now rejects as `noSuchSleeve`.

## Standards axis: applied, dismissed, still open

- **Applied:** dead code and unused exports removed; `awaiting` field removed; exhaustive switches (`sound.ts`, `tricks.ts`); `REJECTION_TEXT` record; `layout.ts` constants; shared `unborrowed`, `mapTricks`, `isAction`, `ACT_NAMES`; the interface and the bot read Charm slots, sale prices and round layout from the engine (`charmSlotsOf`, `sellValue`, `ROUNDS`), which also fixed a wrong sale price on screen.
- **Deferred, real but large:** D2 tests calling engine helpers directly instead of `apply`; D6 Spectacle and Patronage magnitudes as tuning data; D7 rename `TrickStack`; S1 one shared `Draws` random helper; S2 one `Outcome` type for `{state, events}`; S5 a `CharmId` type and a typed `Ware`; S9 shared `pill` and `banner` helpers in `view.ts` and a `performWhenIdle` in `update.ts`; S11 to S15, S19, S21 smaller duplications and the size of `charms.ts`.
- **Left in the interface (D4 rest):** die `size` and `borrowed` reads repeated in six places (an engine query would serve), `size < 12` literals, the six-request literal.

## Next

1. Publishing the specification and tickets to `backlog/core-gameplay/` only on the user's explicit word (resolve numbers against the old `01` to `03` playtest issues, set `Status: ready`).
2. The user's decisions still open: ticket 08's two answer-31 inferences (implemented as stated), five agent rulings on scoring order (see earlier handoffs), the V11 versus ledger differences in tickets 12 and 17.
3. Not built: Capacitor and Tauri wrappers, a mobile layout, installing the Foldkit plugin (`/plugin marketplace add foldkit/foldkit`, `/plugin install foldkit-skills@foldkit`; the user runs these).

## Facts a fresh agent would not guess

- Stage by path, never `git add -A`; `.claude/` is ignored. Interface test helpers in `tests/interface/support.ts`; a choice band renders only when the model is idle, so tests call `settled(...)` first.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Suggested skills

to-tickets only when the user asks to publish; code-review-and-refactor again for the deferred Standards items; unslop for prose.
