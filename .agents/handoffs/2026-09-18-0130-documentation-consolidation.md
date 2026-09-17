# Curios — documentation consolidated, design frontier unchanged

Prepared 2026-09-18 01:30 Europe/Paris.

Supersedes: [2026-09-18-0118-repository-reorganisation.md](2026-09-18-0118-repository-reorganisation.md), written earlier in the same session and now folded into this one.

**Continuation point for the actual work: [2026-09-17-2358-v4-catalogue-continuation.md](2026-09-17-2358-v4-catalogue-continuation.md).** Its "Resume here" reading order, verification limits, and collaboration guidance all still hold — read it, do not reconstruct it from here. Two of its sections carry dated `Update 2026-09-18` corrections written this session; trust those over the surrounding 2026-09-17 text.

This session changed no gameplay rule, tuning value, or prototype behaviour. It was repository structure, document sorting, and one specification rewrite.

## Resume here

The design frontier is exactly where 2026-09-17-2358 left it, minus the two questions it listed as open:

- Approved round 9 answered both. Momentum resets **one chosen owned Trick**; all four Tricks use **free → 2 → 4 → 6…** with independent per-encounter counters.
- Round 10 then moved Conductor to F12 as a face trait, rejected Recast, and approved Full Bloom and Encore. **D12 (whole-die trait) and T04 (Trick) are empty slots** awaiting replacements. Spare Ribbon is still unexplained and unapproved.

Next: review the Revised and New catalogue entries and their consequential interactions, fill D12 and T04, and settle the interaction questions listed in the specification. Then a final shared-understanding review before any V5 scope is proposed. **No next prototype is authorized.**

## What changed this session

Four commits, `95e7b8a..bab2075`, all on `main` and pushed.

1. **Branch merged.** `prototype/adventure-v4` fast-forwarded into `main`. The branch still exists locally and on `origin`; nothing has been deleted.
2. **Nested repository removed.** `prototypes/curios/` had its own `.git` with no remote, lagging behind. Deleted. All content was already committed here, but its per-version hashes (`3f4c2dd`, `0ab3a0b`, `c45448c`, `82141ce`) no longer resolve. Every citation of them now says so.
3. **Documents sorted** into the roles the agent skills expect. See [`.refinement/core-gameplay/README.md`](../../.refinement/core-gameplay/README.md) for the per-iteration layout and reading order; it is the index, not this file.
4. **Agent configuration refreshed** to the current skill generation: `triage-roles.md` replaced `triage-labels.md`, the issue-tracker conventions were regenerated with the refinement workspace appended, and `CLAUDE.md` became canonical with `AGENTS.md` pointing at it. Details in [2026-09-18-0118-repository-reorganisation.md](2026-09-18-0118-repository-reorganisation.md).
5. **[`backlog/core-gameplay/specification.md`](../../backlog/core-gameplay/specification.md) rewritten** from the settled decisions through next-iteration round 10. It had still described V1/V2. It now marks three levels of certainty — settled, delegated V4 tuning, open — and flags which settled rules are **not** implemented in V4. Read it for what is decided; read `.refinement/` for how and why.

## Boundaries the rewrite deliberately respected

- The 76-effect catalogue was **not** absorbed into the specification. Its Revised and New entries are unreviewed, and publishing them would convert proposals into settled facts. The specification points at the draft and says the effects are not settled there.
- Historical handoffs were not rewritten. The five written before this session carry a dated banner: their links resolve, but their claims about repository structure, branches, and commit hashes are historical. Verbatim `git status` snapshots inside them were annotated, not edited.
- `.refinement/core-gameplay/` still has no `specification.md`. Drafting happens there; `backlog/` is reached only through an explicit publish.

## Working state

`main` at `bab2075`, clean, in sync with `origin/main`. `prototype/adventure-v4` still exists local and remote.

**Anomaly worth knowing.** Partway through the sorting, files were renamed on disk outside this session's edits — `FINDINGS-v2.md` → `v2/FINDINGS.md`, `PLAYTEST-2026-09-15.md` → `v2/2026-09-15-PLAYTEST.md`, `playtest-review-v3.md` → `v3/playtest-review.md`. Content was verified intact and correctly matched to each version before those names were adopted as the target. If a file appears under an unexpected name, check `git log --follow` before assuming it was lost. The cause was not identified; it may have been concurrent user activity.

Every Markdown link in the repository was verified to resolve, including in-document anchors. Re-verify after bulk edits rather than trusting this.

## Verification

No gameplay verification was performed or attempted this session. V4's limits are unchanged and recorded in [`.refinement/core-gameplay/v4/FINDINGS.md`](../../.refinement/core-gameplay/v4/FINDINGS.md): complete browser adventure, revised controls, drag, portrait rendering, and real touch remain unvalidated. Do not conflate reducer observations with browser playthroughs.

The specification rewrite was checked against its sources by reading them in full, not by any automated means. If a rule there looks wrong, the refinement documents win and the specification should be corrected.

## Collaboration guidance

Carried forward unchanged from [2026-09-17-2358](2026-09-17-2358-v4-catalogue-continuation.md#collaboration-guidance) — originality and effect synergies over another pass of damage and coin bonuses, concise effect wording, no silent acceptance of proposals, regular concrete progress updates.

One addition from this session: the user asks clarifying questions up front and interrupts to redirect scope rather than letting work run wide. Ask the genuinely branching questions before starting, then deliver the whole thing.

## Suggested skills

Call these through the Skill tool:

- **grilling** — resume the decision frontier and seek explicit shared-understanding confirmation before proposing implementation.
- **domain-modeling** — when terminology settles; keep detailed effect specifications out of [`CONTEXT.md`](../../CONTEXT.md).
- **to-specifications** / **to-tickets** — only once a V5 scope is confirmed. Both draft into `.refinement/` and publish to `backlog/` only on an explicit request.
- **prototype** — only after the next prototype is explicitly authorized; preserve historical artifacts and distinguish model evidence from browser evidence.
- **frontend-design** — when implementing the game-oriented presentation, trait inspection, and effect previews.
- **hand-off** — for the next versioned handoff in this directory.
