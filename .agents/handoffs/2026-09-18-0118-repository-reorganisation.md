# Repository reorganisation and agent-skill setup refresh

> **Superseded by [2026-09-18-0130-documentation-consolidation.md](2026-09-18-0130-documentation-consolidation.md)**, the active continuation pointer. This file remains the detail record for the structural changes.
2026-09-18. Structural session only: no gameplay decision, rule, or prototype behaviour changed.

## What changed

**Branches.** `prototype/adventure-v4` was fast-forwarded into `main` at `95e7b8a`. `main` is now the working branch. Nothing was pushed.

**Nested repository removed.** `prototypes/curios/` was a second Git repository with no remote, four branches, and a HEAD lagging behind the parent. Its `.git` was deleted. Every file it tracked was already committed in this repository, so no content was lost, but the per-version hashes cited in the playtest issues (`3f4c2dd`, `0ab3a0b`, `c45448c`, `82141ce`) no longer resolve. The artifacts themselves are in this repository's history from `afb5831` onward. Those citations now carry an explicit note.

**Documents sorted** into the three roles the agent skills expect:

- `backlog/core-gameplay/` — the published tracker record: `specification.md` (renamed from `specifications.md`) and `issues/01`–`03`.
- [`.refinement/core-gameplay/`](../../.refinement/core-gameplay) — working material, in one folder per iteration (`v1`, `v2`, `v3`, `v4`, `next`). Each folder holds the interview that designed that version and the evidence it produced; [its README](../../.refinement/core-gameplay/README.md) indexes them.
- `prototypes/curios/` — runnable artifacts only: the four `.html` files and `README.md`.
- `.agents/handoffs/` — gained the v2 return handoff, renamed to the dated convention.

Every cross-reference was rewritten and all Markdown links in the repository now resolve.

**Agent-skill configuration refreshed** to the current skill generation. `documentation/agents/triage-labels.md` was replaced by `triage-roles.md`; the five old labels are gone. The three issues moved from `Status: ready-for-human` to `Category: enhancement` + `Status: ready`. The new role set has no human/agent split, so that distinction is no longer recorded. `issue-tracker.md` was regenerated from the local-Markdown template with the refinement workspace section appended, and `domain.md` now points at `documentation/architecture-decision-record/`. [`CLAUDE.md`](../../CLAUDE.md) is canonical; [`AGENTS.md`](../../AGENTS.md) is a pointer to it.

## What to know before continuing

[`backlog/core-gameplay/specification.md`](../../backlog/core-gameplay/specification.md) was rewritten later the same day and now carries the settled rules through next-iteration round 10, marking V4 tuning and open questions separately. [`.refinement/core-gameplay/next/next-iteration-interview.md`](../../.refinement/core-gameplay/next/next-iteration-interview.md) remains the decision ledger and `next-catalogue-draft.md` the catalogue still under review.

Drafting now happens in `.refinement/`; writing to `backlog/` requires an explicit request to publish.

No ADRs exist yet, and `documentation/architecture-decision-record/` was deliberately not created empty.
