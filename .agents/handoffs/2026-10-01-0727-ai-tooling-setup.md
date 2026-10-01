# Hand-off: AI tooling setup

Supersedes: none. The nearest earlier handoff, `2026-10-01-0722-fullscreen-and-3d-dice.md`, covers unrelated interface work.

## Next session

Commit and push the tooling changes below, then check that Context7 works from a restarted Claude Code session.
Nothing is committed or pushed yet; the working tree holds three changes on `main`, remote `origin` (`git@github.com:Dyrits/CURIOS.git`).

## State

`/setup-ai-tooling` ran to completion. The full record, with versions, checks, measurements and gaps, is [`documentation/agents/ai-tooling.md`](../../documentation/agents/ai-tooling.md); read it instead of rederiving anything.

Uncommitted in the repository:
- `.gitignore`: adds `.codegraph/`.
- `CLAUDE.md`: adds an "AI tooling" pointer to the record.
- `documentation/agents/ai-tooling.md`: new.
- This handoff.

Outside the repository, already applied and not committable:
- `~/.config/opencode/opencode.jsonc`: CodeGraph entry moved to `mcp.codegraph` with `enabled: true`; the previous file is `opencode.jsonc.pre-ai-tooling.bak` beside it.
- `~/.config/context7/env.sh` and `env.fish` (mode 0600) hold the Context7 API key and are sourced from `~/.zshrc`, `~/.bashrc` and `~/.config/fish/config.fish`. The key is deliberately not in the repository or the record.
- Homebrew installs: `ast-grep` 0.45.3 and `rtk` 0.50.0.
- The CodeGraph index in `.codegraph/` (106 files) is local and ignored.

## Decisions to keep

- RTK is installed but its hook is not enabled: `rtk git diff` dropped all file headers and most changed lines, `rtk git show -M` dropped rename lines, and `rtk tsc` fell through to an unrelated `npx tsc@2.0.4`. Do not run `rtk init -g` without rereading the RTK section of the record.
- ast-grep is for search mode only; rewrites need a separate request.

## Open items

- Context7: the key works against the Context7 API, but the MCP server in the Claude Code session still returned "Invalid API key" and is defined somewhere I could not find. After a restart, try `resolve-library-id` for `effect`; if it still fails, the official Context7 plugin (reads `CONTEXT7_API_KEY`) is the documented route and would add a second server.
- The key was pasted into the original session transcript; rotating it in the Context7 dashboard is the user's call, and only the two files in `~/.config/context7/` would need updating.
- CodeGraph 1.6.1 is available; the user runs `codegraph upgrade`.
- Codex and opencode have no model-driven CodeGraph query check, and no client's session resume was run end to end.

## Suggested skills

- `setup-ai-tooling`: rerun to refresh the record after any tooling change.
- `monitor-ai-tooling`: on-demand usage report.
- `writing-for-agents`: before editing `CLAUDE.md` or `AGENTS.md` again.
