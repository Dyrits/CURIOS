Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 05: Dice growth and loss

**What to build:** dice as face sets that grow, decay and come back (ADR 0001 as amended), and the first typed pending choices. Upgrades and downgrades move a die one size step; a downgrade hides the highest active faces, an upgrade reactivates the faces the die held at that size. A D4 that decays is removed; a revival returns a bare D4. Momentum pays when every die scores. A die reward with a full pool of 8 asks which die to discard, or lets the player decline.

**Blocked by:** 01 (Engine tracer bullet)

**Status:** draft

- [ ] A die holds faces with value 1–12, up to two face-trait slots, an active flag and the size it appeared at; up to two die-trait slots
- [ ] Downgrade deactivates the highest-value active faces with no choice; a decayed D6 reads 1 2 3 4
- [ ] Upgrade reactivates faces held at the new size with values and traits intact, otherwise creates new ones
- [ ] A D4 that decays leaves the pool into a removed list; revival returns a removed die as a bare D4
- [ ] The run is lost when the pool is empty, and continues while one die remains
- [ ] Momentum triggers once per turn when every die scores, offering an upgrade or a revival, or 4 bouquets when neither is possible
- [ ] With 8 dice, a die reward opens a choice to discard a die for it or decline
- [ ] While a choice is pending, its answers are the only legal actions; each choice has its own type
