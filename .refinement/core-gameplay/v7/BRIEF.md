# V7 prototype brief

Status: draft experiment, requested with "/prototype the V7" on 2026-09-26.
Artifact: [curios.v7.prototype.html](../../../prototypes/curios/curios.v7.prototype.html).

## Question

Does the Loaded-inspired redesign make an encounter and an 18-round run worth playing?
Each turn scores one automatic combination as (Σ Applause × Encore) × Ensemble × Éclat.
Six turns race a goal, the crowd makes one request per turn, Strain prices Tricks, and Alterations wait in two Sleeves.
A second question is whether the scoring stays readable when the page animates it beat by beat, the way Loaded counts it.

## Sources

The rules come from [DECISIONS.md](../loaded-redesign/DECISIONS.md) and [catalogue.md](../loaded-redesign/catalogue.md), with vocabulary from [CONTEXT.md](../../../CONTEXT.md).
[ADR-0001](../../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md) governs decay and [ADR-0002](../../../documentation/architecture-decision-record/0002-crowd-requests-and-a-six-turn-goal-replace-opponents.md) the crowd and the goal.
The dice tumble, the shadows and the score counting adapt the code of [Loaded](https://dyrits.github.io/AI-XPERIENCE/pages/loaded.html).

## Shape

The file follows the prototype skill's logic branch, with one deliberate exception.
The skill asks for no animation, but the user asked V7 for Loaded's dice animation and score counting, so the page animates both.

- The first script is a DOM-free rules model with seeded randomness. The page calls into it and nothing calls out.
- The page is a Belle Époque café-concert stage. It has a parquet floor, velvet drapes, footlights, a programme column for the cascade, and the six requests shown as playbills.
- A notebook holds the question, a readable state with changes highlighted, free-play controls, ten guided walkthroughs with forced rolls, tuning, and the list of placeholders.

## Provisional controls

The handoff asked for these as controls rather than decisions.
The notebook's Tuning tab edits all of them.

- Goals follow Loaded's curve spread over 18 rounds, with Matinée ×1, Soirée ×1.5, Gala ×2, Jury ×2.5 and the Academy ×3.75.
- The figure table from DECISIONS round 8.
- The additive Éclat scale, where 1 means Loaded +4 Mult ≈ +0.5 Éclat.
- The refresh price, 2 bouquets plus 1 per refresh.
