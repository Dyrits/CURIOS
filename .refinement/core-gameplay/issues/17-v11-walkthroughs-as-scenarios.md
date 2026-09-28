Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 17: V11 walkthroughs as engine scenarios

**What to build:** V11's 22 scripted walkthroughs rewritten as engine tests, so the prototype's verified behaviour carries over. Each walkthrough becomes one or more scenarios: a fixture, a list of actions, and the expected state and events, named as the rule it shows. Scenarios the earlier tickets already cover are linked, not duplicated.

**Blocked by:** 07 (Mastery), 08 (Bow, Curtain call and Ovation), 10 (Skip a round for a Favour), 12 (Charm catalogue), 15 (Shop and economy), 16 (Jury rules and the Academy)

**Status:** draft

- [ ] Every V11 walkthrough maps to at least one named engine test
- [ ] Each disagreement between the engine and V11 is listed for the user, with which side the specification supports
- [ ] A seeded run can be played from start to victory or defeat through the public interface alone
