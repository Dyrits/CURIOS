# Loaded-inspired redesign settled, V7 prototype next

Prepared 2026-09-26 14:26 Europe/Paris.

Supersedes: [2026-09-23-0122-v5-power-and-balance-feedback.md](2026-09-23-0122-v5-power-and-balance-feedback.md) on `main`, and `2026-09-23-2206-v6-animated-prototype.md`, which exists only on the unmerged branch `origin/prototype/animated-v6`.
The user played V6, found it mostly visual with little gameplay change, and said to ignore it because this redesign replaces that gameplay.

## Resume here

The next session builds the **V7 prototype** of the redesigned game.
Everything it implements is already decided and written down; read these, not this summary, for the rules:

1. [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md): the 14-round decision ledger, the user's own words where they matter, and what stayed provisional.
2. [catalogue.md](../../.refinement/core-gameplay/loaded-redesign/catalogue.md): all Charms, Tricks, face and die traits, Alterations, immediate shop effects, and Jury rules, with review notes per batch.
3. [CONTEXT.md](../../CONTEXT.md): the consolidated glossary. Use its terms in the interface.
4. [ADR-0002](../../documentation/architecture-decision-record/0002-crowd-requests-and-a-six-turn-goal-replace-opponents.md): why opponents became crowd requests and a six-turn goal.
5. [ADR-0001](../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md) still governs die downgrade.

Inspiration: [Loaded](https://dyrits.github.io/AI-XPERIENCE/pages/loaded.html), also at `/Volumes/APFS-G-DRIVE/Codelab/Dyrits/AI-XPERIENCE/pages/loaded.html`.

Work is on branch `refinement/loaded-redesign`, commit `c6f871e` plus this handoff. Nothing was pushed or merged.

## What the user asked of V7

Get inspired mostly by Loaded: the user likes how Loaded animates its dice and how it counts the score.
Make it more visually impressive while keeping some simplicity, and make it look Belle Époque.
The assistant proposed a custom brief without the prototype skill, following the user's instruction for V6; the user did not object, but did not restate it for V7 either.
Previous prototypes are single self-contained HTML files under `prototypes/curios/` with a README entry and a `.refinement/core-gameplay/<version>/` folder for brief and findings; the project CLAUDE.md states that convention.

## Provisional items the prototype should expose as controls

These are not balance decisions:

- Goals: Loaded's growth curve over 18 rounds, Matinée ×1, Soirée ×1.5, Gala ×2, Jury ×2.5.
- The figure table in DECISIONS round 8.
- The Éclat conversion scale, +4 Loaded Mult ≈ +0.5 Éclat.
- The shop's shared fifth slot and refresh pricing (2 bouquets, +1 per refresh); the user agreed only "more or less".

## Not yet designed

The prototype needs placeholders for these, clearly labelled as such, or a short grilling round first:

- The Scandal effects list and the concrete request pool per level; only the ramp and examples exist.
- The Favour list; only examples exist.
- Overflow-specific Charms, which the user suggested could exist.
- The Belle Époque naming pass for Charms; names keep their Loaded or V5 origin for now.

Set aside by the user: figure fusion (too complex for scoring now) and Charm fusion (maybe later).

## Stale documents

`backlog/core-gameplay/specification.md`, `.refinement/core-gameplay/next/*`, V5 `FINDINGS.md`, and V5/V6 prototypes describe the superseded opponent model.
They were left unchanged as history; ADR-0002 explains the break.

## Suggested skills

- **frontend-design** for the Belle Époque visual direction of V7.
- **run** to open and check the prototype in a browser; the V5 session reported that browser automation was blocked from opening local files, so say so plainly if it happens again.
- **grilling** and **domain-modeling** if a gap above needs a decision or a new term.
- **debug** for reproducible defects the user reports.
- **unslop** for any writing.
- Avoid **prototype** unless the user asks for it.
