# AI tooling

## Current setup

Verified on 2026-10-01 at approximately 22:20 CEST for the CURIOS repository root.
This supersedes the earlier setup record. Global installations and ignored indexes do not travel with Git.
Recheck the active machine before relying on these results.

- Project scope: installed locked dependencies with `npm ci`, initialized the ignored `.codegraph/` index, and refreshed this record. No application code or lockfile changed.
- Global scope: installed CodeGraph 1.6.1 and ast-grep 0.45.3 through npm; added CodeGraph and Context7 to Claude Code and OpenCode through their own MCP configuration commands.
- Existing clients: Claude Code 2.1.275 and OpenCode 1.18.31. Codex CLI was not on PATH and was not installed.
- CodeGraph telemetry is disabled. No automatic command-output filtering or permission-bypass hooks were added.

## Tool selection and client coverage

| Capability | Decision and verification |
| --- | --- |
| CodeGraph | Installed for cross-file symbols and callers. Both clients report the MCP server connected. CLI source retrieval and caller lookup passed the checks below. No model-driven tool call through either client was run. |
| Context7 | Both clients report the remote MCP server connected. Direct MCP queries resolved Effect and returned version-specific documentation without a key. No model-driven query through either client was run. |
| ast-grep | Installed for syntax-aware searches. Positive and negative call-pattern checks passed. Both clients can invoke the shared CLI through their shell tools. |
| TypeScript | Reused project TypeScript 7.0.2. `npm run typecheck` passed. OpenCode LSP diagnostics returned `{}` and document symbols returned `[]`; those results do not verify a working language server. Claude Code has no installed LSP plugin. |
| Web reading | Delta provides search and page fetching. OpenCode's resolved build agent exposes `webfetch` and `websearch`. Claude Code has native web tools, but their operation was not tested here. |
| Browser automation | Playwright CLI was not installed. Page reading already exists; add automation only when a task needs rendered DOM inspection, clicks, screenshots, or browser assertions that the active client cannot already perform. No browser-interaction workflow was verified. |
| RTK | Not on PATH; not installed. Previous setup found lossy patch output. Keep complete source, patch, search, and diagnostic output. |
| Serena | Not selected. Use CodeGraph and compiler checks for now; revisit if a task needs the unverified LSP capability. |
| Tracker CLIs | Not selected. Published tickets use local Markdown under `backlog/`. |

No global skills were rewritten. The setup skill already calls for reusing existing integrations.

## Configuration and reruns

Claude Code user configuration was merged through:

```sh
claude mcp add --scope user codegraph -- codegraph serve --mcp
claude mcp add --scope user --transport http context7 https://mcp.context7.com/mcp
```

On reruns, inspect `claude mcp list` and reuse matching entries instead of adding them again.
Existing unrelated Claude connections remained connected.

OpenCode user configuration was merged through:

```sh
opencode mcp add codegraph -- codegraph serve --mcp
opencode mcp add context7 --url https://mcp.context7.com/mcp
```

Repeating both commands preserved one entry per server and both connections still passed.
Use the client's adapter. CodeGraph 1.6.1's `install --print-config opencode` emits an incompatible nested `mcp.servers` structure. OpenCode expects `mcp.<name>` with `enabled`, not `disabled`.

For the project index:

```sh
if test -d .codegraph; then codegraph sync; else codegraph init --yes; fi
codegraph status
```

Initialization indexed 113 files, 2,472 nodes and 12,739 edges.
Repeated sync reported already up to date. The index includes refinement JavaScript as well as current source.
Use `node` or direct file reads when `explore` elides sections.

## Functional checks

- `codegraph node scoreLineUp` returned `src/engine/scoring.ts:132-234`. Removing its line-number prefix produced an exact match with the current source, including indentation and blank lines.
- `codegraph callers scoreLineUp` identified `candidate` at `src/engine/line-up.ts:63` and the file's import. The actual call is on line 64.
- `codegraph explore scoreLineUp` returned source and related symbols. It also included refinement code and explicitly elided sections, so it is not a substitute for complete review evidence.
- `ast-grep run -l ts -p 'scoreLineUp($$$)' src/engine/line-up.ts` matched the call on line 64 and exited 0. Replacing the name with `nonexistentSetupSymbol` produced no output and exited 1.
- Initial ast-grep declaration patterns produced no matches. Only the verified call-pattern form above is recommended; an empty result alone is not evidence that a symbol is absent.
- `npm run typecheck` passed. Tests and browser workflows were not run for this tooling-only change.

Context7's `resolve-library-id` returned `/effect-ts/effect`.
Its indexed releases included `effect_4.0.0-rc.112`, not the project's rc.116.
`query-docs` with `/effect-ts/effect/effect_4.0.0-rc.112` returned `Schema.Struct` examples with [versioned source links](https://github.com/effect-ts/effect/blob/effect%404.0.0-rc.112/migration/schema.md).
Check installed types for rc.116 differences.

No Context7 key was present in the environment or the previously recorded configuration directory.
Anonymous queries worked, but are subject to service limits; remaining quota was not measured.
If authentication becomes necessary, supply credentials through the client's secret mechanism, outside this repository.
An initial Python HTTPS probe failed certificate verification; curl succeeded with normal TLS verification. No certificate checks were disabled.

## Output protection

Run Git patches and history, file reads, text and structural searches, CodeGraph, and all npm/typecheck/test/build commands directly.
No RTK adapter is installed by this setup, so no bypass variable is needed.
Keep stdout, stderr, and exit codes intact. Broad filtering remains off until its actual client adapter passes complete-patch, rename, and failing-command checks.

## Measurement baseline

Local evidence lives in ignored `.codegraph/tooling-baseline.json`, schema version 1.
It records project `CURIOS`, an ISO setup timestamp, and each command's argument array, duration in seconds, stdout/stderr byte counts, and exit code.
The file also records the successful source-body comparison.
It covers this setup only, not historical agent usage. There is no scheduled collection or automatic retention policy; it lasts until locally removed or replaced.

| Read-only task | Correctness criterion | Seconds | Stdout bytes |
| --- | --- | ---: | ---: |
| `codegraph node scoreLineUp` | Exact source-body match | 0.2996 | 6,013 |
| `codegraph callers scoreLineUp` | Correct caller and import | 0.1441 | 206 |
| `codegraph explore scoreLineUp` | Includes symbol source and relationships | 0.2914 | 16,890 |
| `grep -n scoreLineUp src/engine/line-up.ts` | Finds import and invocation | 0.0036 | 96 |

These are single runs with different output scopes, not equivalent-task token savings.
Personal token savings, provider allowance, and output-reduction benefit are unknown.

OpenCode exposes `opencode stats --project ''`, but its result reported 10 sessions while an exact current-root session-list check found zero.
Treat those displayed counters as unattributed, not as CURIOS usage.
Claude has 13 transcript files whose records name the current root; token counters, transcript schema version, and retention were not established.
RTK counters are unavailable on this machine. Existing monitoring was not changed.

## Session recovery

| Client | Recovery method | Evidence and gap |
| --- | --- | --- |
| Claude Code | `claude --continue` or `claude --resume <session-id>` | Flags verified in help; 13 matching transcript files under `~/.claude/projects/`. No end-to-end resume was executed. |
| OpenCode | `opencode --continue` or `opencode --session <id>` | Flags verified; session listing works, but no session matched this root. Project recovery remains unverified. |
| Codex CLI | Not configured | Executable absent from PATH. |
| Delta | Continue this thread | This session has the transcript; persisted recovery after restart was not tested. CLI MCP registrations do not add tools to the current Delta session. |

Resume from persisted history when allowance is exhausted; that must not depend on generating a fresh handoff.
Repository handoffs in `.agents/handoffs/` remain available for planned context transitions.
No new checkpoint mechanism or model-driven monitoring job was installed.

## Sources and follow-up

- [CodeGraph installation and commands](https://github.com/colbymchenry/codegraph)
- [OpenCode MCP configuration](https://opencode.ai/docs/mcp-servers/)
- [Context7 setup](https://github.com/upstash/context7) and [service limits](https://context7.com/docs/search-api)
- [ast-grep pattern syntax](https://ast-grep.github.io/guide/pattern-syntax)
- Installed CLI help was checked before configuration.

Run `/monitor-ai-tooling` later for an on-demand report.
Keep measurement history and raw diagnostics local and ignored; commit only this credential-free configuration record.
