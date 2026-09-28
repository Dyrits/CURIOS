Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 04: Complete scoring cascade

**What to build:** the full scoring cascade without Charms. Each act's Applause is its base (times level) plus each die's face × power; its Encore is its base (times level) plus 2 per streak step. The Lead act is found for hand-wide bonuses, Éclat starts at 1, and the score is (Σ Applause × Encore) × Ensemble × Éclat. Every beat emits an event with its count so an interface can replay the cascade.

**Blocked by:** 01 (Engine tracer bullet)

**Status:** draft

- [ ] The act table follows the single rule (Encore = number of dice, Applause doubling per die) and is read from tuning
- [ ] Die power is 0, 1, 2, 3, 4 for D4 to D12; a D4 joins acts and earns bonuses with no face Applause
- [ ] Each act level adds the base Applause and Encore again
- [ ] An act's streak counts the preceding consecutive turns it scored, reset by a turn without it or a new encounter
- [ ] The Lead act is the act with the highest Applause × Encore before Charms
- [ ] Ensemble equals the number of acts
- [ ] Events come in cascade order: each act's Applause and Encore, then (later) Charms, then Ensemble and Éclat
- [ ] The V11 worked scoring examples reproduce exactly
