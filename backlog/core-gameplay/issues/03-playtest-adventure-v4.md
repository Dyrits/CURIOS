# Playtest the meadow adventure — v4

Category: enhancement
Status: ready

Question: Does developing dice across five regular encounters and a boss, with revealed prizes and shops, create satisfying adventure choices?

Source branch: `prototype/adventure-v4`, merged into `main` on 2026-09-18. The nested `prototypes/curios` repository was removed the same day. Artifact: [curios.v4.prototype.html](../../../prototypes/curios/curios.v4.prototype.html). Evidence and limits: [FINDINGS.md](../../../.refinement/core-gameplay/v4/FINDINGS.md). Approved scope: [design interview](../../../.refinement/core-gameplay/v4/first-playable-interview.md).

Implementation is a throwaway single-file prototype, not a production deliverable. V3 is preserved. Do not expand production tickets based solely on reducer checks.

## Comments

- 2026-09-17: Implemented the approved adventure and game-oriented presentation. Controlled reducer scenarios, five guide callbacks, ten limited seeded policies, and a deliberately simplified six-stage transition fixture completed. Only initial desktop map/combat rendering was inspected; subsequent browser connection failures leave revised controls, full browser runs, drag, and touch unverified.
- 2026-09-17: User reports balance feels good and has more remarks. Added arrival-turn income for unused breaking dice and outright temporary-die sacrifice, including spent dice. Both changes have controlled model observations; current tuning retained. Watch whether the cumulative benefits make Break dominant before changing numbers.
