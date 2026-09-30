# Tickets 17 and 18 done, 19 next

Prepared 2026-09-30 17:44 Europe/Paris.

Supersedes: [2026-09-30-1732-ticket-16-jury.md](2026-09-30-1732-ticket-16-jury.md). Ticket 17 finished in between; its handoff is folded in here.

## Resume here

`/implement` on `main`, tickets in order, boxes checked, a handoff per ticket. Done and checked: 01 to 18. Next: **19** (Encounter screen), then 20, 21, then `/code-review-and-refactor` on the whole run. 916 tests pass, typecheck clean for engine, tools and interface.

- **17** (`tests/engine/v11-walkthroughs.test.ts`): 22 walkthroughs plus a whole-run test. Two engine fixes came out of it: Double Take now answers requests as V11 does (`fulfils` in `request.ts` takes a `doubleTake` flag), and a fulfilment is credited to Mastery held, then the roll, then the star earned. The walkthroughs' own texts are stale in their numbers (326 vs 298, 560 vs 272, 2,394 vs 1,152); the engine matches V11's model. Details in the ticket's Notes.
- **18** (`tools/balance-bot.ts`, `npm run bot -- [runs] [policy] [goal scale] [price scale]`, findings in `.refinement/core-gameplay/engine-bot/FINDINGS.md`): the bot wins 13 of 200 at default tuning against 9 for V11's bot, same median round and defeat shape. New public queries came with it: `answersRequest` and `charmCatalogue`.

## Ticket 19 notes (interface, in Foldkit)

- The user pointed at https://foldkit.dev/ai/overview: Foldkit ships agent skills, a DevTools MCP server (inspect Model, replay Messages), pages as Markdown (append `.md`) and an `llms.txt` index; keep `FOLDKIT.md` current on upgrades and put project rules in `AGENTS.md`. Use them for 19 to 21.
- Read `.refinement/core-gameplay/foldkit-spike/FINDINGS.md` first: extend `playEvent` in `src/interface/playback.ts` and the view, no rule code in the interface, input gated by `isIdle`, a die's size is its active faces, tooltips are HTML over the canvas.
- The interface compiles against every engine action, event, choice and phase through exhaustive matches, with placeholder bands only (Bow, Ovation, shop, Trick, Jury Trick, Charm slot, Sleeves). Ticket 19 turns the encounter parts into the real screen: dice stage, performance line of six request dots, Charms column, Tricks and Sleeves, wards, score and goal bar, programme, Commit disc, Fit. Ticket 20 does the run screens (round choice, shop, cleared bill, Jury and Academy); 21 settings, sound and save.

## Facts a fresh agent would not guess

- Stage by path, never `git add -A`; `.claude/` is ignored. Interface tests use seeds 6 (Momentum first turn), 4 (defeat) and 10 (clear); the Jury's rule is drawn at round 1, so any engine change that draws randomness earlier shifts them.
- Ticket 08's two "to confirm" inferences remain unconfirmed by the user.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. No `gh`; no draft PR.

## Suggested skills

test-driven-development, codebase-design; the Foldkit skills if installed; code-review-and-refactor at the end; unslop for prose.
