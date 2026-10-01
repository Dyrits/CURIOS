# AI tooling

Record of the agent tooling set up for this repository by `/setup-ai-tooling`, with the checks that passed and the gaps that remain.
Rerun the skill to refresh it; run `/monitor-ai-tooling` for an on-demand usage report.

## Setup

- Project root: this repository (TypeScript, Vite, Vitest, Effect and Foldkit; 106 indexed files).
- Setup time: 2026-10-01 07:16 CEST.
- Scope: project index and ignore rule (project); the opencode MCP entry repair (global).
- Automation: no Makefile; the scripts in `package.json` are the project commands (`test`, `typecheck`, `build`, `dev`, `bot`).

## Selected tools

| Tool | Version | Scope | Status |
| --- | --- | --- | --- |
| CodeGraph | 1.6.0 (1.6.1 available; upgrade is the user's call with `codegraph upgrade`) | global binary and MCP entries, project index in `.codegraph/` | Configured and verified |
| Context7 | API key `CONTEXT7_API_KEY` exported in fish, zsh and bash from `~/.config/context7/` (mode 0600) | global, outside this repository | Key verified against the Context7 API; the MCP server in the Claude Code session still holds a different, rejected key |
| ast-grep | 0.45.3 (Homebrew) | global binary | Installed and verified for search mode |
| RTK | 0.50.0 (Homebrew), verified as Rust Token Killer through `rtk gain` | global binary | Installed, hook not enabled: patch and rename output is lossy |
| Playwright CLI | not installed | n/a | Offered, not installed |
| GitHub and GitLab CLIs | not installed | n/a | Not needed: the tracker is local Markdown under `backlog/` |
| Serena | not installed | n/a | Not selected: CodeGraph and native TypeScript support cover navigation |

## Client integration

| Client | Version | CodeGraph | Functional check |
| --- | --- | --- | --- |
| Claude Code | 2.1.285 | `codegraph` MCP in the user config, `mcp__codegraph__*` allowed, `UserPromptSubmit` hook `codegraph prompt-hook` | `claude mcp list` reports connected; the tool answered `explore` queries in this session |
| Codex CLI | 0.157.0 | `[mcp_servers.codegraph]` in the user config | `codex mcp get codegraph` reports enabled over stdio; no model-driven query was run |
| opencode | 1.14.30 | `mcp.codegraph` in the user config | `opencode mcp list` reports connected |

A direct MCP handshake against `codegraph serve --mcp` returned `initialize` and a `tools/list` of `codegraph_explore`.

The opencode config previously nested the entry under `mcp.servers` with `disabled` and `codemode` keys, which failed schema validation and broke `opencode mcp list`.
It now uses `mcp.codegraph` with `enabled: true`, the shape `codegraph install --print-config opencode` prints.
The previous file is kept beside it as `opencode.jsonc.pre-ai-tooling.bak`.

## Verification

- `codegraph init --yes`: 106 files, 1,730 nodes, 10,745 edges.
- `codegraph status`: index up to date; `codegraph sync` rerun reported already up to date.
- Known symbol `scoreLineUp`: `codegraph node` returned `src/engine/scoring.ts:132` with a body identical to the file at those lines.
- `codegraph callers scoreLineUp` returned `src/engine/line-up.ts:63`; grep shows the call on line 64 inside that function, so the graph names the enclosing function and the line of its declaration.
- Rerun safety: `init` runs only when `.codegraph/` is missing; `sync` refreshes an existing index.

## ast-grep

Use search mode only (`ast-grep run -l ts -p '<pattern>' src`); rewrites need a separate request.
It earns its place on shapes that line-based search misses:

- `Schema.Struct($$$)`: 13 matches, equal to the 13 grep lines.
- `export function $N(state: RunState, $$$): $R { $$$ }`: 45 matches. Four of them (`momentum`, `answerFavourChoice`, `encounterEndIncome`, `afterRoll`) span several lines, so a line-based grep for `state: RunState` does not find them.
- Negative check: the same shape with a nonexistent type name returned 0, and `export const Slot = Schema.Union($$$)` returned nothing where `Schema.Struct` matches `src/interface/model.ts:46`.
- Count matches with `--json=compact`; the plain output prints one line per source line of a multi-line match.

## RTK

The hook is not installed in any client, so no command output is rewritten.
`rtk init -g --dry-run` would patch `~/.claude/settings.json`, and with `--codex` would add `~/.codex/RTK.md`, an `AGENTS.md` reference and `~/.codex/hooks.json`.

Checks on the unhooked binary (compare `rtk <cmd>` with `<cmd>`):

| Case | Original | Through RTK | Result |
| --- | --- | --- | --- |
| `git diff -U10 HEAD~4 HEAD` | 227,365 B, 1,613 changed lines, 54 file headers, 103 hunks | 35,289 B, 95 changed lines, 0 file headers, 21 hunks, "more changes truncated" | Unsafe for review |
| Rename with `git show -M` | `rename from`, `rename to`, `similarity index 95%` | `old.txt => new.txt` only | Detail lost |
| Failing script, stderr marker, exit 7 | exit 7, marker printed | exit 7, marker printed | Passes |
| `rtk tsc` where `tsc` is not on PATH | not applicable | fell through to `npx` and tried to install the unrelated `tsc@2.0.4` package | Unsafe |

`rtk rewrite` would rewrite `git diff`, `git show`, `cat`, `grep`, `ast-grep`, `npm run typecheck`, `npx vitest run` and `npx tsc` into `rtk` forms.
`[hooks].exclude_commands` in `~/Library/Application Support/rtk/config.toml` suppresses that in `rtk hook check` for `git diff`, `git show`, `git -C ... diff`, `cat`, `grep`, `ast-grep`, `npm`, `npx`, `tsc`, `vitest`, `cd . && git diff` and `env FOO=1 git diff`. Only `git status` and `ls` stayed rewritten.
That dry-run engine is not an installed adapter, and nothing left to rewrite justifies a global hook, so broad rewriting stays off.

Protected commands if a hook is ever added: `git diff`, `git show`, `git log`, `git -C`, `cat`, `grep`, `rg`, `ast-grep`, `tsc`, `vitest`, `npm`, `npx`, `pnpm`, `codegraph`.
Before enabling, check the installed adapter's rewritten output and exit status on a large patch with context, a rename and a failing command, as above.
Raw bypasses: `RTK_DISABLED=1`, `rtk proxy <cmd>` and `rtk git diff --no-compact` were not verified for any adapter.
Use explicit `rtk` commands only for summaries you choose, such as `rtk git status`, never for evidence you will cite.

## Measurement baseline

- RTK tracking is enabled (`~/Library/Application Support/rtk/history.db`, 90-day history, telemetry disabled). At setup it held 6 commands from the checks above (59.7K input tokens, 10.5K output, 82.4% reduction); that figure comes from lossy output and says nothing about task quality.
- CodeGraph keeps no local savings counter. Personal token savings: unavailable, since no comparable task baseline exists.
- Claude Code transcripts for this project: 5 sessions on 2026-10-01, stored per project under `~/.claude/projects/`. The user's Token Monitor is the usage source; its schema and retention are not read by this setup, so they are unknown.
- Codex rollouts live under `~/.codex/sessions/` and `~/.codex/archived_sessions/`. opencode keeps its sessions in its own store, listed by `opencode session list` (empty at setup time).

Read-only lookups on `scoreLineUp`, measured once on 2026-10-01 (wall time, output bytes):

| Task | Correct when | CodeGraph | Plain search |
| --- | --- | --- | --- |
| Callers | names `line-up.ts` as the only caller | 0.15 s, 132 B | `grep -rn` 0.02 s, 249 B |
| Impact | lists dependants of the symbol | 0.14 s, 213 B | not measured |
| Explore | returns the symbol source and related callers | 0.17 s, 17,456 B | not measured |

These are single runs on a 106-file index; they show lookup behaviour, not task token cost.

## Session recovery

Recovery needs no new model-generated handoff: every client resumes from stored transcripts.

| Client | Resume | Transcript location | Verified |
| --- | --- | --- | --- |
| Claude Code | `claude --continue` or `claude --resume <session-id>` | `~/.claude/projects/<project-slug>/<session-id>.jsonl` | Flags present in `--help`; 5 transcripts exist for this project |
| Codex CLI | `codex resume --last` or `codex resume <session-id>` | `~/.codex/sessions/<year>/<month>/` | Command present; rollouts exist |
| opencode | `opencode --continue` or `opencode --session <id>` | managed by opencode | Flags present; no stored session to resume |

No resume was executed, so none is confirmed end to end.
Handoffs in `.agents/handoffs/` cover compaction; transcripts cover an exhausted plan allowance.
No existing checkpoint mechanism was found in any client.

## Known gaps

- The Context7 MCP server in the Claude Code session returns "Invalid API key". Its definition is not in this repository or the user configs inspected, so the exported `CONTEXT7_API_KEY` reaches it only if that server reads the variable. Until a new session confirms it, treat the MCP lookup as failing.
- The key itself works: `/api/v2/libs/search` found `/effect-ts/effect`, and a query pinned to `effect_4.0.0-rc.112` returned documentation with a source link. Context7 lists no `rc.116`, so the nearest version is the match for this project's `effect` 4.0.0-rc.116.
- The official Context7 plugin is not enabled in Claude Code; enabling it would add a second Context7 server.
- Codex and opencode have no model-driven CodeGraph query check.
- CodeGraph 1.6.1 is available; the running MCP server stays on 1.6.0 until the user upgrades.
- The index includes JavaScript under `.refinement/` as well as `src/` and `tests/`.
