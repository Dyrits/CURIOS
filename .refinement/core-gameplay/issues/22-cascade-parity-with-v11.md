Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 22: Cascade parity with V11

**What to build:** close the gaps the review of the V11 parity pass found between the cascade replay and the V11 prototype (`prototypes/curios/curios.v11.prototype.html`, replay code near lines 3060–3130). See [the review](../review/2026-10-02-v11-parity-review.md).

**Blocked by:** none

**Status:** draft

- [x] Commit's total ramps up in steps as V11 does (14 steps of 18 ms), and a Scene test pins the ramp
- [x] The pacing constants match V11's (Ensemble 280, Éclat 260/400, added 210/240, act rows 200–300), or a playtest note records why they differ
- [x] Floating counts stay inside the stage, also for dice on the top row or at the edge, and a test pins the stacking and the clamp
- [ ] An Éclat count shows its sign and the multiplied one shakes, as in V11
- [ ] A Muted die shows a "Muted" count as in V11, if the engine emits an event for it
- [ ] The cascade sounds are pinned by a test

## Notes

Done 2026-10-02: the ramp (`rampedTotal`), V11's constants (act 300, Ensemble 280, Éclat 400, added 210) and a clamp of floaters to the stage, each pinned in `tests/interface/cascade.test.ts`. Not done: the Éclat sign and shake and the "Muted" count, because the engine emits no event for either (a muted die is skipped silently; `eclatCounted` carries only the final value); and the sound tests. The first two need an engine event first. The pacing still wants a playtest by eye.

Issue 19 ticks "kept inside the stage" and "Non-score counts keep their word or icon (bouquets, wards, Muted)"; the review found neither fully true, so those two ticks should be re-read once this lands. Its Notes also still say Charm reordering by dragging is not drawn, though the interface now handles `DragAndDrop`.
