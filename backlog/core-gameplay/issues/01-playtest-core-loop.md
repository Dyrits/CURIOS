# Playtest the revised Curios core-loop prototype

Category: enhancement
Status: ready

Question: Do attack, defense, unused income, and growth create interesting decisions without making turns cumbersome?

The runnable, self-contained experiment is [curios.v2.prototype.html](../../../prototypes/curios/curios.v2.prototype.html). Version 1 remains directly runnable alongside it. Both were captured in the nested `prototypes/curios/` repository, which was removed on 2026-09-18; the artifacts are preserved in this repository's history from `afb5831` onward and its per-version commit hashes no longer resolve.

Read [CURRENT-RULES.md](../../../.refinement/core-gameplay/CURRENT-RULES.md) for consolidated decisions and assumptions, and [FINDINGS-v2.md](../../../.refinement/core-gameplay/FINDINGS-v2.md) for observations and remaining questions. [RETURN-HANDOFF.md](../../../.agents/handoffs/2026-09-15-2234-v2-return-handoff.md) links the experiment back to the design sources.

Verdict: the revised loop is implemented, all eight walkthroughs executed through real browser controls, and a complete controlled run reached victory. Desktop and narrow-screen layouts were inspected. Human enjoyment, ease of understanding, and balance remain unvalidated.

## Comments

- 2026-09-15: Version 2 implements the user-approved redesign, including exponential all-different, separate defensive combinations, growth revival, stored Trick charges, lasting bonus dice, and unused income. Preserved v1 unchanged. Provisional choices are labelled rather than silently treated as approved rules.
- Version 2 capture: commit `0ab3a0b` on `prototype/core-loop-v2` in the former nested `prototypes/curios/` repository (removed 2026-09-18; hash no longer resolves). The nested worktree was clean after capture. All eight walkthroughs and a 14-turn controlled run were exercised in the browser; the original v1 HTML remains identical to `3f4c2dd`.

- 2026-09-14: Seven guided walkthroughs and random free play implemented. The key interpretation to settle is whether a full-pool singles prediction should also double damage when the player resolves other group types. Current behavior permits that and is labelled provisional. Preserve the explicitly accepted guaranteed singles route while discussing its boundary.
- Local capture: commit `3f4c2dd` on `prototype/core-loop` in the former nested prototype repository (removed 2026-09-18; hash no longer resolves). Working tree was clean after capture.
