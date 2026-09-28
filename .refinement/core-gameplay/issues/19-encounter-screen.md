Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 19: Encounter screen

**What to build:** the full encounter screen in the framework the spike chose, in V11's Kandinsky look at 1280 × 720. The player sees the performance line of six requests, the stage, the Charms column, Tricks, Sleeves, rerolls and wards, the score with its goal bar, the programme and the Commit disc. Dice sort into act rows after a roll settles; Fit buttons appear when they apply; the committed turn replays as a cascade of floating counts from the engine's events; choices open as a band that keeps the score, programme and Commit in view.

**Blocked by:** 02 (Foldkit spike), 03 (Full line-up search), 04 (Complete scoring cascade), 06 (Requests and wards)

**Status:** draft

- [ ] Layout and styling match V11's desktop screen; geometric SVG glyphs, no emojis
- [ ] Dice show numerals and D4–D12 labels; they slide into one row per act half a second after settling, the rest gathered aside
- [ ] The performance line shows each request's shape, colour and marks (fulfilled, Mastery, failed, warded, at stake), the current one open with its dice boxes, bonus, penalty and printed Mastery
- [ ] "Fit the <type>" and "Fit the highest score" appear only when the engine offers Fit
- [ ] The cascade replays from events: counts read "+8" or "×1.5", yellow Applause, red Encore, blue Éclat, same size, kept inside the stage
- [ ] Non-score counts keep their word or icon (bouquets, wards, Muted)
- [ ] Pending choices open as a band; a die in a choice shows its face and its consequence ("D6 → D8", "D4 → destroyed")
- [ ] Every element explains itself in a tooltip, with the keywords it names defined at its bottom
- [ ] The Bow or Curtain call band shows what each pays
- [ ] Screens added as later rules land (Charms, Tricks, Sleeves) render from state without rule code in the interface
