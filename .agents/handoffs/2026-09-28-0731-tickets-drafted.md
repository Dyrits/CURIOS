# Tickets drafted from the specification

Prepared 2026-09-28 07:31 Europe/Paris.

Supersedes: [2026-09-28-0726-specification-drafted.md](2026-09-28-0726-specification-drafted.md). Its "Facts a fresh agent would not guess" still hold; read that section.

## Resume here

`/to-tickets` split the draft specification ([.refinement/core-gameplay/specification.md](../../.refinement/core-gameplay/specification.md)) into 21 draft tickets in [.refinement/core-gameplay/issues/](../../.refinement/core-gameplay/issues/), commit `381a16f`, pushed to `main`. Every ticket and the specification are `Status: draft`. Nothing is published to `backlog/`; that needs the user to say "publish".

The user approved the breakdown with "Do as you see best", so every choice below was mine and has not been reviewed in detail:

- **Rule tickets stay inside the engine (01–17).** They are checked by tests at the engine's one seam. The interface (19–21) starts after the Foldkit spike (02), because the spike decides the framework. This departs from strict vertical slicing on purpose.
- **The spike waits on 01**, so it renders real engine state instead of V11's logic.
- **The encounter screen (19) waits on 02, 03, 04 and 06**, not on the whole engine. The run screens (20) wait on 09, 15 and 19.
- **The Charms are split in two**: 11 builds the framework with a few Charms to prove it, 12 adds the rest (V11 has about 77).
- **No wrapping ticket.** Capacitor and Tauri need the mobile-layout prototype, which the specification leaves out of scope.

## Next

1. If the user asks, publish: copy the specification and tickets to `backlog/core-gameplay/`. Set `Status: ready`. The published specification of 2026-09-18 and the three old playtest issues (`01`–`03`) are in `backlog/core-gameplay/`, so resolve their numbers before assigning new ones. Then link the drafts to what they produced.
2. Otherwise, start on the frontier: **01 Engine tracer bullet** (no code exists yet; the repository holds only prototypes and docs), then **02 Foldkit spike**. 03, 04, 05 and 09 open once 01 is done.
3. The two answer-31 inferences are acceptance criteria in ticket 08, marked "to confirm". Ask the user before implementing 08.

## Suggested skills

- **test-driven-development** and **codebase-design** for 01 and every engine ticket.
- **foldkit**, **generate-program** and **frontend-design** for 02 and 19–21.
- **domain-modeling** when a name changes; **unslop** for anything written.
- `/to-tickets` and other personal skills live in `~/.claude/skills/` and may not appear in the skill list; follow them by name when the user types them.
