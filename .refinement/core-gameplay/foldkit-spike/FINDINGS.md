# Foldkit spike: findings

Decision: **keep Foldkit** for the interface. The engine did not change, and would not under either outcome.

The spike is one encounter screen on the engine (tickets 01, 03, 04, 05, 09), with a canvas dice stage. Driven through a whole encounter in headless Chrome with no console errors, from offers to the Momentum choice, cleared, and the next round's offers.

## Why keep it

- The shapes match: engine state and action in, state and events out, against Foldkit's Model, Message and update. The update applies the action, queues the events and replays them, with no rule code in the Model.
- Exhaustive matching earned its keep. When the engine grew, the typecheck and the tests failed at exactly the two places that needed new cases.
- The declarative canvas suits the dice stage: an animation is the same pure function at a later clock, and the animation frame runs only while something moves.
- The update is testable with no DOM, and the interface tests run in milliseconds beside the engine's.
- The screen's own randomness (where a die lands, its spin) is drawn in a Command, so the engine's generator stays in its state and a run replays from its seed.

## Costs and risks

- Foldkit 0.163.0, the Vite plugin 0.24.0 and Effect 4.0.0-rc.116 are pinned exactly, and upgrading them is deliberate work.
- `RunState` and `GameEvent` enter the Model through `Schema.declare`, so Foldkit sees them as opaque.
- The canvas is not the DOM: hit testing is by hand, and a row of real buttons gives keyboard and screen-reader access to the dice.
- The builder-style views and Effect's `Array`, `Option` and `Match` take some reading time.
- Not measured: frame rate on a phone, or loading the build in Capacitor or Tauri.

## For tickets 19 to 21

- Ticket 19: extend `playEvent` in `playback.ts` and the view, and add no rule code. Input is gated by `isIdle`, and the screen's `shown` state deliberately lags the engine while a turn replays; keep both rules. A die's size is its number of active faces (ADR 0001), not `faces.length`. There is no Fit button yet because requests arrive with ticket 06. The offer, choice and end bands are placeholders, tooltips must be HTML over the canvas, and the layout is not V11's 1280 × 720.
- Ticket 20: encounter kind names have no accents (`soiree`) because the engine's kinds have none.
- Ticket 21: do not rely on Foldkit to serialise `RunState`; save the seed, tuning and actions, or an engine snapshot. Reduced motion means changing `FLIGHT_MS` and the hold times, which are constants. Sorting, solid or flat dice, and sound do not exist yet.
- Tests: copy `dispatch` and `settled` from `tests/interface/encounter-screen.test.ts` to play a run headlessly. If the engine changes how it draws randomness, re-pick seeds 3, 7 and 10.
