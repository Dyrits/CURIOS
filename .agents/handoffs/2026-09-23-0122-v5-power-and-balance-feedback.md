# V5 power visibility and balance feedback

Prepared 2026-09-23 01:22 Europe/Paris.
Updated in place 2026-09-23 08:37 Europe/Paris at the user's explicit request to edit this handoff.

Supersedes: [2026-09-23-0048-v5-prototype-awaits-playtest.md](2026-09-23-0048-v5-prototype-awaits-playtest.md).

The user explicitly requested applying or noting the latest feedback and then writing this handoff.
Next session is explicitly for refining the catalogue and gameplay elements from FINDINGS.md using grill-with-documentation.
Begin from the restored V4 scoring with per-turn streaks, then revisit effect definitions, weakening and recovery, and numerical tuning.
The user considers Prismoth perhaps the best-balanced opponent because it is harder to Break; this is their impression, not a measured comparison.

## Resume here

Read [V5 findings](../../.refinement/core-gameplay/v5/FINDINGS.md), starting with "Confirmed revision: restore V4 scoring with per-turn streaks", then the catalogue conversions and earlier design concerns.
That file is the primary record of implemented changes, proposed effects, assistant assumptions, verification, and unresolved choices.
The [brief](../../.refinement/core-gameplay/v5/BRIEF.md) states the experiment.
The [playtest issue](../../.refinement/core-gameplay/v5/issues/01-playtest-encounter-v5.md) points to the prototype and verification goal.
The runnable artifact is [curios.v5.prototype.html](../../prototypes/curios/curios.v5.prototype.html).

Work was captured on branch `prototype/encounter-v5`; those commits are now on `main`, and the branch no longer exists locally or on `origin` (corrected 2026-09-26).
The implementation and notes are captured in these commits:

- `efc582c` adds four starting dice, one optional Overflow turn, sorting, direct Break allocation, and clearer shop targets.
- `025f6db` moves Threat target choice after commitment and before Momentum.
- `b36dc4b` adds protection terminology, Trick descriptions, power colours, rarity sorting, higher thresholds, and the latest balance proposals.
- `dc5ff76` fixes All-different eligibility to include every active die, including Break allocations.
- `ac129e6` restores V4 individual scoring, additive progression, and exponential All-different with per-turn track updates; it updates the preview, glossary, and historical-document pointers.

No push or merge was performed.
Earlier handoffs and historical prototypes were left unchanged.
The published specification still describes the older encounter flow.
The scoring redesign, settled-model document, and specification draft now carry explicit notices that their Value × Force sections are historical.
CONTEXT.md reflects the restored scoring vocabulary, but unrelated older encounter terms still need reconciliation during refinement.
Consult the current findings before treating unlimited-turn or precommitment-target wording in older documents as current.

## Current behavior and why it changed

The user explicitly chose V4 scoring after comparing it with Value × Force, then accepted the newer per-turn streak timing.
This is now implemented.
The exact formulas, effect conversions, and numerical checks are in the latest findings section.
Each die contributes face × power before individual bonuses and multipliers; normal combinations use their size and linear streak bonus, while All-different compounds ×1, ×2, ×4, ×8 across consecutive scored turns.
Progression adds afterward, gains group size for normal types or one for All-different, and advances once per scored turn.
Streaks also advance once per turn, reset on a turn without a surviving scored group of that type, and reset between encounters.
Exact-face streak doubling remains removed.
The assistant's suggested 1 + power compromise was not adopted; a d4 has zero base contribution.

Polished Edges, Empty Chair, and Working Capital have provisional conversions from Force additions to group-multiplier additions.
Those conversions keep V5 runnable and must be reviewed in the catalogue session.
Bright, Weathered, Tempered, Improvisation, Metronome, and Double Take have updated scoring behavior described in the findings.
Do not treat every conversion as separately approved just because the core scoring reversal was approved.


The user replaced unlimited post-goal turns with exactly one optional turn labelled Overflow.
A normal Next turn is available only below the goal.
After the goal, the Overflow button appears only if its threshold is not already reached and the extra turn has not been used.
The model also enforces the limit.
The user set the starting pool to four dice.

Threats now ask which permanent die to downgrade during turn-end resolution, one unblocked Threat at a time.
Broken or protected Threats need no target choice.
The hand is already committed; Momentum and collection wait until the intents finish.
Protection is the user's replacement term for shield in V5.
Aegis remains separately named.

Power colours follow base power, grey 0, green 1, blue 2, purple 3, orange 4.
Breaking dice retain the same palette and have a dashed border and Breaking badge.
Rarity sorting currently matches descending size because base power derives from size.
All four Tricks have descriptions in play, the collection, and the shop.

The user requested higher score targets without specifying an amount.
The assistant chose a provisional 20% increase to both thresholds via the existing score-scale control.
This number is not a settled balance decision.

The assistant previously claimed sorting had disappeared when V5 replaced V3's interface.
The user challenged that chronology.
The correction was that sorting was found in V3 and absent in V5; that comparison did not establish V5's implementation ancestry or whether V4 retained the control.
Do not repeat the unsupported V3-to-V5 provenance claim.

The latest user screenshot exposed an All-different eligibility bug.
All-different now requires distinct showing values across the entire active pool, including dice allocated to Breaks and temporary breaking dice.
Removed dice are excluded.
Only unallocated dice contribute to the scoring group.
The model omits invalid plans and rejects an invalid direct commitment.
Under the now-superseded Value × Force formula, the screenshot's 13 Force was arithmetically correct: four bodies plus powers 1, 1, 3, and 4.
That explanation is historical; the current interface shows individual contributions and a powered sum.
The bug was offering that combination despite three 4s in the full pool, not its Force arithmetic.
The exact reproduction and fix are recorded in the findings section linked above.

## Focus for the next session

Use the explicitly requested grill-with-documentation skill at ~/.agents/skills/grill-with-documentation/SKILL.md (path corrected 2026-09-26).
It composes grilling and domain-modeling; load both through the available skill-reading mechanism.
The interview is for the next session, not an unfinished interview from this one.
Keep rounds small and concrete, as requested in the earlier refinement.
Start with the provisional scoring-effect conversions and then the weakening/recovery decisions.
Use FINDINGS.md as the question backlog and record accepted domain terminology as it settles.

The loss mechanism remains a major concern.
Separate Threat-driven shrinking of permanent dice from automatic decay of temporary breaking dice.
Investigate whether Momentum creates runaway growth and whether a weakened pool becomes trapped in longer encounters under escalation.
The provisional 1.2 score scale was selected before restoring V4 scoring and now needs review.
Higher thresholds could intensify the downward feedback; there is no measured balance verdict.
Use full journeys and record pool count, total base power, score per turn, Momentum upgrades, removals, and time to goal.
The earlier six-die opening is historical evidence, not a test of the current defaults.

Two proposed effects are recorded in detail in the findings and are not implemented:

- A charm gives each die rolling 4 or less +2 power that turn.
- A boss die trait replaces destruction with a roll determining renewed power, mapping 1–4 to d6–d12.

Resolve their open interactions before implementing them.
In particular, the low-roll trigger does not guarantee support for a small die with retained high-valued faces.
A downgraded d4 may show more than 4, so the boss trait's intended 1–4 mapping needs an explicit fresh-roll or remapping decision.
Its ownership, repeatability, consumption, and preservation of other traits/faces are also open.
These questions are recorded because the user presented design ideas; no answers should be inferred from the assistant's suggestions.

Nullify's highest-floor targeting and the clarity of retained physical faces also remain open from the prior handoff.
The existing behavior was not changed by these later requests.
The exclusive Clean Break reward remains implemented.

## Verification and limits

Both inline scripts parse.
Controlled Node execution completed all six guided callbacks and generated their views.
Checks covered the Overflow limit and reset, direct Break allocation without reused dice, deferred Threat selection, sequential removal, action guards, protection and Aegis, Rainy Day, Aftercare, Hex ordering, loss before Momentum, and Clean Break.
Latest checks covered all Trick descriptions, five power palettes, equal colours for permanent and breaking dice, the Breaking label, rarity ordering, and the 1.2 score scale.
The latest All-different check reproduced the screenshot failure before the fix and passed afterward.
It also verified rejection of direct invalid commitments, a minimal allocated duplicate pair, eligibility when the entire active pool is distinct, and exclusion of removed dice.
After the scoring restoration, controlled checks passed for base formulas, mixed powers, zero-base d4s with bonuses, individual Improvisation, linear normal streaks, exponential All-different, resets, per-turn progression, Nullify, full-pool eligibility, Double Take, and all six generated guided views.
No full journey was played under the restored formula.
Whitespace checks passed.
These are model and generated-markup checks, not browser visual verification.

Browser Use explicitly blocked navigating to the local HTML file under its URL security policy.
The rejection forbade alternate browser surfaces or indirect workarounds to reach the same blocked page.
No workaround was attempted.
Do not claim a browser layout check or a complete playthrough for these revisions.
The full journey, actual difficulty, portrait layout, and colour clarity still need playtesting.
Temporary verification scripts under /tmp are disposable session artifacts, not repository deliverables.

## Suggested skills

- **take-over** to resume from this document.
- **prototype** for further changes to the V5 experiment.
- **debug** when a reproducible implementation defect is reported.
- **grill-with-documentation**, explicitly requested for next session, to refine the catalogue and gameplay from FINDINGS.md.
- **grilling**, loaded by that skill, for the decision interview.
- **domain-modeling**, also loaded by grill-with-documentation, to record accepted terminology and decisions.
- **unslop** for writing.
- **hand-off** only when the user requests another handoff.

Use the available skill-loading mechanism to read the named skill before applying it.
