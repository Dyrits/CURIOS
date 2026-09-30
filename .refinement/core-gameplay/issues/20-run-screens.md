Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 20: Run screens

**What to build:** every screen around the encounter, so a whole run is playable in the browser. Round choice with its offers, requests by type, Favour and Jury; the run line of 18 dots; the cleared screen with its bill and Skip the shop; the shop with drag reordering of Charms and what the player holds; defeat with its reason and victory; the curtain opening on a new run and falling on defeat; the run log.

**Blocked by:** 09 (Run structure), 15 (Shop and economy), 19 (Encounter screen)

**Status:** draft

- [x] Round choice shows each encounter's goal, bounty and six requests by type in order, full text on hover; the skip shows its Favour; the cycle's Jury and its rule are shown from the cycle's start
- [x] The run line shows 18 dots, larger Jury dots and the current round
- [x] The cleared screen itemises income and offers Skip the shop with its payout
- [x] The shop shows wares, prices, the product of the day (name in yellow, full price struck), stack previews, refresh cost, and the player's Charms, Tricks and Alterations; Charms reorder by drag
- [x] Defeat names its reason; the curtain frames the run
- [x] The run log is written from engine events
- [x] The static build plays a full run from a web page

## Notes

Screens are in `src/interface/screens.ts` (title and curtain, round choice, cleared bill, shop, ending, run log), tested in `tests/interface/run-screens.test.ts`, and each was looked at in headless Chrome against V11's screens.

- **The curtain** is two red panels that part when the run starts and close behind the defeat screen. Victory keeps the curtain open.
- **The shop** buys through the engine: a ware that needs a choice (the act of an act level, the Charm stack to replace when every slot is full, the die The Twins copies and the one it discards) asks for it on the screen first, so nothing is paid for a declined choice.
- **Charms reorder by drag** with Foldkit's DragAndDrop (pointer and keyboard); a drop past the last Charm puts it last. Checked in a real browser with synthetic mouse events; the drag itself is not covered by a test, since it resolves its target from the DOM.
- **Skip the shop** shows its payout from the engine's `skipPayout` query.
- **The run log** writes a line for each event (`src/interface/log.ts`, exhaustive over `GameEvent`); an event with no line is one that only moves the picture.
- **Not built:** a shop screen for the mobile layout, and sound (ticket 21).
- **The static build** (`npm run build`, then `npm run preview` or any static server) plays from the title to the ending in headless Chrome. Opened straight from disk (`file://`) the page stays blank, since browsers refuse module scripts there; a web server or a wrapper serving its own origin (Capacitor, Tauri) is needed.
