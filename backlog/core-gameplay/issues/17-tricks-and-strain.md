Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 17: Tricks and Strain

**What to build:** the four Tricks and their cost. Nudge, Echo, Exchange and Whistle bend a roll in different ways; copies stack in a slot, each adding a step or a target per use. A use is free at Strain 0 and costs 2^Strain bouquets otherwise, then raises that Trick's Strain; each new encounter lowers it by one. Whistle is the only effect that edits a request.

**Blocked by:** 09 (Requests and wards)

**Status:** ready

- [x] Two Trick slots; a copy of a held Trick always stacks; a new Trick with full slots replaces a stack or is let go
- [x] Each Trick's effect, with copies, matches V11
- [x] Strain cost and decay follow the rule; a use without enough bouquets is rejected
- [x] A Strain bonus from a request eases its named Trick only
- [x] Whistle shifts a request's named values one up or down without wrapping
