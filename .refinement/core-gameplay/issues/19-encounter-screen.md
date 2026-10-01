Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 19: Encounter screen

**What to build:** the full encounter screen in the framework the spike chose, in V11's Kandinsky look at 1280 × 720. The player sees the performance line of six requests, the stage, the Charms column, Tricks, Sleeves, rerolls and wards, the score with its goal bar, the programme and the Commit disc. Dice sort into act rows after a roll settles; Fit buttons appear when they apply; the committed turn replays as a cascade of floating counts from the engine's events; choices open as a band that keeps the score, programme and Commit in view.

**Blocked by:** 02 (Foldkit spike), 03 (Full line-up search), 04 (Complete scoring cascade), 06 (Requests and wards)

**Status:** draft

- [x] Layout and styling match V11's desktop screen; geometric SVG glyphs, no emojis
- [x] Dice show numerals and D4–D12 labels; they slide into one row per act half a second after settling, the rest gathered aside
- [x] The performance line shows each request's shape, colour and marks (fulfilled, Mastery, failed, warded, at stake), the current one open with its dice boxes, bonus, penalty and printed Mastery
- [x] "Fit the <type>" and "Fit the highest score" appear only when the engine offers Fit
- [x] The cascade replays from events: counts read "+8" or "×1.5", yellow Applause, red Encore, blue Éclat, same size, kept inside the stage
- [ ] Non-score counts keep their word or icon (bouquets, wards, Muted): bouquets and wards do; Muted has no count because the engine emits no event for a muted die (see 22)
- [x] Pending choices open as a band; a die in a choice shows its face and its consequence ("D6 → D8", "D4 → destroyed")
- [x] Every element explains itself in a tooltip, with the keywords it names defined at its bottom
- [x] The Bow or Curtain call band shows what each pays
- [x] Screens added as later rules land (Charms, Tricks, Sleeves) render from state without rule code in the interface

## Notes

Built and checked by screenshots of the running app against V11's screen at 1280 × 720 (headless Chrome), and by Scene and story tests (`tests/interface/screen.test.ts`, `encounter-screen.test.ts`).

- **The frame is fixed at 1280 × 720** and centred; it is not scaled to the window and has no mobile layout (the mobile prototype is out of scope).
- **Regions**: run line and Jury rule, the six requests with marks (a ring for fulfilled, a star for Mastery, a Parasol for warded, a cross for failed, a coloured ring on the current one), Charms column, rerolls, wards, Tricks (with Strain and use buttons), Sleeves, score with goal bar, programme (Ensemble, Éclat, act rows with Mastery stars), Fit and Commit.
- **Using Tricks and Sleeves from the screen**: choose dice, then press the Trick's arrows or Use, or the Sleeve. Nudge and Whistle take one step; Echo takes the first chosen die as source and the rest as targets; Exchange swaps chosen dice in pairs. A stack of copies offers a step count for each copy on Nudge and Whistle.
- **Tooltips** are HTML over the canvas; the keywords a tooltip names are defined at its bottom. Dice explain themselves on hover; the dice are also buttons for keyboard and screen reader users, outside the picture.
- **Charm reordering** is drawn: dragging a Charm in the shop asks the engine to move it (`moveCharm`).
- **Not drawn yet**: the Mastery overview.
