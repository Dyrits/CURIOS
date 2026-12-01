## Agent skills

### Issue tracker

Published issues and specifications live as local Markdown under `backlog/<feature-slug>/`; drafting happens in `.refinement/<feature-slug>/` until an explicit publish. See [`documentation/agents/issue-tracker.md`](documentation/agents/issue-tracker.md).

### Triage roles

Two category roles (`bug`, `enhancement`) and four state roles (`to-evaluate`, `on-hold`, `ready`, `not-planned`), each string equal to its canonical role name. See [`documentation/agents/triage-roles.md`](documentation/agents/triage-roles.md).

### Domain documentation

This repository uses a single-context domain-doc layout: [`CONTEXT.md`](CONTEXT.md) at the root plus `documentation/architecture-decision-record/`. See [`documentation/agents/domain.md`](documentation/agents/domain.md).

### Handoffs

Keep shared handoff history in `.agents/handoffs/YYYY-MM-DD-HHMM-<short-slug>.md`, using the creation time in Europe/Paris. Include handoffs in version control.

### AI tooling

Before changing agent tooling (CodeGraph, MCP servers, hooks) or recovering a session, read [`documentation/agents/ai-tooling.md`](documentation/agents/ai-tooling.md).

### Effect UI

The interface uses `@effect/ui` and `@effect/ui-kit`. Read `node_modules/@effect/ui/AGENTS.md` before changing interface code.

### Verification proofs

Reproducible verification proofs live in `documentation/verification/YYYY-MM-DD-<slug>.md`. Read the latest proof when checking what was verified and how to rerun it.

### Prototypes

Runnable throwaway prototypes live in `prototypes/<slug>/` as self-contained HTML files with a `README.md`. Their rules, findings, and playtest notes are refinement material and live in `.refinement/<feature-slug>/`.
