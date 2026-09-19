# Curios — round 11 settled, full redesign drafted and unreviewed

Prepared 2026-09-19 17:45 Europe/Paris.

Supersedes: [2026-09-18-0130-documentation-consolidation.md](2026-09-18-0130-documentation-consolidation.md) as the active continuation pointer. Its repository-structure and specification-rewrite account still holds; this document replaces its "Resume here" section. Earlier handoffs remain historical, including [2026-09-17-2358-v4-catalogue-continuation.md](2026-09-17-2358-v4-catalogue-continuation.md), whose reading order and verification limits are still accurate but whose design frontier is now two rounds out of date.

No gameplay was implemented, no prototype was touched, and nothing was committed. V4 is unchanged.

## Resume here

Two things are on the table and they are different in kind.

**1. Round 11 is settled and recorded** in [`next-iteration-interview.md`](../../.refinement/core-gameplay/next/next-iteration-interview.md#approved-round-11--slots-filled-break-unchanged-redesign-commissioned). Read that section rather than reconstructing it. In summary: Break rewards stay exactly as they are, D12 is Metronome, T04 is Whistle, Spare Ribbon is cut for Steady Hand, the fusion recipes and duplicate-offer assistance are approved, and three interaction readings are confirmed.

**2. A full redesign is drafted and entirely unreviewed.** The user judged the game to have nothing outstanding against Balatro and Slay the Spire, asked for a candid review, then asked for the whole review to be drafted. Three documents were written, indexed in [`.refinement/core-gameplay/README.md`](../../.refinement/core-gameplay/README.md):

- [redesign-scoring.md](../../.refinement/core-gameplay/next/redesign-scoring.md) — **read first.** Replaces the eight-stage damage stack with Value × Force plus rare ×Multipliers. The other two depend on it.
- [redesign-play.md](../../.refinement/core-gameplay/next/redesign-play.md) — composites cut, two Trick slots, a proposed reversal of the round 7–9 coin ladder, preview-the-floor resolution, three starting identities.
- [redesign-catalogue.md](../../.refinement/core-gameplay/next/redesign-catalogue.md) — 48 Charms filtered to 27 engines, with all 23 cuts and their reasons.

**Next: walk the user through the redesign for review, one document at a time, smallest rounds possible.** Do not treat any of it as approved because it is written down. If it is rejected, the pre-redesign state is intact and nothing is lost.

## Exact unanswered questions

1. **Does Momentum exclude breaking dice?** Asked, never answered. Today they both raise the Momentum target (target is pool size) and supply credit, which means the Break that earns you a die can cost you the Momentum it was about to earn. Recommendation on the table: exclude them entirely, so Momentum is purely the permanent-pool loop. Honest cost of that: idle breaking dice then farm income with no Momentum penalty.
2. **Does the Trick coin ladder get reversed?** [redesign-play.md](../../.refinement/core-gameplay/next/redesign-play.md) proposes replacing free → 2 → 4 → 6 → 8 with a flat two activations per encounter. This contradicts rounds 7, 8 and 9, which the user settled deliberately. It needs an explicit reversal, never an inference, and it decides the final wording of Steady Hand and Conductor.

## What was raised and withdrawn

Do not re-propose these; they were considered and dropped by the user in this session.

- **Decay rate scaled to the broken combination's size** (break a 3-die action, the die shrinks one step every 3 turns). Withdrawn. The motivating observation stands and is unaddressed: bigger combinations are harder to break and pay exactly the same.
- **Mirroring the broken dice** (break 3 d6, receive 3 breaking d6s). Withdrawn with it.
- **Moving the Momentum choice to the end of the turn.** I proposed it, then withdrew it in [redesign-play.md](../../.refinement/core-gameplay/next/redesign-play.md): it would kill revival-into-a-pending-attack and the three traits plus Charm that depend on that window.

## The review the redesign came from

Worth carrying forward because it is the reasoning behind every cut, and the user asked for it directly.

The structure is Balatro's chassis: combinations are hands, Charms are Jokers, traits are enhancements, progression and streak are hand levels, the shop with escalating refresh is the shop with escalating reroll. Three things are genuinely the game's own and must survive every change: **the pool is the health bar** (there is no player HP; damage is permanent loss of capability), **Break is a mirror** (the enemy announces a hand, you play it to erase it), and **idle dice are the economy**.

The diagnosis was not a shortage of originality. It was decision load: ten player decisions per turn, six scoring layers no human can compute, and a preview that then states the answer before commitment. Balatro's feel comes from the player making one decision and the engine making twenty visible ones. Everything in the redesign exists to invert that ratio.

## Verification

None performed. No gameplay was validated, no prototype run, no model checks. The scoring model's worked examples were computed by hand and the old-versus-new scaling was derived algebraically (`n²·v·p` against `n²·v·(1+p)`); neither has been checked against an implementation, because none exists. Treat the inflation figures as design arithmetic, not evidence.

Every Markdown link in the changed and new files was verified to resolve programmatically.

## Working state

`main` at `db52be9`, nothing committed this session. Modified: [`README.md`](../../.refinement/core-gameplay/README.md) and [`next-iteration-interview.md`](../../.refinement/core-gameplay/next/next-iteration-interview.md). Untracked: the three redesign documents.

Two deliberate non-actions worth knowing:

- [`next-catalogue-draft.md`](../../.refinement/core-gameplay/next/next-catalogue-draft.md) was **not** edited, against this repository's usual in-place rewrite habit, so the reviewed catalogue under the current scoring survives if the redesign is rejected.
- [`backlog/core-gameplay/specification.md`](../../backlog/core-gameplay/specification.md) was **not** updated. Round 11 settles seven items its Open questions section still lists — D12, T04, Spare Ribbon, the recipes, the duplicate assistance, Conductor eligibility, copied-trait allowances, and Momentum reset timing. Publishing is an explicit action here, and the redesign may overturn half the document first. If the redesign is rejected, publishing those seven is the immediate next task.

`.opencode/` is untracked and was not created by this session.

## Collaboration guidance

Carried forward and sharpened. Originality and effect synergies over another pass of damage and coin bonuses. Concise effect wording, one sentence where possible — the user rejected Metronome's first wording as badly phrased and Spare Ribbon outright for being a convoluted restatement of a simpler idea. No silent acceptance of proposals.

New this session, and important: **the user explicitly asked for fewer questions per round so refinement is more precise.** Rounds 1 through 10 asked four or five at a time; round 11 opened with nine and was told to cut it back. Two or three is right. They also ask for opinions directly and want them unhedged.

## Suggested skills

Call these through the Skill tool:

- **grilling** — the review of the three redesign documents is the next interview. Small rounds.
- **domain-modeling** — [`CONTEXT.md`](../../CONTEXT.md) still defines damage in the old model. If Value × Force is approved, the glossary changes before anything else does. Keep effect specifications out of it.
- **to-specifications** — only when the redesign is settled or rejected, and only to draft into `.refinement/`; publishing to `backlog/` needs an explicit request.
- **prototype** — still not authorized. No V5 scope has been approved.
- **frontend-design** — for the cascade resolution and the live Value/Force display, which are presentation work and the point of the rescore.
- **hand-off** — for the next versioned handoff in this directory.
