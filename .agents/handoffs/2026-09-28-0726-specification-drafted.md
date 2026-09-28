# Specification drafted; prototyping is over

Prepared 2026-09-28 07:26 Europe/Paris.

Supersedes: [2026-09-27-2343-v11-round-33-live-changes.md](2026-09-27-2343-v11-round-33-live-changes.md). Its three open points are settled (answers 29 to 31 in [DECISIONS round 33](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md)), and its code map in [2026-09-27-1248-v11-build-in-progress.md](2026-09-27-1248-v11-build-in-progress.md) still holds for V11.

## Resume here

Prototyping ended. The user named answer 29 (a Charm copy costs its price × the stack it makes) "the last change before implementation", then asked for the specification. The draft is at [.refinement/core-gameplay/specification.md](../../.refinement/core-gameplay/specification.md), `Status: draft`, committed in `7ccbe10`. It is **not published** to `backlog/`: publishing needs an explicit request ("publish").

This session's commits on `main`, all pushed: `f9efca5` (answer 29), `21b758c` (answers 30 and 31: selling a stack stays at half price per copy; a Curtain call ends with the last request), `7ccbe10` (the specification draft, and CONTEXT.md's shop entry fixed for Skip the shop).

## Next

1. The user reviews the draft. Likely asks: publish it (copy to `backlog/core-gameplay/specification.md` with `Status: ready`, replacing the 2026-09-18 version; link the draft to it), or `/to-tickets` into `.refinement/core-gameplay/issues/`.
2. The Foldkit spike: one encounter screen with its canvas stage (ADR 0003). The rules engine does not depend on its outcome.
3. The engine, test-first, through the one seam the user confirmed: start a run / apply an action → state + events. V11's 22 walkthroughs become scenario tests.

## Facts a fresh agent would not guess

- **Two inferences in answer 31 the user did not state explicitly**: Another Hand's seventh turn still counts when the goal is not yet reached (and a Bow pays for it); if the goal falls on the sixth request's turn with a turn left, the Bow is the only choice. Flagged to the user, not yet confirmed.
- **The "last playtest" of round 33, answer 12 never ran as its own session**; the live play behind answers 17 to 31 stood in for it. Recorded in the specification's Further Notes.
- **The bot wins about 3 to 8 of 200 runs** at goal scale 3 since the new act table (17 before). The user has still not reacted. FINDINGS lacks answers 24 to 31.
- `/to-specifications` and other personal skills live in `~/.claude/skills/` and may not appear in the skill list; invoke them by name when the user types them.
- Headless checks: `/tmp/v10/curtain33.mjs` walks the Curtain call walkthrough (now with Another Hand) and prints turn and phase per step; `/tmp/v10/shop33.mjs` shows the shop prices. There is no `timeout` command on this machine; the shell is fish.

## Suggested skills

- **to-tickets** to split the specification into issues; **documentation** or a plain edit if the user amends the draft.
- **foldkit**, **generate-program** and **frontend-design** for the spike; **prototype** only for narrow questions such as the mobile layout.
- **codebase-design** and **test-driven-development** for the rules engine.
- **domain-modeling** when a term changes; **unslop** for anything written.
