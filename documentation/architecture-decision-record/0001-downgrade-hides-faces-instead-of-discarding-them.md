---
status: accepted
---

# Die downgrade hides faces instead of discarding them

Under the settled encounter redesign, an unblocked Threat downgrades a permanent die, and the old rule required the player to choose which physical faces to discard every single time — with Threats uncapped per turn, a heavily escalated opponent could force several of these choices in one turn for no strategic payoff most of the time. We considered keeping the choice but defaulting to a smart pick (highest values pre-selected, override only when a trait or specific value was at stake), but rejected it: it still leaves the choice technically live, and doesn't remove the interaction on the common case, just its cost.

Instead, downgrade now deactivates a die's lowest-value physical faces down to its new size automatically, with no player choice. A deactivated face's traits go dormant rather than being destroyed. Upgrade reverses this: a size the die previously held reactivates its original physical face (value and traits intact); only a size the die has never held generates a genuinely new face. Removal (a d4 hit by a Threat) is unaffected and stays total — Revival still returns a removed die as a bare d4 with no memory of what it carried.

Consequence: Compost, a kept Charm whose entire premise was rescuing a trait from a face about to be discarded, loses its trigger — nothing is ever discarded on downgrade anymore, and removal destroys everything at once with no salvage granularity. Compost is cut rather than repaired. Deep Roots (a die trait) is weakened but not cut: restoring a previously-held face is now automatic and free, so Deep Roots only matters for genuinely new faces, not the more common restoration case.
