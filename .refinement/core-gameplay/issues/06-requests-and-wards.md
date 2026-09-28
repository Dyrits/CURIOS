Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 06: Requests and wards

**What to build:** the crowd's six requests per encounter. They are drawn when the encounter is created, one per turn, with type, need, depth, printed Mastery, bonus and (for a Scandal) effect. After scoring, the request resolves: fulfilled by the line-up, else warded by a Parasol, else its penalty applies. A failed Heckle asks which die decays; a failed Snub zeroes the turn; a failed Scandal applies its effect. Fulfilled requests pay their bonus for the rest of the encounter.

**Blocked by:** 03 (Full line-up search), 05 (Dice growth and loss)

**Status:** draft

- [ ] The mix per encounter kind comes from tuning (Matinée 2/2/2/0, Soirée 1/2/2/1, Gala and Jury 0/2/2/2 Wishes/Heckles/Snubs/Scandals)
- [ ] Requests never need more dice than the pool held when drawn
- [ ] Depths General, Qualified, Exact grow with cycle and encounter kind; compound requests appear from cycle 2 and take their hardest part's depth
- [ ] The line-up fulfils a request automatically; a Wish has a larger bonus and no penalty
- [ ] A failed Heckle opens a choice of die to decay (a D4 is destroyed)
- [ ] A failed Snub makes the turn's line-up score nothing
- [ ] A Scandal on the last turn whose effect only touches later turns carries over to the next encounter
- [ ] Bonuses: rerolls, −1 Strain on a named Trick held, a Parasol, a free Alteration if a Sleeve is empty
- [ ] A Parasol wards one failed Heckle or Snub, is spent automatically, and a ward earned by the turn's scoring wards that turn; Scandals are never warded
- [ ] Each request exposes its dice-box notation (`[?][?]`, `[?][?][+]`, `|`, `[↑]`, `[6↑]`) for display
