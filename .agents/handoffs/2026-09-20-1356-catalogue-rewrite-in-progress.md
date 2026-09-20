# Curios — catalogue rewrite in progress, priority subset done

Prepared 2026-09-20 13:56 Europe/Paris.

Supersedes: [2026-09-20-0915-encounter-redesign-settled.md](2026-09-20-0915-encounter-redesign-settled.md). Its "open frontier" item 2, "the catalogue rewrite," is partially done — this handoff narrows that down to what's left. Everything else in that handoff (the settled encounter model itself, the tuning gap, items 3–7 of its open frontier except the naming question) is unchanged and still holds.

No gameplay was implemented and no prototype was touched. V4 is unchanged and still runs the old model.

## What happened this session

Ran the 27-Charm / 23-cut catalogue through classifier.dev against the catalogue's own filter test (Engine / Numeric / Hybrid / none of these), then interviewed through a prioritized subset of the findings via `/grill-with-documentation`. Decisions made and already written into the documents (not repeated here — read the diffs):

- **Naming**: `Menace` → `Threat` everywhere (glossary, settled model, draft spec), matching the plain-English `Nullify`/`Hex`. Resolved item 3 from the prior handoff's open frontier.
- **ADR-0001** ([`documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md`](../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md)): die downgrade no longer asks the player to choose which faces to discard. It automatically deactivates the lowest-value physical faces; their traits go dormant and reactivate on upgrade back to that size. Removal (a d4 hit by a Threat) is unaffected and stays total. This killed Compost's trigger entirely.
- **Breaking dice**: added a second award path, a Clean Break (breaking every intent revealed in a turn) grants a breaking die directly, independent of the Break counter, same arrival rule as the counter's die. See `redesign-settled.md`'s Breaking dice section and `CONTEXT.md`'s new `Clean Break` / `Removed die` entries.
- **Catalogue changes**: cut Compost (dead trigger), Practice Book (duplicates D02 Studious/F04 Etched, slot-free), Patient Patron (duplicates D03 Frugal/F03 Gilded, slot-free), Careful Ending (flat, no decision). Rewrote Empty Chair, Aftercare, Rainy Day. Wrote the round-14 Rare as **Double Take** (four of a kind also scores as two pair-type groups — an explicit, scoped exception to Maximal grouping and one-group-per-die). Fusion recipe table down to three entries. Charm IDs renumbered sequentially: 24 kept, 27 cut.

Full detail is in [`redesign-catalogue.md`](../../.refinement/core-gameplay/next/redesign-catalogue.md) itself — it's current, not a draft of these changes.

## What's left in the catalogue rewrite

1. **~20 kept Charms still need a confirmation pass**: Soft Landing, Hollow Chorus, Gap Walker, Kaleidoscope, Familiar Tune, Open Mind, Long Memory, Polished Edges, Second Look, Borrowed Time, Patient Hands, Steady Hand, Improvisation, Mirror Step, Slow Sap, Grafted Branch, Anchor, Deep Roots, Nest Egg, Working Capital. None use dead-trigger language or "damage" as a noun (checked), so this is likely a quick confirm-or-flag pass rather than a full interview, but don't assume — check each against `redesign-settled.md` before signing off.
2. **D09 Resilient and F09 Farewell** (die/face traits, not Charms) still key off sacrifice/exhaustion, the exact trigger class the Charms were just rewritten out of. Flagged in `redesign-catalogue.md`'s "What still needs deciding" item 5, not fixed — out of this session's declared scope.
3. The catalogue's own remaining "What still needs deciding" items 1–4 (Trick pricing reversal, Twinbud's prize, Improvisation's fate under two Trick slots, all rarity/price tuning) are untouched.

## Next session: a new prototype?

The user's instinct going in was to prototype something next, but the prior handoff flagged prototyping as **not authorized**: no scope approved, and full tuning is still an open gap ([redesign-settled.md](../../.refinement/core-gameplay/next/redesign-settled.md)'s Open item 1). That blocker is about a full V5 build needing every number tuned — it does not necessarily block a narrow, throwaway prototype aimed at one mechanical question with placeholder numbers, which is exactly what `/prototype` is for. This session produced several candidates that are pure state-model questions, answerable without real tuning: does the automatic downgrade/dormant-face-reactivation (ADR-0001) feel right when played, does Double Take's triple-group scoring feel exciting or broken even with made-up Value/Force numbers, does the Clean Break bonus die register as a meaningful moment.

**Don't assume the scope. Ask the user which question a prototype should answer, and confirm it's authorized before starting** — this is exactly the kind of open item grilling exists to resolve, not something to infer from "I guess we can work on a new prototype."

## Suggested skills

Call these through the Skill tool:

- **grill-with-documentation** — first, to settle exactly which question the next prototype answers and get explicit authorization, before reaching for `/prototype` itself.
- **prototype** — once scoped and authorized, to build the throwaway.
- **grilling** — if instead the user wants to continue the ~20-Charm confirmation pass rather than prototype.
- **hand-off** — for the next versioned file in this directory.
