Source: core-gameplay ([specification draft](../specification.md))
Category: enhancement

# 17: V11 walkthroughs as engine scenarios

**What to build:** V11's 22 scripted walkthroughs rewritten as engine tests, so the prototype's verified behaviour carries over. Each walkthrough becomes one or more scenarios: a fixture, a list of actions, and the expected state and events, named as the rule it shows. Scenarios the earlier tickets already cover are linked, not duplicated.

**Blocked by:** 07 (Mastery), 08 (Bow, Curtain call and Ovation), 10 (Skip a round for a Favour), 12 (Charm catalogue), 15 (Shop and economy), 16 (Jury rules and the Academy)

**Status:** draft

- [x] Every V11 walkthrough maps to at least one named engine test
- [x] Each disagreement between the engine and V11 is listed for the user, with which side the specification supports
- [x] A seeded run can be played from start to victory or defeat through the public interface alone

## Notes

The scenarios are in `tests/engine/v11-walkthroughs.test.ts`, one `describe` per walkthrough, with links to the test files that cover the same rules in depth. The numbers in them are those of V11's rules model, run headlessly the way the balance bot loads it.

Disagreements between the engine and V11, and which side the specification supports:

- **The walkthroughs' own texts are stale in their numbers**, not the model: walkthrough 1 says a Full house scores 326 where V11's model gives 298 (the ledger's single act-table rule, which the specification adopts); walkthrough 7 says four 5s score 560 where the model gives 272; walkthrough 16 says 2,394 and 1,862 where the model gives 1,152 and 896. The engine matches the model in all three. The tests use the model's numbers and the goal of 200 in walkthrough 7, so a goal of 300 is not reached on turn 1.
- **Found and fixed:** the engine did not let Double Take answer requests. In V11 an even-sized n of a kind of four or more answers n ÷ 2 open Pairs of a request, and counts n ÷ 2 acts for a request naming a count of acts (walkthrough 21: a Wish for two Pairs is fulfilled by four 6s). The engine now does the same. The specification supports V11 (Double Take changes how Pairs are counted).
- **Found and fixed:** V11 credits a request to Mastery held before the turn, then to the roll, then to a star the scoring earned. The engine credited the star before the roll; it now follows V11's order, which changes only which of `lineUp` and `mastery` a fulfilment is credited to.
- **Not carried over:** the walkthroughs' interface steps (dice solids and flat shapes, the Nudge arrows, tooltips, marks on request dots, the Charms line's drag reordering). They belong to tickets 19 to 21; the engine side of each, such as `moveCharm` and Fit, is tested.
