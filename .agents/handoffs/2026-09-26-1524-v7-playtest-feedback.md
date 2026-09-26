# V7 built, first playtest feedback recorded

Prepared 2026-09-26 15:24 Europe/Paris.

Supersedes: [2026-09-26-1426-loaded-redesign-ready-for-v7.md](2026-09-26-1426-loaded-redesign-ready-for-v7.md).

## Resume here

V7 exists and the user has looked at it once.
Their seven feedback points are recorded, word for word in spirit, in the "Playtest feedback, 2026-09-26" section of [v7/FINDINGS.md](../../.refinement/core-gameplay/v7/FINDINGS.md).
The user said to note the feedback before any change, so none of it is implemented yet.

The next session should ask which comes first:

- **A design decision (point 2).** Reaching the goal early loses the run-long bonuses of unplayed requests; the user suggests cashing in the bonuses of unplayed turns. This ties to the open question on pay for unused turns (DECISIONS round 2, answer 4). Grill before changing rules.
- **The Favour list.** Only examples exist; the prototype's third Favour (a random figure level) was invented by the assistant. The user asked why the Favour shows "placeholder".
- **Interface work (points 1, 3 to 7).** Less crowded encounter posters and request strip (current request in full, others by type with hover), the combination preview in the left programme before scoring as in Loaded, no outlined empty slots or section borders in the top row, a distinct 3D shape per die size (d4, d8, d10, d12) as good as the d6, and visually distinct shop wares per kind.

## Artifacts

- Prototype: [curios.v7.prototype.html](../../prototypes/curios/curios.v7.prototype.html), commit `3cd1786` on `main`.
- Brief and findings: [.refinement/core-gameplay/v7/](../../.refinement/core-gameplay/v7/). The findings hold the verification, the balance simulation, every assistant assumption and the placeholders.
- Rules still come from [DECISIONS.md](../../.refinement/core-gameplay/loaded-redesign/DECISIONS.md) and [catalogue.md](../../.refinement/core-gameplay/loaded-redesign/catalogue.md).
- V6 was merged into `main` at the user's request (`34d9221`); it stays historical.

## How the V7 file is built

One HTML file with three scripts: the DOM-free `Curios` rules model, the page (`CuriosPage`, canvas dice adapted from Loaded), and the notebook (`CuriosNotebook`: question, state, free play, ten walkthroughs, tuning).
It was assembled from parts in `/tmp/v7/`, which will not survive; edit the committed file directly.
Walkthrough fixtures need a die that does not score, otherwise Momentum opens a dialog mid-walkthrough.

## Verification method

No Chrome is installed. Comet (`/Applications/Comet.app`) runs headless with `--remote-debugging-port`, and a small Node script over the DevTools protocol can click, evaluate and screenshot. Its `--screenshot` flag does not work. Sound cannot be checked headless.

## Suggested skills

- **grilling** for point 2 and the Favour list; **domain-modeling** if a new term or ledger entry results.
- **frontend-design** for the interface points and the per-size 3D dice.
- **run** to open and check the prototype.
- **debug** for defects the user reports.
- **unslop** for any writing.
