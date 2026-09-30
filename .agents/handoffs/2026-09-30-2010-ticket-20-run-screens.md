# Ticket 20 run screens done, 21 next

Prepared 2026-09-30 20:10 Europe/Paris.

Supersedes: [2026-09-30-1758-ticket-19-encounter-screen.md](2026-09-30-1758-ticket-19-encounter-screen.md).

## Resume here

`/implement` on `main`, tickets in order, boxes checked (01 to 20 are), a handoff per ticket. Next: **21** (settings, sound and save), the last one; then `/code-review-and-refactor` on the whole run. 962 tests pass, typecheck clean.

Ticket 20: `src/interface/screens.ts` (title, curtain, round choice, cleared bill, shop with drag reordering through `@foldkit/ui` DragAndDrop, ending, run log), `log.ts` (a line per `GameEvent`, exhaustive), `skipPayout` added to the engine's public queries, Model fields `started`, `log`, `logOpen`, `dragAndDrop`, `shopChoice`. Notes at the bottom of ticket 20. The static build plays from the title to the ending over HTTP; from `file://` it is blank (module scripts).

## Ticket 21 plan (nothing written yet)

- **Settings** (sorting off, solids or flat dice, mute, reduced motion) in a panel behind the gear in the run line (a placeholder `gear` span exists in `regions.ts`), kept in `localStorage`; reduced motion defaults from `prefers-reduced-motion`. Sorting lives in `arranged` (`playback.ts`); dice drawing in `stage-shapes.ts` (`dieShapes`); V11's flat shapes are a yellow triangle (D4), red square (D6), blue diamond (D8), green kite (D10), black pentagon (D12).
- **Sound**: a Command playing WebAudio tones for rolls, acts, scores, requests, wins and defeats, issued from the replay of events (`playEvent`), skipped when muted.
- **Save**: store `{version, seed, actions}` and resume by replaying the actions through the engine (deterministic). Model needs the action list (`perform` in `update.ts` is where actions are applied) and a dirty flag so a Command writes the save after the replay ticks; the title then offers to continue. Discard a save whose replay is refused.
- Foldkit: Commands are `Command.define` (see `command.ts`); Flags are read in `entry.ts` and `init`; skills and MCP are described at https://foldkit.dev/ai/skills and /ai/mcp (installing the plugin is interactive: `/plugin marketplace add foldkit/foldkit`, `/plugin install foldkit-skills@foldkit`, which the user must run).

## Facts a fresh agent would not guess

- Headless visual checks: `npx vite src/interface --port 5199` plus a small Chrome DevTools script (was `/tmp/cdp/shot.mjs`, not committed) that opens the page, evaluates JS and saves a screenshot; V11's screens are in `prototypes/curios/curios.v11.prototype.html`.
- Stage by path, never `git add -A`; `.claude/` is ignored. Interface test helpers are in `tests/interface/support.ts`; seeds 6 (Momentum first turn), 4 (defeat in round 1), 10 (clear) are used.
- Ticket 08's two "to confirm" inferences remain unconfirmed by the user.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. No `gh`; no draft PR.

## Suggested skills

test-driven-development, codebase-design; the Foldkit skills if installed; code-review-and-refactor at the end; unslop for prose.
