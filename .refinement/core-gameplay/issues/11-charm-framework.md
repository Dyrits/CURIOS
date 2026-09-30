Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 11: Charm framework

**What to build:** Charms as data with small effect functions, hooked into the cascade. Up to six stacks trigger in slot order; copies share a stack. The core calls hooks by trigger point (on a die scoring, on an act, hand-wide, retrigger, on a request, on encounter end, in the shop) and never names a Charm, except Mirror (copies the Charm to its right) and Double Take (changes how Pairs count and can raise Ensemble). A handful of V11 Charms, one per trigger point, prove the hooks.

**Blocked by:** 04 (Complete scoring cascade)

**Status:** draft

- [x] A Charm is a record (id, name, rarity, price, description) with optional hooks per trigger point
- [x] Stacks trigger in slot order; each Charm's rules say what copies do
- [x] Die-triggered and act-specific Charms act on their act; hand-wide Charms add to or multiply Éclat in slot order, and their Applause and Encore go to the Lead act
- [x] Retriggers repeat the triggered effects as V11 does
- [x] Mirror and Double Take behave as the ledger states
- [x] A Charm gained with all slots full opens a choice to replace a stack (discarding its copies) or let it go
- [x] Moving a Charm between slots changes trigger order
- [x] Every Charm trigger emits an event with its count
