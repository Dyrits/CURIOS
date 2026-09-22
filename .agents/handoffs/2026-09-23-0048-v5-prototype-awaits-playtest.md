# Curios V5 prototype awaits playtest

Prepared 2026-09-23 00:48 Europe/Paris.

Supersedes: [2026-09-20-1356-catalogue-rewrite-in-progress.md](2026-09-20-1356-catalogue-rewrite-in-progress.md).

The user invoked `/hand-off` and `/prototype a v5` in the same message, then explicitly invited a browser retry.
Both requested artifacts are complete for this session: the V5 prototype was built and captured, and this handoff records its continuation point.
The prior handoff's settled encounter model still binds; V5's experimental numbers and unresolved interactions do not amend it.

## Resume here

Open the [V5 HTML prototype](../../prototypes/curios/curios.v5.prototype.html) directly in a browser.
Read [V5 findings](../../.refinement/core-gameplay/v5/FINDINGS.md) for implemented scope, provisional choices, observed behavior, and verification limits.
The [V5 brief](../../.refinement/core-gameplay/v5/BRIEF.md) states the experiment's question, and the [draft playtest issue](../../.refinement/core-gameplay/v5/issues/01-playtest-encounter-v5.md) points to the artifact and branch.
The [README](../../prototypes/curios/README.md) links V5 above the historical versions.

The working branch is `prototype/encounter-v5`, with capture commit `20ded4c` (`Prototype V5 score and intents adventure`).
It has not been merged or pushed.
No gameplay implementation was added to the published specification or to V4.
The older [specification draft](../../.refinement/core-gameplay/next/specification-draft.md) now points to V5 and declares itself partly stale, because its detail still disagrees with the later [settled model](../../.refinement/core-gameplay/next/redesign-settled.md), [catalogue rewrite](../../.refinement/core-gameplay/next/redesign-catalogue.md), and [ADR-0001](../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md).

## What was checked

Both inline scripts parse, all six controlled walkthrough callbacks execute, and local documentation links resolve.
Chrome rendered the final file after reload.
An actual Chrome walkthrough showed a Threat shrinking a d8 and Momentum reactivating the same physical face with Bright intact.
A second browser walkthrough showed two Breaks granting both the counter die and Clean Break die, queued for the next turn.
Free play in Chrome reached 200 score with a five-die straight, unlocked the stay-or-leave choice at the 130 clearing line, and opened the five-offer shop after leaving.
The complete six-encounter journey, large pools, portrait interaction, touch, and balance have not been played through.

## Next session

Play at least two free journeys and use the six field-note tabs to compare narrow edge cases before editing the model.
The first useful question is whether the default six-die opening and current score lines make staying for a prize a real choice; the observed first turn cleared Mossback at 200 against a 130 line and stopped short of its 215 prize line.
Use the [findings](../../.refinement/core-gameplay/v5/FINDINGS.md) to separate prototype interpretations from settled rules when recording observations.
The next design decisions include breaking dice in Momentum, Double Take's pair-track advancement, Hex targets, and the timing of shields and Aftercare.
The broader catalogue pass and numerical tuning remain open from the prior handoff.

## Suggested skills

- **take-over** to resume from this file.
- **prototype** if playtesting reveals a model or interface case worth changing in V5.
- **grilling** and **domain-modeling** when deciding the open interactions or updating the glossary.
- **hand-off** for the next versioned continuation file.
