# Return handoff: Curios gameplay experiment v2

> **Paths changed on 2026-09-18.** Working notes moved to `.refinement/core-gameplay/`, the nested `prototypes/curios` Git repository was removed, and the triage labels were replaced. Links below were updated and resolve; statements about repository structure, branches, and commit hashes are historical. See [the reorganisation handoff](2026-09-18-0118-repository-reorganisation.md).

The revised prototype is implemented at [`prototypes/curios/curios.v2.prototype.html`](../../prototypes/curios/curios.v2.prototype.html) inside the project, in its independent local repository on branch `prototype/core-loop-v2`. Open the HTML directly; see [README.md](../../prototypes/curios/README.md). No installation or remote publication is needed. Keep prototype work in this project, as the user explicitly requested.

Eight walkthroughs and a three-opponent free-play run cover the revised rules. [CURRENT-RULES.md](../../.refinement/core-gameplay/CURRENT-RULES.md) is the consolidated current reference; it separates assumptions from user decisions. [FINDINGS-v2.md](../../.refinement/core-gameplay/FINDINGS-v2.md) records observed arithmetic, the complete controlled run, browser verification, and remaining human playtest questions. Enjoyment and balance remain unresolved.

Version 1 is preserved unchanged in `curios.prototype.html`, with its original findings and commit `3f4c2dd` on `prototype/core-loop`. Its predictions, locking, single damage, and one-face payouts are historical. The chronological review contains superseded alternatives; use [CURRENT-RULES.md](../../.refinement/core-gameplay/CURRENT-RULES.md) when implementing further prototype changes.

Original references:

- Original scope: [`backlog/core-gameplay/specification.md`](../../backlog/core-gameplay/specification.md)
- User's design revisions: [`.refinement/core-gameplay/playtest-review.md`](../../.refinement/core-gameplay/playtest-review.md)
- Domain glossary: [`CONTEXT.md`](../../CONTEXT.md)
- Original handoff: [original prototype brief](../../.agents/handoffs/2026-09-15-2234-original-prototype-brief.md)
- Playtest issue and capture pointer: [`backlog/core-gameplay/issues/01-playtest-core-loop.md`](../../backlog/core-gameplay/issues/01-playtest-core-loop.md)

Next session: play the revised loop with the human, especially exponential all-different at different pool sizes, defense rewards, growth revival, and unused income. Record reactions and explicit decisions. Only proceed to production specification when the human is ready. Do not branch, stage, or commit at the source folder's inherited `/Volumes/APFS-G-DRIVE/Codelab` Git boundary; capture prototype work in the nested repository.

Suggested skills:

- `prototype` (`/Users/dyrits/.claude/skills/prototype/SKILL.md`), logic branch, for further gameplay experiments.
- `domain-modeling` if playtesting changes canonical terminology; keep numerical findings out of the glossary.
- `hand-off` (`/Users/dyrits/.claude/skills/hand-off/SKILL.md`) for a subsequent context transfer.

Verification: all eight walkthroughs ran through actual browser controls without page exceptions; a complete controlled browser run reached victory; desktop and mobile screenshots were inspected. See [FINDINGS-v2.md](../../.refinement/core-gameplay/FINDINGS-v2.md) for limits. No formal tests were added. The prototype stays throwaway; future production work should absorb only validated decisions.
