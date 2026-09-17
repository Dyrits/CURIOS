# Curios — V4 delivered, next catalogue under review

> **Paths changed on 2026-09-18.** Working notes moved to `.refinement/core-gameplay/`, the nested `prototypes/curios` Git repository was removed, and the triage labels were replaced. Links below were updated and resolve; statements about repository structure, branches, and commit hashes are historical. See [the reorganisation handoff](2026-09-18-0118-repository-reorganisation.md).

Prepared 2026-09-17 23:58 Europe/Paris.

Supersedes: [2026-09-15-2234-post-v2-design-and-ux.md](2026-09-15-2234-post-v2-design-and-ux.md) as the active continuation pointer; earlier handoffs remain historical. Handoffs now live in `.agents/handoffs/`, preserving the repository's shared Git history convention.

## Resume here

Continue the design interview and catalogue review, not prototype implementation yet. The user authorized a 76-effect draft and requested that their inline comments be incorporated and removed. That rewrite is complete. V4 remains the runnable comparison artifact; no V5 implementation has been authorized after a final shared-understanding review.

Read in order:

1. Root [`AGENTS.md`](../../AGENTS.md) and its linked repository conventions.
2. [Next-iteration interview](../../.refinement/core-gameplay/next/next-iteration-interview.md): decision ledger and open frontier. Later rounds supersede earlier proposals. Round 5 preserves the substance of the user's removed inline comments; rounds 6–8 settle the latest terminology and economy changes.
3. [Clean catalogue](../../.refinement/core-gameplay/next/next-catalogue-draft.md): all 48 Charms, 12 whole-die traits, 12 face traits, 4 Tricks. Retained/Revised/New labels distinguish reviewed directions from proposals. The newly introduced effects, five fusion recipes, duplicate-offer assistance, and several interactions remain unapproved.
4. [CONTEXT.md](../../CONTEXT.md): glossary reflects the next design, not necessarily executable V4 behavior.
5. When comparing or modifying V4, read [FINDINGS.md](../../.refinement/core-gameplay/v4/FINDINGS.md), [V4 interview](../../.refinement/core-gameplay/v4/first-playable-interview.md), and [playtest issue 03](../../backlog/core-gameplay/issues/03-playtest-adventure-v4.md).

[`.refinement/core-gameplay/v2/CURRENT-RULES.md`](../../.refinement/core-gameplay/v2/CURRENT-RULES.md) is historical, not a current specification. **Update 2026-09-18:** the consolidation this section called pending is done — [`backlog/core-gameplay/specification.md`](../../backlog/core-gameplay/specification.md) was rewritten from the settled decisions and is no longer the V2-era document described below.

## Exact unanswered questions

The last assistant message asked:

1. Does Momentum reset **one chosen Trick** or **all owned Tricks**? Recommendation: one chosen Trick.
2. Should **all four Tricks** use free → 2 → 4 → 6… pricing? Recommendation: yes.

**Update 2026-09-18: both were answered in approved round 9** — Momentum resets one chosen owned Trick, all four Tricks use the free → 2 → 4 → 6… sequence, and each keeps an independent counter. Round 10 then moved Conductor to F12 and rejected Recast. The rest of this section is the state as of 2026-09-17. The clean catalogue explicitly treats those scopes as proposals; do not turn them into settled facts. Its price counters are proposed as independent per Trick.

The user's latest settled correction is that Momentum's former charge reward becomes an immediate Trick-price reset, not a stored charge or alternative payment currency. Fusion outcomes can also appear normally in shops. For complete rules and numerical changes, use the linked decision ledger rather than reconstructing them from this handoff.

## Working state and capture boundary

Root and independent nested repository both use branch `prototype/adventure-v4`.

- Root capture `54641a3` was pushed to `origin/prototype/adventure-v4` on GitHub (`Dyrits/CURIOS`).
- Nested `prototypes/curios` capture is `82141ce`; no nested remote was listed.
- Subsequent reroll changes, latest findings/glossary changes, and catalogue/interview work are **uncommitted and not pushed**. Preserve them. Check fresh status before any staging; do not treat the nested repository as a submodule.

At handoff, root status before adding this document (paths as they were on 2026-09-17; the four working notes now live in `.refinement/core-gameplay/`):

```text
 M backlog/core-gameplay/first-playable-interview.md
 M CONTEXT.md
 M prototypes/curios/FINDINGS-v4.md
 M prototypes/curios/curios.v4.prototype.html
?? backlog/core-gameplay/next-catalogue-draft.md
?? backlog/core-gameplay/next-iteration-interview.md
```

Nested status shows modified `FINDINGS-v4.md` and `curios.v4.prototype.html`. The latest two HTML changes add Reroll all and permit remaining rerolls during finishing. The ongoing catalogue rewrite did not change V4 gameplay. V3 is preserved.

Existing tracked handoffs establish shared-history practice. This new handoff is intended for that same tracked directory; inspect its actual Git status rather than assuming it was committed. There is no request here to publish unfinished catalogue proposals or automatically merge the prototype branch into main.

## Verification and practical constraints

Use V4 findings for exact observations and limitations. Controlled reducer and handler checks passed, including the latest finishing rerolls. Browser inspection covered only initial desktop map/combat; complete browser adventure, revised controls, dragging, portrait rendering, and real touch were not validated. Native Arc later returned `cgWindowNotFound`; concurrent user activity also interrupted navigation. Do not reset the user's live playtest to inspect the file.

The clean catalogue was mechanically checked for 76 unique, contiguous IDs, consistent table columns, removed inline review comments, and removed old terminology. This establishes document consistency, not balanced effects or a working implementation.

A temporary model observation script existed at `/private/tmp/curios-v4-check.cjs`; it is not a permanent suite or an authority for current rules. Some assertions predate finishing rerolls and must be inspected before reuse. The six-stage success fixture used reduced HP and removed intents; it is transition evidence, not a legitimate balance win.

The filesystem permission profile changed to read-only at the handoff request. Write actions require escalation approval; reassess the next session's actual permissions. Read-only Git inspection emitted macOS temporary-cache warnings but returned status/commit information. Do not infer repository corruption from those warnings.

## Collaboration guidance

The user says balance feels good, has lost some runs, and reached the boss twice. Boss victories were not reported. Their priority is originality and effect synergies, inspired by Balatro and Slay the Spire—not another pass of small damage/coin bonuses. They rejected redundant limits and asked for concise, meaningful effect wording.

They twice asked whether work was stuck during long editing turns. Lead with concrete progress, finish requested document edits before opening another large question round, and keep updates regular. Do not silently accept new replacement effects because they appear in the draft. Carry factual research forward from the interview's source links rather than repeating it.

No subagent work is pending. Earlier fact/research agents completed their bounded tasks; findings are recorded in the interview. Delegate only when current user or applicable skill instructions authorize it.

## Suggested skills

Load these through the session's skill mechanism (read each full `SKILL.md` if no Skill tool is exposed):

- **grilling** — resume the decision frontier and seek explicit shared-understanding confirmation before implementation.
- **domain-modeling** — update settled glossary terminology, keeping detailed effect specifications outside [`CONTEXT.md`](../../CONTEXT.md).
- **prototype** — only after the next prototype is explicitly authorized; preserve historical artifacts and distinguish model evidence from browser evidence.
- **frontend-design** — when implementing the game-oriented presentation, trait inspection, and effect previews.
- **writing-for-agents** — when updating continuation documents or agent-facing instructions.
- **hand-off** — for a later versioned handoff; user-supplied source is `/Volumes/APFS-G-DRIVE/Codelab/skills/skills/productivity/hand-off/SKILL.md` if absent from the catalog.

## Next completion checkpoint

The two Trick questions and the specification consolidation are both done (see the updates above). What remains: review the Revised and New catalogue entries and their consequential interactions, settle the open interactions listed in the specification, and fill the empty D12 whole-die trait and T04 Trick slots. Only start the next prototype after the user confirms the shared scope. Do not replay earlier interview questions already settled in the decision ledger.
