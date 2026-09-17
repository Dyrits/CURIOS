# Issue tracker: Local Markdown

Issues and specs for this repo live as markdown files in `backlog/`. This local tracker is the system of record and belongs in version control; refinement documents live alongside its tickets.

## Conventions

- One feature per directory: `backlog/<feature-slug>/`
- The spec is `backlog/<feature-slug>/specifications.md`
- Implementation issues are one file per ticket at `backlog/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, never a single combined tickets file
- Triage state is recorded as a `Status:` line near the top of each issue file (see `triage-labels.md` for the role strings)
- Comments and conversation history append to the bottom of the file under a `## Comments` heading

## When a skill says "publish to the issue tracker"

Create a new file under `backlog/<feature-slug>/` (creating the directory if needed).

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or issue number directly.

## Wayfinding operations

- **Map**: `backlog/<effort>/map.md`
- **Child ticket**: `backlog/<effort>/issues/NN-<slug>.md`
- **Blocking**: a `Blocked by: NN, NN` line near the top
- **Frontier**: the first open, unblocked, unclaimed ticket by number
- **Claim**: set `Status: claimed` before beginning work
- **Resolve**: append an answer, set `Status: resolved`, and update the map
