# V5 power visibility and balance feedback

Prepared 2026-09-23 01:22 Europe/Paris.
Updated in place 2026-09-23 01:25 Europe/Paris at the user's explicit request to edit this handoff.

Supersedes: [2026-09-23-0048-v5-prototype-awaits-playtest.md](2026-09-23-0048-v5-prototype-awaits-playtest.md).

The user explicitly requested applying or noting the latest feedback and then writing this handoff.
Next work should investigate the pool-strength snowball and recovery effects, using the current four-die setup and higher targets.
The user considers Prismoth perhaps the best-balanced opponent because it is harder to Break; this is their impression, not a measured comparison.

## Resume here

Read [V5 findings](../../.refinement/core-gameplay/v5/FINDINGS.md), especially the follow-up revisions, the design-concerns section, and "All-different includes dice allocated to Breaks".
That file is the primary record of implemented changes, proposed effects, assistant assumptions, verification, and unresolved choices.
The [brief](../../.refinement/core-gameplay/v5/BRIEF.md) states the experiment.
The [playtest issue](../../.refinement/core-gameplay/v5/issues/01-playtest-encounter-v5.md) points to the prototype and verification goal.
The runnable artifact is [curios.v5.prototype.html](../../prototypes/curios/curios.v5.prototype.html).

Work remains on branch `prototype/encounter-v5`.
The implementation and notes are captured in these commits:

- `efc582c` adds four starting dice, one optional Overflow turn, sorting, direct Break allocation, and clearer shop targets.
- `025f6db` moves Threat target choice after commitment and before Momentum.
- `b36dc4b` adds protection terminology, Trick descriptions, power colours, rarity sorting, higher thresholds, and the latest balance proposals.
- `dc5ff76` fixes All-different eligibility to include every active die, including Break allocations.

No push or merge was performed.
Earlier handoffs and historical prototypes were left unchanged.
The published specification and older settled-model document have not been reconciled with every recent V5 change; consult the current findings before treating their unlimited-turn or precommitment-target wording as current.

## Current behavior and why it changed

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
The screenshot's 13 Force was correct for the four proposed scoring dice: four bodies plus powers 1, 1, 3, and 4.
The bug was offering that combination despite three 4s in the full pool, not its Force arithmetic.
The exact reproduction and fix are recorded in the findings section linked above.

## Focus for the next session

The loss mechanism is now the user's main concern.
Separate Threat-driven shrinking of permanent dice from automatic decay of temporary breaking dice.
Investigate whether Momentum creates runaway growth and whether a weakened pool becomes trapped in longer encounters under escalation.
The new higher thresholds could intensify that downward feedback.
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
- **grilling** if the user wants to stress-test the loss mechanism or proposed effects.
- **domain-modeling** when reconciling accepted terminology and decisions with the glossary or settled model.
- **unslop** for writing.
- **hand-off** only when the user requests another handoff.

Use the available skill-loading mechanism to read the named skill before applying it.
