Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 12: Charm catalogue

**What to build:** every remaining V11 Charm, with its price, rarity and effect, on the framework from 11. This includes the Charms that change encounter shape (Another Hand's extra turn, Rabbit's Foot's rerolls) and placeholders such as Coquette and Rave Review as V11 has them.

**Blocked by:** 11 (Charm framework)

**Status:** draft

- [ ] Every Charm in V11's catalogue exists with V11's numbers
- [ ] Each Charm has at least one test stating its effect as a rule, including what its copies do
- [x] Charms that change turns or rerolls do so through the encounter's counts, not special cases in the flow
- [x] Any disagreement between V11 and the ledger is listed for the user, not silently resolved

## Notes

Sleight, Improvisation and Nest Egg exist as records marked `awaiting` (Tricks and Strain, then the shop); they get their effects with tickets 14 and 15, which is why the first two boxes stay open until then.

Disagreements between V11 and the ledger, for the user:

- The ledger's catalogue table words Charms in the old vocabulary (coins, figure, combination); the engine uses bouquets, act and line-up. No number differs.
- Sixth Die is in the ledger's first batch but became The Twins, a Spectacle sold in the shop (DECISIONS round 32, answer 3), so it is not a Charm. Ticket 15 builds it.
- V11 sets the Lead act's worth after die-triggered Charms; the specification and CONTEXT say before Charms, and the engine follows them (ticket 11).
- "Final turn" Charms (Grand Finale, Last Call) read turn 6 only, as in V11's text, not the encounter's last turn.
- Éclat is floored with plain `Math.floor`, as V11 does, so floating-point error such as 0.1 × 3 could drop a point.
- Aftercare and Rainy Day give one Parasol and one ransom whatever the copies, as V11 does, though Soft Landing and Patient Hands give one Parasol per copy.
