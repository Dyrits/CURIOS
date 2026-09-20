# Curios v2 continuation handoff

> **Paths changed on 2026-09-18.** Working notes moved to `.refinement/core-gameplay/`, the nested `prototypes/curios` Git repository was removed, and the triage labels were replaced. Links below were updated and resolve; statements about repository structure, branches, and commit hashes are historical. See [the reorganisation handoff](2026-09-18-0118-repository-reorganisation.md).

Prepared 2026-09-15. The current request is a context handoff after completing the second gameplay prototype. No implementation is running or awaiting approval.

## Workspace and user preferences

Project: `/Volumes/APFS-G-DRIVE/Codelab/Roll'em` (the folder retains the old working title).

Continue in English. The user explicitly wants the prototype and working documents inside this project; they found outside-directory work inconvenient. This portable handoff is in the OS temporary directory only because the invoked handoff skill requests it. Do not relocate the prototype or create another external working directory.

Read the project's [`AGENTS.md`](../../AGENTS.md) and session context instructions. The project inherits a broad parent Git worktree at `/Volumes/APFS-G-DRIVE/Codelab`. Do not stage unrelated parent files or capture prototype work there.

## Completed artifact

The independent prototype repository is `/Volumes/APFS-G-DRIVE/Codelab/Roll'em/prototypes/curios`.

- Branch: `prototype/core-loop-v2`.
- Commit: `0ab3a0b` — `Prototype revised Curios combat, growth, and exponential streaks`.
- Nested worktree was clean when preparing this handoff.
- Open `curios.v2.prototype.html` directly in a browser; no installation or server.
- Version 1 remains unchanged as `curios.v1.prototype.html`, also preserved in commit `3f4c2dd` on `prototype/core-loop`.

From the project root:

```sh
open prototypes/curios/curios.v2.prototype.html
```

## Read these sources, in this order

All paths below are relative to the project root.

1. [`.refinement/core-gameplay/v2/CURRENT-RULES.md`](../../.refinement/core-gameplay/v2/CURRENT-RULES.md) — consolidated current rules, user decisions, explicit prototype assumptions, and provisional tuning. This is the current experiment's primary rules reference.
2. [`.refinement/core-gameplay/v2/FINDINGS.md`](../../.refinement/core-gameplay/v2/FINDINGS.md) — observed calculations, full-run result, browser verification, and remaining human playtest questions. Do not reproduce old numbers as claims about balance.
3. [`prototypes/curios/README.md`](../../prototypes/curios/README.md) — opening instructions and artifact structure.
4. [`backlog/core-gameplay/issues/01-playtest-core-loop.md`](../../backlog/core-gameplay/issues/01-playtest-core-loop.md) — the playtest issue awaiting a human, plus capture pointers.
5. [`CONTEXT.md`](../../CONTEXT.md) — canonical glossary.

For reasoning or chronology, consult [`.refinement/core-gameplay/v2/playtest-review.md`](../../.refinement/core-gameplay/v2/playtest-review.md). It intentionally retains superseded interview alternatives; later decisions override earlier ones. [`backlog/core-gameplay/specification.md`](../../backlog/core-gameplay/specification.md), [original prototype brief](2026-09-15-2234-original-prototype-brief.md), and [`.refinement/core-gameplay/v1/FINDINGS.md`](../../.refinement/core-gameplay/v1/FINDINGS.md) contain the original design or v1 history, with pointers to the replacement rules. Do not accidentally restore predictions, locking, ordinary single damage, face-one income, temporary expiring block rewards, or linear all-different scaling from those historical sections.

[`.agents/handoffs/2026-09-15-2234-v2-return-handoff.md`](2026-09-15-2234-v2-return-handoff.md) already provides an in-project continuation summary. The source-project glossary, interview log, spec pointer, root handoff pointer, and playtest issue were updated without committing at the broad parent repository boundary.

## Current position

The user completed an extensive rule interview and explicitly requested the revised prototype. Version 2 was built as a self-contained HTML file with a DOM-free model, random free play, controlled rolls, eight guided walkthroughs, and visible calculations/state. The original prototype was preserved.

Browser verification included every walkthrough, a complete 14-turn controlled run reaching victory, normal roll/reroll/Trick controls, revival extension, sacrifice/income reporting, and desktop/narrow-screen inspection. The isolated browser used for verification was closed. No formal test files were added, consistent with the prototype skill. Verification details and limitations are in [FINDINGS.md](../../.refinement/core-gameplay/v2/FINDINGS.md).

This is a completed prototype delivery, not a completed balance investigation. No subsequent human v2 playtest feedback has yet been received. Start with the user's next direction or help them playtest and record reactions. Particular questions to explore are listed in [FINDINGS.md](../../.refinement/core-gameplay/v2/FINDINGS.md); avoid reopening decisions merely because an earlier interview section marks them unresolved.

Do not begin a production build or production ticket generation without the user's next instruction. The anticipated route after validating the loop remains specification, tickets, then implementation.

## Suggested skills

Use the Skill tool if available; otherwise read the named skill's SKILL.md before applying it.

- `prototype` — `/Users/dyrits/.claude/skills/prototype/SKILL.md`, logic branch, to iterate the playable experiment. Keep it in the existing project and nested repository, and preserve captures on prototype branches.
- `grill-with-documentation` — `/Users/dyrits/.claude/skills/grill-with-documentation/SKILL.md`, when the user wants to discuss playtest reactions or revise rules; it invokes `grilling` and `domain-modeling`.
- `domain-modeling` — `/Users/dyrits/.claude/skills/domain-modeling/SKILL.md`, for terminology changes. Keep behavioral detail in current rules and findings, not the glossary.
- `ask-someone-else` — `/Users/dyrits/.claude/skills/ask-someone-else/SKILL.md`, if the user asks which workflow comes next.
- `hand-off` — `/Users/dyrits/.claude/skills/hand-off/SKILL.md`, for a further portable context transfer.

When more assumptions are needed for a prototype, label them and distinguish them from approved rules. The user wants exuberant combinations and meaningful choices; do not silently suppress powerful interactions in the name of balance.
