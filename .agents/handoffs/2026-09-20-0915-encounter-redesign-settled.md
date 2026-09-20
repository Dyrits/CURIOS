# Curios — the encounter redesign is settled and recorded

Prepared 2026-09-20 09:15 Europe/Paris.

Supersedes: [2026-09-19-1745-scoring-redesign-drafted.md](2026-09-19-1745-scoring-redesign-drafted.md) as the active continuation pointer. Its account of how the three redesign proposals came to be written still explains their origin, and its "review the redesign one document at a time" instruction is **done** — that review happened across rounds 12 to 17 and overturned the frame all three documents assumed. Earlier handoffs remain historical.

No gameplay was implemented and no prototype was touched. V4 is unchanged and still runs the old model.

## Resume here

Two documents, and the distinction between them matters:

- [`redesign-settled.md`](../../.refinement/core-gameplay/next/redesign-settled.md) — **what is agreed.** One document, the whole model. Read this first.
- [`next-iteration-interview.md`](../../.refinement/core-gameplay/next/next-iteration-interview.md#rounds-12-to-17--the-encounter-redesign) — **why**, round by round, including four reversals that look arbitrary without their reasoning.

The headline: opponent HP is gone. An encounter is a **performance** measured by a rising score bar with a clearing line and a prize line. The opponent announces colour-coded intents — Menace (red, downgrades a die), Nullify (blue, cancels your best group), Hex (violet, opponent-specific) — each cancelled by Breaking it. Escalation is the only clock; there is no turn limit. A turn is one commitment resolved as a cascade, with the engine finding partitions and offering a shortlist.

[`backlog/core-gameplay/specification.md`](../../backlog/core-gameplay/specification.md) is **deliberately stale**. It is accurate for V4 and for everything up to round 11, and wrong about the frame. A replacement is drafted at [`specification-draft.md`](../../.refinement/core-gameplay/next/specification-draft.md) and **not published** — publishing to `backlog/` is an explicit action and was not requested.

## What binds, and what does not

This is the first question a fresh agent will have, because five overlapping documents sit in `next/`.

| Document | Status |
| --- | --- |
| [redesign-settled.md](../../.refinement/core-gameplay/next/redesign-settled.md) | **Binds.** The agreed model. |
| [specification-draft.md](../../.refinement/core-gameplay/next/specification-draft.md) | Binds as a draft. Same content, specification shape. Unpublished. |
| [redesign-scoring.md](../../.refinement/core-gameplay/next/redesign-scoring.md) | Approved **with three amendments stated in its header**. Keep it only for the Value × Force derivation and worked examples; those are written nowhere else. |
| [redesign-play.md](../../.refinement/core-gameplay/next/redesign-play.md) | Partly approved. §1 and §4 approved, **§3 reversed**, §2 and §5 never put to the user and still open. |
| [redesign-catalogue.md](../../.refinement/core-gameplay/next/redesign-catalogue.md) | Its 27 keeps and 23 cuts stand. **None of its effect wordings do.** Its header lists five trigger classes that no longer exist. |
| [next-catalogue-draft.md](../../.refinement/core-gameplay/next/next-catalogue-draft.md) | Pre-redesign, still deliberately unedited across two sessions now. |

[`CONTEXT.md`](../../CONTEXT.md) was rewritten and is current. Eight terms were deleted rather than replaced — `Sacrifice`, `Exhausted die`, `Effective value`, `Full house`, `Special pattern`, `Resolution order`, `Finishing phase`, `Guard` — which is the clearest single signal of how much the redesign removed.

## The open frontier

Carried from the end of [`redesign-settled.md`](../../.refinement/core-gameplay/next/redesign-settled.md). Do not resolve any of it by inference.

1. **All tuning, and this is the big one.** Every number in the game is invalid: clearing and prize lines, escalation cadences, the Break counter's threshold of 4, bounties, starting pool and coins, shop prices. The V4 table was deleted rather than adjusted. `redesign-scoring.md` estimates 1.25× to 2× score inflation, derived algebraically against an implementation that does not exist.
2. **The catalogue rewrite** under the settled model, including the unworded Rare the user proposed in round 14 — "four of a kind is also evaluated as two similar pairs" — whose power swings entirely on whether it scores two extra pair groups or merely triggers pair-tagged bonuses.
3. **Which regular opponents carry Hexes**, and **which one escalates by quality** rather than quantity. Neither is assigned.
4. **Menace versus Threat.** *Menace* is the French noun; the glossary already carries an `_Avoid_` convention for this exact problem at Brelan.
5. **How far the performance frame reaches.** Opponent names and the meadow biome have not been reconsidered.
6. **Starting identities** in `redesign-play.md` §5, whose arithmetic moved when d4s gained Value but no Force.
7. **Momentum and breaking dice**, asked in round 11 and never answered: whether breaking dice should neither raise the Momentum target nor supply credit.

## Verification

Structural only, and complete for what it covers.

- 89 Markdown links across the eight changed files resolve, paths and anchors both. A checker lives at `/tmp/linkcheck.py`; its slug rule maps **each space to its own hyphen**, so an em dash in a heading produces a double hyphen. Getting that wrong produces a false positive.
- Retired vocabulary greps clean. Every surviving `sacrifice`, `exhaust`, `damage` or `Guard` in the current documents is a deletion-table row, an `_Avoid_` line, or an explicit "no longer exists" statement.
- No V4 tuning number migrated into the specification draft.

**Not verified, and unverifiable today:** no gameplay was validated, no prototype run, no model checks. The score inflation figure is design arithmetic, not evidence. Nothing in the settled model has been played by anyone.

One process note worth keeping: `sed -i '' 's/\bword\b/.../'` **silently does nothing** on macOS — BSD sed has no `\b`. It reported success and changed nothing, and only a follow-up grep caught it. Use `perl -pi -e` for word-boundary replacements in this repository.

## Collaboration guidance

Carried forward and confirmed again this session:

- **Two or three questions per round.** Asked for explicitly in round 11 and it held; rounds 12 to 17 each ran three or fewer and moved faster than any earlier round.
- **Unhedged opinions when asked**, and a recommendation attached to every question rather than a menu.
- **Concise effect wording**, one sentence where possible.

New and important: **the user reverses recommendations freely and expects the reversal recorded, not smoothed over.** Four happened this session — the turn limit, Momentum's timing, the Break reward, and the Hex bounding rule. Each was recorded with the argument that beat it, because the conclusions look arbitrary otherwise. The user also proposes better mechanics than the ones offered (the Break counter and the Menace downgrade both came from them and both improved the design), so treat their counter-proposals as first-class rather than as objections to answer.

## Working state

`main`, clean after this commit, pushed to `origin/main`. Committed this session: the six modified and two new documents listed above, plus this handoff.

`.opencode/` remains untracked and was not created by any recent session.

## Suggested skills

Call these through the Skill tool:

- **grilling** — the catalogue rewrite is the next interview and it is large: 48 entries against a model where five trigger classes vanished. Small rounds.
- **domain-modeling** — [`CONTEXT.md`](../../CONTEXT.md) is current as of this session, but the catalogue rewrite will move terms again, and the Menace/Threat question is open in it.
- **prototype** — **still not authorized.** No scope has been approved, and the tuning gap means a prototype would be inventing every number it runs on.
- **frontend-design** — the cascade and the live Value/Force display are the point of the rescore and are entirely undesigned. So is the intent colour system and the escalation countdown.
- **hand-off** — for the next versioned file in this directory.
