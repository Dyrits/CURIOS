# Domain Docs

Before exploring the codebase, read:

- `CONTEXT.md` at the repo root
- Relevant ADRs under `documentation/adr/`

If either is absent, proceed silently. Domain-modeling skills create these files lazily when terminology or decisions are resolved.

This is a single-context repository:

```text
/
├── CONTEXT.md
├── documentation/adr/
└── src/
```

Use terminology defined in `CONTEXT.md`. If work contradicts an existing ADR, surface that conflict explicitly rather than silently overriding it.
