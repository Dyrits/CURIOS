Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 04: Engine tracer bullet

**What to build:** the smallest playable path through the rules engine. A run starts from a seed with four D6s, enters one encounter, and the player rolls, rerolls chosen dice, and commits across six turns with six shared rerolls. Each commit scores the best line-up of n-of-a-kind acts (and a lone High die), adds to the score, and the encounter is won when the goal is reached or lost when the turns run out. Every action returns the next state and the ordered events it produced, or a rejection with a reason. This sets up the project (strict TypeScript, a test runner), the seeded generator held in the state, the tuning table passed at run start, and the test-only fixture builder that forces roll values.

**Blocked by:** None (can start immediately)

**Status:** ready

- [x] Starting a run and applying an action are the only entry points; each returns the state and its events, or a rejection that leaves the state unchanged
- [x] The engine uses no DOM, clock or global randomness; all randomness comes from the generator in the state
- [x] Same seed and same actions give the same state and events (determinism test)
- [x] Rerolls are shared across the encounter's turns; turns and rerolls come from the tuning table
- [x] The line-up takes at most one same-value act per value and a High die only when one die outside every act holds the top value
- [x] A turn's score is Σ (Applause × Encore) × Ensemble, using the tuning table's act values
- [x] The encounter ends won when the goal is reached and lost after the last turn otherwise
- [x] The fixture builder lives with the tests, not in the engine's public interface
- [x] Names follow CONTEXT.md; actions and events are handled exhaustively
