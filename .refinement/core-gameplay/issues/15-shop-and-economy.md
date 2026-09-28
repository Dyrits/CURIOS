Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 15: Shop and economy

**What to build:** the shop after each cleared encounter and the bouquet economy around it. The shop holds at most six wares (2 Charms, 1 Alteration, 1 act level from 3, 1 Spectacle, the cycle's Patronage), one of them the product of the day at half price. The player buys, sells Charm stacks, refreshes, reorders Charms and leaves; or chooses Skip the shop on the cleared screen instead.

**Blocked by:** 09 (Run structure), 11 (Charm framework), 13 (Traits, Alterations, Sleeves and the Claque)

**Status:** draft

- [ ] Prices snap to 4, 6, 8, 10, 12, 18, 24, 30, 36 (nearest, ties up); the product of the day is half, snapped down
- [ ] A copy of a held Charm costs its price × the stack it makes, and the shop shows that stack
- [ ] Selling a stack returns half the base price per copy
- [ ] A refresh costs 2, +1 per refresh in the same shop, and redraws wares and the product of the day but never the Patronage
- [ ] Charm rarity weights come from tuning (62 / 30 / 8)
- [ ] One Patronage per cycle, on offer until bought or until the Jury, priced from tuning
- [ ] Spectacles apply on purchase (The Hermit doubles bouquets up to +24; The Twins copies a chosen die exactly)
- [ ] Buying an act level raises that act's level
- [ ] Skip the shop pays 2 per full 6 bouquets held, at most 12 (20 with "A savings book"); leaving a seen shop pays nothing
- [ ] V11's Spectacles and Patronages ship as data
