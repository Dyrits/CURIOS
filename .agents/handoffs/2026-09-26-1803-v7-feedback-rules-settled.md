# V7 playtest rules settled, V8 next

Prepared 2026-09-26 18:03 Europe/Paris.

Supersedes: [2026-09-26-1524-v7-playtest-feedback.md](2026-09-26-1524-v7-playtest-feedback.md).

## Resume here

A grilling session resolved the design questions from the first V7 playtest: point 2 (bonuses lost on unplayed turns) and the Favour list.
The decisions are rounds 15 to 20 of [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md), committed in `a8bbbe1` on `main` and pushed.
The user confirmed the shared understanding; nothing from these rounds is in a prototype yet.

Next: build **V8**, a new prototype file next to V7 that:

1. Applies rounds 15 to 20: 2 bouquets per fulfilled or unplayed request, encounter-long request bonuses, Ovation by clean performance with its three-way choice, Parasol, Safety net and Claque in place of Block and Aegis, Mastery as three stars fulfilling requests by depth (General, Qualified, Exact), request depth by cycle, the ten Favours, and the Stage Door Charm.
2. Implements the interface feedback, points 1 and 3 to 7 in the "Playtest feedback" section of [v7/FINDINGS.md](../../.refinement/core-gameplay/v7/FINDINGS.md). Point 1 is now decided as round 15, answer 6: posters show requests by type with full text on hover.
3. Exposes as tuning controls: bouquets per request, bounties, star thresholds (6/12/24), and the depth mix per cycle.
4. Reruns the 200-run balance bot (method in V7 FINDINGS) and reports shop spending, when each figure earns each star, and how often Ovations occur.

Ask the user whether V8 should come as one file or rules first, then interface, before starting; the handoff does not settle it.

## Watch in playtest

- Finishing on turn 1 counts as a clean performance; the user suspects it is too easy (round 17, answer 7).
- 2 bouquets per request may inflate the economy (round 17, answer 4).
- Request bonuses are to be "reworked further later" (round 17, answer 3).

## Still placeholders

Scandal effects, the concrete request pool per depth, Overflow-specific Charms, and the Belle Époque naming pass for Charms. The Favour list is no longer a placeholder: see Batch 9 in [catalogue.md](../../.refinement/core-gameplay/loaded-redesign/catalogue.md).

## Artifacts

- Rules: [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md) and [catalogue.md](../../.refinement/core-gameplay/loaded-redesign/catalogue.md); vocabulary in [CONTEXT.md](../../CONTEXT.md) (new entries: Depth, Parasol, Safety net, Claque; rewritten: Request, Ovation, Mastery, Favour, Figure level, Bouquets).
- ADR 0002 carries an amendment for the new Ovation rule.
- V7 prototype: [curios.v7.prototype.html](../../prototypes/curios/curios.v7.prototype.html). Its structure and the headless verification method (Comet over the DevTools protocol, no Chrome installed) are described in the superseded handoff.
- Commit directly on `main` and push; no feature branches unless asked.

## Suggested skills

- **prototype** for V8, and **frontend-design** for the per-size 3D dice, the shop cards and the lighter top row.
- **run** to open and check the prototype headless.
- **grilling** if V8 raises new rule questions; **domain-modeling** for any new term.
- **debug** for defects the user reports.
- **unslop** for any writing.
