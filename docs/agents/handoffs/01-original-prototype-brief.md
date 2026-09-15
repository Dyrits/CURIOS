> Historical handoff 1 of 3. This preserves the original prototype brief; its rules and branch references describe an earlier experiment. For continuation, start with [handoff 03](03-post-v2-design-and-ux.md). Relative Markdown links have been adjusted for this directory.

# Curios gameplay prototype handoff

## Mission

Continue with the prototype in `prototypes/curios/` to answer: **Does the agreed core loop create enjoyable, understandable choices between scoring groups, sequencing, predictions, and economic investment?**

The revised prototype is built; see [the return handoff](../../../prototypes/curios/RETURN-HANDOFF.md), [current rules](../../../prototypes/curios/CURRENT-RULES.md), and [v2 findings](../../../prototypes/curios/FINDINGS-v2.md). On 2026-09-14 the user requested moving this handoff and the prototype into the current project. That request supersedes the original requirement to work outside this folder. The remaining sections preserve the original experiment's design brief; its predictions, locking, single damage, and one-face income were replaced during the subsequent interview.

## Source documents — read before building

Original project: `/Volumes/APFS-G-DRIVE/Codelab/Roll'em` (the directory still uses the old working title).

- [Design draft and approved first playable scope](/Volumes/APFS-G-DRIVE/Codelab/Roll'em/.scratch/core-gameplay/spec.md): primary reference for scoring, progression, inventory, encounters, economy, predictions, and the approved scope. Read the entire file, including unresolved items and the scope at the end.
- [Domain glossary](/Volumes/APFS-G-DRIVE/Codelab/Roll'em/CONTEXT.md): canonical vocabulary and additional agreed behavior, including the turn's optional rerolls and defeat when all dice are locked. Read alongside the draft, which is not yet a complete implementation specification.
- [Agent instructions](/Volumes/APFS-G-DRIVE/Codelab/Roll'em/AGENTS.md) and [Claude instructions](/Volumes/APFS-G-DRIVE/Codelab/Roll'em/CLAUDE.md).
- [Local issue tracker conventions](/Volumes/APFS-G-DRIVE/Codelab/Roll'em/docs/agents/issue-tracker.md) and [domain-document rules](/Volumes/APFS-G-DRIVE/Codelab/Roll'em/docs/agents/domain.md).

Use these references rather than reconstructing the rules from this handoff. The draft is a living record; sections about general future possibilities may be narrower in the approved first playable scope. In particular, read the approved scope when deciding which candidate effects belong in the prototype.

## Design intent that should guide the test

The player wants exuberant combinations and powerful rule-changing rewards, not a tightly restrained puzzle. Some apparently exploitable strategies were discussed and intentionally retained. Test their consequences rather than silently removing them for balance. In particular, preserve the accepted prediction behavior for singles and locked results, and use the latest inventory and Trick-use rules in the source documents rather than earlier assumptions.

The point of this prototype is to expose trade-offs and tuning needs. Finished art, a production architecture, and a large content catalogue are not prerequisites. Keep experimental numerical choices visibly distinct from agreed rules.

## Suggested skills

Invoke these through the Skill tool if available; otherwise read and follow their SKILL.md files.

1. **prototype** — `/Users/dyrits/.agents/skills/prototype/SKILL.md`. Use the **logic/state-model branch**, reading its `LOGIC.md` before implementation. We are testing gameplay, not choosing between art directions. Its prescribed single-HTML, free-play and guided-walkthrough format is suitable here.
2. **domain-modeling** — `/Users/dyrits/.agents/skills/domain-modeling/SKILL.md`, when playtesting settles or changes terminology. Keep the source glossary a glossary; put behavior and tuning findings in the prototype findings document.
3. **handoff** — `/Users/dyrits/.agents/skills/handoff/SKILL.md`, at the end, to return findings and a pointer to the runnable prototype to the original design thread.

After the prototype answers the questions, the anticipated production route is `to-spec` → `to-tickets` → `implement`. Do not treat that later route as the current task or begin a full production build now.

## Questions and guided scenarios

These are proposed experiments, not extra game rules:

1. **Do competing builds have real opportunities?** Compare singles, repeated pairs, and straights against the same encounters and controlled rolls, both before and after acquiring relevant rewards. Record when one strategy dominates and why.
2. **Can a player understand resolution order?** Provide a roll with several legal partitions. Show how reordering groups changes damage, streak state, cumulative progression, and money before commitment. Verify the exact-value streak behavior is legible.
3. **Does prediction feel like a meaningful commitment?** Exercise success, failure, an alternative legal partition, and the intentionally guaranteed singles route. Show the final turn modifier separately from group calculations.
4. **Does locking create pressure without making the player helpless?** Walk through partial locking, the final frozen turn, and victory recovery. Include an all-matching result containing locked dice to inspect growth timing. Advanced destructive attacks can remain outside the first playable scope.
5. **Are upgrades desirable for different strategies?** Compare mixed die sizes and use of manipulation effects. Make it possible to inspect the benefit of higher values alongside the cost to matching reliability.
6. **Does money compete with immediate damage?** Compare resolving money-producing groups with preserving a streak, then spending versus depositing during the approved short run. Expose carried money, bank principal/balance, and credited interest separately.
7. **Are multiple Charm copies worth acquiring?** Use the small test catalogue to explore stacking and one cross-effect combination. Label each test effect's stacking rule explicitly rather than implying all effects scale the same way.

Provide reset and controlled-roll/scenario controls for repeatable comparisons, as well as ordinary random free play. Surface the relevant state and per-resolution calculation trail. Record observations; do not claim the game is balanced merely because arithmetic works.

## Open details and prototype assumptions

Start with unresolved details listed in the design draft. Additional practical boundaries to make explicit include how a full-pool prediction interacts with leaving dice unused, whether queued groups finish resolving after lethal damage, and when a newly earned die becomes available relative to an opponent's pending attack.

Enemy health, prices, exact test Charm effects, and any missing manipulation-effect bounds need provisional values. Keep them easy to adjust. For mechanical ambiguities that materially change a scenario, ask the user a focused question or label the assumption and its impact clearly; do not present an assumption as an earlier agreement.

## Directory and Git boundary

The source folder currently inherits a Git worktree rooted at `/Volumes/APFS-G-DRIVE/Codelab`, which contains unrelated projects. It is not a standalone application repository. Do not create prototype branches, stage files, or commit at that broad parent boundary.

Work in `prototypes/curios/` inside this project. It retains its own appropriately scoped Git repository on branch `prototype/core-loop`; use that repository when capturing prototype changes. Preserve the runnable prototype and findings there as a primary source. No remote publication is requested.

## Expected return

- A runnable prototype and brief instructions for opening it.
- Guided scenarios and free play covering the core questions.
- A findings document distinguishing observed behavior, unresolved questions, provisional tuning, and user-approved changes.
- A return handoff linking the prototype directory/branch, findings, and original source documents, so the original thread can proceed to a production spec without losing the experiment.
