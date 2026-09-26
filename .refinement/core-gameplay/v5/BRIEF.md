# V5 encounter prototype

Status: draft experiment, authorized by the user's request to "prototype a v5" on 2026-09-23.
Capture branch: `prototype/encounter-v5`, since integrated into `main`.

Does one commitment, individual face × power scoring with per-turn streaks, and the choice to stay under escalating intents make the redesigned encounter worth playing across a journey?

Build a self-contained HTML adventure with five regular encounters and a boss, shops, free play, and guided scenarios for automatic downgrade, Double Take, Clean Break, Nullify, and leaving after the clearing line.
The sources are [the settled model](../next/redesign-settled.md), [the scoring derivation](../next/redesign-scoring.md), [the current catalogue](../next/redesign-catalogue.md), and [ADR-0001](../../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md).
The later explicit V5 playtest decisions in [FINDINGS.md](FINDINGS.md) take precedence, including the restoration of V4 scoring with per-turn streaks.

All numerical values are experimental and recorded in the runnable artifact and the findings.
Open catalogue designs remain outside this experiment rather than acquiring silently rewritten effects.
The four designed Tricks keep the existing coin ladder and four available slots, since the two-slot proposal has not been approved in the decision ledger.
V5's assumptions are local to the experiment and do not settle the open design questions.

The handoff requested in the same message will capture the delivered artifact, verification, and remaining playtest questions.

The 2026-09-23 playtest revision starts with four d6s and offers one optional Overflow turn after the clearing goal, then requires collection.
This supersedes the earlier unlimited continuation rule for V5.

Threat targets are chosen at turn end after commitment, one unblocked Threat at a time, before Momentum.

The latest playtest revision uses protection terminology, descriptions for all Tricks, power colours and rarity sorting, and a provisional 1.2× score threshold scale.
Snowballing and the proposed low-roll charm and destruction-triggered boss trait are recorded in FINDINGS.md for further design.

Current scoring uses V4 individual contributions, size multipliers for matching groups and straights, exponential All-different streaks, and additive progression.
All tracks advance once per scored turn; catalogue conversions remain provisional pending the next grill-with-documentation session.
