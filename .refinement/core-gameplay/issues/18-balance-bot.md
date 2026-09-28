Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 18: Balance bot

**What to build:** a headless bot that plays many seeded runs through the engine's public interface and reports what happened, so the designer can read the effect of a tuning change. It plays like a human: chasing the request while it can be met, keeping scoring dice otherwise, buying what raises its mean score. It holds no rules of its own.

**Blocked by:** 17 (V11 walkthroughs as engine scenarios)

**Status:** draft

- [ ] The bot only calls the engine's public entry points and queries
- [ ] It runs a given number of seeded runs with a given tuning table on demand
- [ ] The report gives wins, defeats by round, bouquets earned and spent, Ovations and Mastery answers
- [ ] Readings at default tuning are compared with V11's bot (about 3 to 8 wins in 200 at goal scale 3) and the comparison goes to FINDINGS
- [ ] The bot is not part of the test suite
