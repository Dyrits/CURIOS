Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 21: Settings, sound and saved runs

**What to build:** the comforts around play. Settings turn dice sorting off, switch dice between solids and flat shapes, mute sound and respect reduced motion. Rolls, scores and outcomes have sounds. The run is saved between sessions and resumes exactly, since the engine is deterministic.

**Blocked by:** 20 (Run screens)

**Status:** draft

- [x] Sorting can be turned off so dice stay where they land
- [x] Dice can be drawn as solids or flat shapes
- [x] Sounds play for rolls, scores and outcomes; mute and reduced motion are respected
- [x] Closing and reopening the page resumes the run at the same state
- [x] A saved run replays to the same state from its seed, tuning and actions (or its snapshot)

## Notes

- **Settings** (`settings.ts`, the gear in the run line): sorting, flat or solid dice, mute, reduced motion; kept in `localStorage` under `curios.settings`, reduced motion defaulting to the system's preference. Reduced motion runs the animation clock 60 times faster, so throws, slides and counts are over at once.
- **Dice shapes** (`stage-shapes.ts`): a silhouette for each size (triangle, square, diamond, kite, pentagon); flat dice are yellow, red, blue, green and black; solids are tinted with facet lines; 6 and 9 are underlined.
- **Sounds** (`sound.ts`): WebAudio tones made on the spot, issued from the replay of events, none when muted. They were not heard in this session: the tests check which events sound and that each sound has tones, and the headless browser ran them without error.
- **Save** (`save.ts`): `{version, seed, actions}` in `curios.run`, written by the first frame after each action and forgotten when the run ends; the title offers "Continue the run" when a save still replays through the engine and ignores one that does not. A save holds no state, so it cannot disagree with the rules; bump `SAVE_VERSION` when a rule change would make old actions mean something else.
- **Not done:** the selection of dice and any open band are not saved, so a resumed turn starts with nothing chosen; the dice are thrown again onto the stage rather than landing where they lay.
