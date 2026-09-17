# Playtest direct attacks, Break targeting, and growth interruptions

Category: enhancement
Status: ready

Outcome: Prototype concluded at the user's request after human playtesting; remaining browser/touch verification limits are documented in [FINDINGS-v3.md](../../../.refinement/core-gameplay/FINDINGS-v3.md).

Question: Can desktop and future phone players select combinations, target attacks/Breaks, and understand grouped bonuses and growth without a full-turn attack queue?

Artifact: [curios.v3.prototype.html](../../../prototypes/curios/curios.v3.prototype.html).

Source branch: `prototype/interaction-v3`, capture commit `c45448c`, in the former nested `prototypes/curios/` repository (removed 2026-09-18; hash no longer resolves; the artifact is preserved in this repository's history). [Findings and verification limits](../../../.refinement/core-gameplay/FINDINGS-v3.md).

Design source: [post-v2 interview](../../../.refinement/core-gameplay/playtest-review-v3.md), especially UX rounds 1–7. The user explicitly requested the prototype and an agent playtest after approving the interaction model. This issue tracks a design experiment, not a production implementation.

## Scope

One illustrated meadow encounter; immediate drag/button actions; selection and damage previews; composite groups; growth revival; finishing Overflow; basic sacrifice and temporary-die decay. Desktop and portrait layouts, guided controlled scenarios, and random free play. No production framework, remote publication, shops, or reward catalogue.

## Comments

- 2026-09-16: Implemented the self-contained experiment. Controlled model walkthroughs and five seeded encounters completed. Desktop rendering and pair selection inspected in Arc; concurrent browser activity prevented an attributable complete browser playthrough. Final portrait changes and real touch behavior remain to validate. Full evidence and provisional rules are in [FINDINGS-v3.md](../../../.refinement/core-gameplay/FINDINGS-v3.md). Earlier v1/v2 artifacts remain unchanged.
- 2026-09-16: Human playtest found targeting clear and the visual direction appealing. Revised multi-intent Break availability, automatic Break rerolls, manual dice sorting, same-valued two-pair partitioning, and prominent post-Guard health damage. Break remains ineligible for Growth credit. The dashboard-like density is accepted for this experiment but remains a future presentation concern.
- 2026-09-16: Removed ambiguous automatic interpretation when the same dice qualify as both Straight and All-different (or another plan). The dice remain selected, both alternatives are presented, and Attack stays unavailable until the player chooses one.
- 2026-09-16: Fixed missing unused-dice income on the killing turn. Collect rewards now runs the same eligibility award as End turn before opening the reward screen; the regression fixture awards two coins for two unused permanent dice and excludes a breaking die created that turn.
- 2026-09-16: Soft Landing now grants one shield only for exactly Three of a kind, including a full-house triple. Pairs and larger matches grant none. Updated previews, resolution messages, and findings.
- 2026-09-16: Added enemy dice on turns 3, 5, 7, … with evolving matching recipes and extra actions at larger pools. Inline model checks passed; five simple Break-only stalling runs lost on turns 7–8. Balance and revised browser behavior still need human playtesting. Capture remains on the nested `prototype/interaction-v3` branch; the root repository mirrors the artifact for GitHub.
- 2026-09-16: Follow-up tuning accelerates enemy die gain to every turn starting on turn 2. Each gain restarts Guard + Attacks. Updated countdown and notes; checked model transitions through turn 10. Earlier stalling results apply only to the two-turn version.
- 2026-09-16: Break now spends matching dice for the turn and rolls only the awarded d12. Spent dice earn no income. User correction explicitly includes Break expenditure in Growth; either action can trigger it, with the new d12 included in the target. Updated walkthrough and copy; controlled checks cover subset spending, reuse rejection, income, reset, combined Growth, and all Break-triggered growth choices. Browser playtesting remains pending.
- 2026-09-16: User found balance much improved for a basic opponent with 512 HP and requested a final +1 die every two turns (turns 3, 5, 7, …). Restored the two-step signature between gains, updated the compact label, and verified transitions through turn 17. Prototype work is concluded; no production implementation is authorized by this closeout.
