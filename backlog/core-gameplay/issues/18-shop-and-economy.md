Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 18: Shop and economy

**What to build:** the shop after each cleared encounter and the bouquet economy around it. The shop holds at most six wares (2 Charms, 1 Alteration, 1 act level from 3, 1 Spectacle, the cycle's Patronage), one of them the product of the day at half price. The player buys, sells Charm stacks, refreshes, reorders Charms and leaves; or chooses Skip the shop on the cleared screen instead.

**Blocked by:** 12 (Run structure), 14 (Charm framework), 16 (Traits, Alterations, Sleeves and the Claque)

**Status:** ready

- [x] Prices snap to 4, 6, 8, 10, 12, 18, 24, 30, 36 (nearest, ties up); the product of the day is half, snapped down
- [x] A copy of a held Charm costs its price × the stack it makes, and the shop shows that stack
- [x] Selling a stack returns half the base price per copy
- [x] A refresh costs 2, +1 per refresh in the same shop, and redraws wares and the product of the day but never the Patronage
- [x] Charm rarity weights come from tuning (62 / 30 / 8)
- [x] One Patronage per cycle, on offer until bought or until the Jury, priced from tuning
- [x] Spectacles apply on purchase (The Hermit doubles bouquets up to +24; The Twins copies a chosen die exactly)
- [x] Buying an act level raises that act's level
- [x] Skip the shop pays 2 per full 6 bouquets held, at most 12 (20 with "A savings book"); leaving a seen shop pays nothing
- [x] V11's Spectacles and Patronages ship as data
