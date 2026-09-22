# Curios V5 playtest feedback and Clean Break revision

Prepared 2026-09-23 00:48 Europe/Paris.
Updated in place on 2026-09-23 at the user's explicit request, `/hand-off edit last handoff`.

Supersedes: [2026-09-20-1356-catalogue-rewrite-in-progress.md](2026-09-20-1356-catalogue-rewrite-in-progress.md).

V5 exists and the user has now played it and reported several surprises.
The active work is investigating that feedback and recording findings.
The user rejected the assumption that a handoff should be written automatically after prototype work; create or edit one only when requested.
This edit is explicitly requested and overrides the hand-off skill's usual instruction to create a new versioned file.

## Resume here

Open the [V5 HTML prototype](../../prototypes/curios/curios.v5.prototype.html) directly in a browser.
Read [V5 findings](../../.refinement/core-gameplay/v5/FINDINGS.md) for implemented scope, provisional choices, observed behavior, and verification limits.
The [V5 brief](../../.refinement/core-gameplay/v5/BRIEF.md) states the experiment's question, and the [draft playtest issue](../../.refinement/core-gameplay/v5/issues/01-playtest-encounter-v5.md) points to the artifact and branch.
The [README](../../prototypes/curios/README.md) links V5 above the historical versions.

The working branch is `prototype/encounter-v5`, with initial capture commit `20ded4c` and original handoff commit `dc61afe`.
It has not been merged or pushed.
No gameplay implementation was added to the published specification or to V4.
The older [specification draft](../../.refinement/core-gameplay/next/specification-draft.md) now points to V5 and declares itself partly stale, because its detail still disagrees with the later [settled model](../../.refinement/core-gameplay/next/redesign-settled.md), [catalogue rewrite](../../.refinement/core-gameplay/next/redesign-catalogue.md), and [ADR-0001](../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md).

## Latest user feedback

The user reported a d4 rolling a 6, questioned Nullify's target, and did not expect unlimited turns toward Overflow.
They explicitly changed Clean Break: it must award one die without increasing the Break counter, so the reward paths cannot stack.
The Clean Break revision is implemented in V5 and recorded in `CONTEXT.md`, the settled model, and the specification draft.
The exact reproduction now preserves counter 3 and queues only one Clean Break die; partial Breaks still advance and can trigger the counter.
See the findings' dated feedback section for the reproduction and the additional verified edge cases.

The other reports reopen decisions rather than establish implementation defects.
ADR-0001's lowest-face deactivation leaves a downgraded d4 with values 3, 4, 5, and 6.
The screenshot's canceled group has both the higher floor and the higher final score; its exact arithmetic is recorded in the findings.
Round 15 chose highest-floor Nullify, and rounds 12 and 13 chose unlimited turns under escalation.
Those rules have not been changed in response to the uncertain feedback.

## Unanswered choices

Three async clarification questions were asked and remain unanswered:

1. Should Nullify cancel the highest final score, including Double Take, or retain the highest-floor rule?
2. Should the encounter automatically collect after the turn reaching the prize line, retain unlimited turns under escalation, or use a fixed turn limit?
3. Should downgrade retain high-valued physical faces with clearer die labels, or produce standard 1–4 faces?

The assistant recommended highest final score, automatic collection at the prize line, and retained faces with clearer labels.
These recommendations are not user decisions; do not implement them as though approved.
Active-face labels have not yet been added to ordinary die cards.

## Verification and current browser state

The initial implementation checks and browser observations remain documented in the findings, with the old stacking observation now explicitly marked historical.
Further real Chrome play used default tuning and seed 1234 against Mossback.
Turn 1 scored 104, and Momentum reversed its Threat downgrade; turn 2 scored 125, Soft Landing absorbed Nullify, and the prize line was reached at 229 with all six d6s intact.
Another turn remained available after that prize line.
The browser was left on turn 3 after its initial roll, before commitment, with 229 score and 11 coins when the user requested this handoff edit.
The revised Clean Break reward has model verification but has not yet been clicked through to arrival in Chrome.
The full six-encounter journey, sustained late-game pressure, portrait interaction, and touch remain unverified.

## Next session

Resume from the user's answers to the three questions, or briefly put those choices back to them with the evidence already gathered.
Continue playing and write observations into the existing findings rather than generating another handoff automatically.
The early prize arrival without lasting pool loss and Prismoth's quality-escalation cap are the current pressure concerns to investigate.
Breaking dice in Momentum, Double Take's pair-track advancement, Hex targets, and shield timing remain additional open design questions.
The broader catalogue pass and numerical tuning remain open from the prior handoff.

## Suggested skills

- **take-over** to resume from this file.
- **prototype** if playtesting reveals a model or interface case worth changing in V5.
- **debug** for reproducing a reported implementation defect.
- **grilling** and **domain-modeling** when deciding the open interactions or updating the glossary.
- **hand-off** only when the user explicitly requests another capture or update.
