Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 06: Full line-up search

**What to build:** the automatic line-up search, complete. The engine finds every act (Pair to Eight of a kind, Straights of 4 to 8, High die), picks the arrangement with the highest Σ Applause × Encore, and offers Fit: the best arrangement answering the turn's request when the chosen one misses it. The Fit choice lasts for the turn. Common line-ups carry names (Full house, Two pair, …) for the log and Charms.

**Blocked by:** 04 (Engine tracer bullet)

**Status:** ready

- [x] Straights of 4 to 8 are acts of their own; straights past 6 need faces above 6; values run 1 to 12
- [x] A die belongs to at most one act; same-value dice never split into two same-value acts
- [x] A straight can take one die of a value that also forms a kind (5 5 5 2 3 4 6 plays a straight and a Pair)
- [x] A High die is an act only when one die outside every other act is strictly highest; alone it is the line-up when nothing else scores
- [x] At most four acts in a line-up
- [x] When a value has dice of different strength in a straight, both the weakest and strongest die are tried
- [x] Ties favour the arrangement fulfilling the request, then more dice
- [x] Fit is offered only when the chosen line-up misses the request and an answering arrangement exists; switching back restores the best score; the next turn starts from the best score
- [x] The preview and the Fit alternative are pure queries of the state
