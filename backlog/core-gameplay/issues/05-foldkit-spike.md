Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 05: Foldkit spike

**What to build:** one encounter screen built in Foldkit on top of the engine from 01, to decide whether Foldkit carries the interface (ADR 0003). The player sees the dice roll onto a canvas stage and land without overlapping, picks dice to reroll, sees the line-up preview and score, commits, and watches the score and goal bar move from the engine's events. The spike ends with a written keep-or-drop decision and its reasons, recorded as a finding and, if Foldkit is dropped, the alternative to try.

**Blocked by:** 04 (Engine tracer bullet)

**Status:** ready

- [x] The screen holds only presentation state (animation, selection, tooltips) and sends engine actions
- [x] Dice roll onto a canvas stage, land at random without overlapping, and show numerals
- [x] Rerolling chosen dice, the line-up preview and Commit work against the real engine
- [x] The score and goal bar animate from the returned events, not from recomputed rules
- [x] The build produces a static single-page app that a Capacitor wrapper can load
- [x] A keep-or-drop decision on Foldkit is recorded with its reasons; the engine does not change either way
