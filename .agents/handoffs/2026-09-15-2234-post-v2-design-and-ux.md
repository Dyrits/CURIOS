# Curios post-v2 design and UX continuation

> **Paths changed on 2026-09-18.** Working notes moved to `.refinement/core-gameplay/`, the nested `prototypes/curios` Git repository was removed, and the triage labels were replaced. Links below were updated and resolve; statements about repository structure, branches, and commit hashes are historical. See [the reorganisation handoff](2026-09-18-0118-repository-reorganisation.md).

Prepared 2026-09-15. **Start here for current work.** This session tested the existing model and conducted a substantial rules interview. The playable artifact is still v2; the newly agreed design has not been implemented.

## User's requested next direction

The user asked when UX/UI design will be discussed and requested three handoffs under this project's `.agents/handoffs/`. The first two preserve the former root handoff's separate historical sections; this third document continues the current session. The former root handoff index has been removed; handoffs now live in `.agents/handoffs/`.

**Recommended next session: begin UX/interaction design.** Discuss how the player reads intents, performs Breaks, rolls returned/new dice, assembles ordered combinations, inspects damage and perks, and understands sacrifice and Overflow. Resolve mechanics that block those interactions, then make the proposed experience concrete in a prototype when requested. The user has not requested a production implementation or approved a final consolidated rules review.

All work stays inside the existing project, including handoffs and prototypes. The requested location overrides the handoff skill's OS-temporary-directory default. Continue in English.

## Read in this order

1. Project [AGENTS.md](../../AGENTS.md), [CLAUDE.md](../../CLAUDE.md), and applicable session instructions.
2. [Post-v2 interview record](../../.refinement/core-gameplay/v3/playtest-review.md), especially **Approved round 11** and **Next decision frontier**. This is the primary source for current gameplay decisions. It includes superseded alternatives and explicitly unapproved recommendations; latest user decisions take precedence.
3. [CONTEXT.md](../../CONTEXT.md), the updated glossary. It describes the new terminology, not the executable v2 model.
4. [Independent agent playtest](../../.refinement/core-gameplay/v2/2026-09-15-PLAYTEST.md), for fresh model evidence and its limitations.
5. For running or comparing the existing artifact, [prototype README](../../prototypes/curios/README.md), [v2 rules](../../.refinement/core-gameplay/v2/CURRENT-RULES.md), and [v2 findings](../../.refinement/core-gameplay/v2/FINDINGS.md). **[CURRENT-RULES.md](../../.refinement/core-gameplay/v2/CURRENT-RULES.md) still documents implemented v2 behavior, not the latest interview decisions.**
6. For earlier rationale only, [original interview](../../.refinement/core-gameplay/v2/playtest-review.md), [original scope](../../backlog/core-gameplay/specification.md), and the two historical handoffs: [original brief](2026-09-15-2234-original-prototype-brief.md), [v2 delivery](2026-09-15-2234-v2-prototype-delivery.md).

Consult [domain-document conventions](../../documentation/agents/domain.md) for glossary work and [local tracker conventions](../../documentation/agents/issue-tracker.md) for issue updates. The existing [playtest issue](../../backlog/core-gameplay/issues/01-playtest-core-loop.md) still concerns v2; no post-v2 production tickets have been created.

## What was done

- Ran fresh seeded simulations and targeted probes against the actual v2 game model. Methodology, results, limitations, and the temporary harness location are in the independent playtest report. These were **model tests, not a fresh browser playtest**: browser control was unavailable in this session. Earlier browser verification is recorded separately in the v2 findings.
- Recorded eleven rounds of design discussion and updated the glossary as terminology settled. All mechanics belong in the interview record rather than being duplicated here.
- Split the existing root handoff without discarding either historical section, adjusted relocated relative links, and added this continuation.
- No HTML, gameplay code, production build, remote publication, or Git commit was changed by this session.

The user supplied substantial design feedback, but the new design has not been playtested. Earlier v2 statistics do not establish balance for the revised rules.

## Current design boundary and open work

The interview record is the source of truth for Break, temporary breaking dice, permanent downgrade, custom faces, traits, combination perks, protection, Overflow, enemy signatures, and their interactions. Its latest round corrects **pattern restart on dice-count changes** and **fallback to a valid rolled combination after a planned combination fails**. Preserve those corrections.

The immediate unresolved enemy question is what **“highest possible combination”** means: combination hierarchy, size, calculated damage, or opponent-specific preference. Tie-breaking and reuse of dice already committed to a successful action also need definition. Failure must be represented by actual rolled faces if those faces are to support a fallback.

For the next UX discussion, ask about target device/input and show a proposed interaction flow rather than extending the broad rules interview indefinitely. Explore:
- Distinguishing unrolled dice, rolled board dice, committed groups, exhausted dice, and decaying breaking dice.
- Showing the current resolved enemy actions alongside its signature pattern, random steps, restart behavior, and escalation countdown.
- Explaining a Break's cancellation, return-to-pool action, and newly awarded die.
- Previewing group damage plus broad/exact perks and composite-pattern bonuses.
- Choosing retained faces on permanent downgrade and making sacrificed/discarded traits legible.
- Reporting the full finishing sequence and earned Overflow rewards.

Keep unspecified reward effects, opponent tables, health values, prices, and Overflow thresholds labelled as tuning or proposals. Check the record for smaller unsettled cases before building; do not treat every assistant recommendation as approved. A final consolidated rules review remains outstanding.

The user wants powerful synergies and enjoyable combinations. Balatro/Joker-inspired reward research was requested earlier but a concrete researched catalogue was deferred and has **not** been produced. Future trait-copy Tricks, damage-over-time saves, and other delayed effects were mentioned as possibilities. Devil pacts from 666 are explicitly **2.0.0, outside 1.0.0**; persistent currency/bonuses between runs are deferred from the next prototype.

## Workflow recommendation from ask-someone-else

UX can start now. Use the prototype detour to answer questions that benefit from seeing or interacting with the game:
- **Logic/interaction question:** use the prototype skill's logic branch for a playable, self-contained experiment with visible state and guided scenarios.
- **Layout/visual-direction question:** use its UI branch to compare a few structurally different variants, supported by frontend-design. Keep these inside the existing prototype area; there is no need to start a production application.
- Take actual user playtest feedback back into the design record. Production specification, tickets, and implementation follow when the loop and interaction model are understood.

This is a recommended route, not a record that the user has selected a layout, device, visual style, or implementation task.

## Workspace and Git state

The project inherits the broad parent worktree at `/Volumes/APFS-G-DRIVE/Codelab`. Preserve unrelated files; do not stage or commit at that boundary.

The independent prototype repository is `prototypes/curios/`. At handoff verification:
- Branch: `prototype/core-loop-v2`.
- HEAD: `0ab3a0b`.
- Current nested changes from this session: modified `FINDINGS-v2.md`; untracked `PLAYTEST-2026-09-15.md`.
- v1 and v2 HTML files remain unchanged.

Outside the nested repository, this session updated [`CONTEXT.md`](../../CONTEXT.md), added the post-v2 interview record, and reorganized handoffs. These changes are uncommitted. Recheck status when continuing.

Open the existing runnable prototype from the project root:

```sh
open prototypes/curios/curios.v2.prototype.html
```

The ad hoc model harness was stored in OS temporary storage; its path and reproducibility notes are in the playtest report. Do not depend on that temporary file surviving cleanup.

## Suggested skills

Call the Skill tool if available; otherwise read the named SKILL.md before use.

- **ask-someone-else** — `/Users/dyrits/.claude/skills/ask-someone-else/SKILL.md`: route the next design/prototype phase.
- **grill-with-documentation** — `/Users/dyrits/.claude/skills/grill-with-documentation/SKILL.md`: focused UX questions or remaining gameplay decisions; invokes grilling and domain-modeling.
- **domain-modeling** — `/Users/dyrits/.claude/skills/domain-modeling/SKILL.md`: update settled terms while keeping behavior in the interview/rules documents.
- **prototype** — `/Users/dyrits/.claude/skills/prototype/SKILL.md`: choose LOGIC.md for behavior/interaction, UI.md for comparative layouts.
- **frontend-design** — `/Users/dyrits/.claude/skills/frontend-design/SKILL.md`: when creating interface/visual variants.
- **research** — `/Users/dyrits/.claude/skills/research/SKILL.md`: when the user resumes the deferred reward-inspiration research.
- **hand-off** — `/Users/dyrits/.claude/skills/hand-off/SKILL.md`: future transfers stay in the user-requested handoff directory.
