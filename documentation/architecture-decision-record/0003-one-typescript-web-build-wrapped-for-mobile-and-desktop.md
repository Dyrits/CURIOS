---
status: accepted
---

# One TypeScript web build, wrapped for mobile and desktop

Curios was designed through eleven whole-game prototypes, each a single self-contained HTML file. By V11 the file held 4,000 lines, and its first script had become a DOM-free rules model that a Node balance bot ran directly. The prototypes were turning into the implementation, while the published specification stopped at 2026-09-18 and the later decisions lived only in `DECISIONS.md` and the prototype.

On 2026-09-27 (DECISIONS round 33, answers 12 to 16) we decided to end whole-game prototyping after one more V11 playtest, write the specification from the decisions, and build the real game as follows:

- **One TypeScript web build is the game.** Web and mobile come first: Capacitor wraps the static build for iOS and Android. Steam comes later: Tauri wraps the same build for desktop. React Native and Flutter were set aside. Flutter would mean rewriting the rules in Dart and losing the balance bot, and React Native suits app screens better than a canvas dice stage.
- **The rules engine is plain TypeScript with no framework**: state and an action in, the next state out, with no DOM. The balance bot runs it, the tests exercise it, and any interface can sit on top.
- **The interface framework is chosen by a spike.** Foldkit (The Elm Architecture on Effect, built with Vite) matches the rules engine's shape and can build a static single-page app that both wrappers accept. It is young and commits the interface to Effect, so one encounter screen, the canvas stage included, is built in it before committing.
- **Code is written for humans and structured for agents.** Names come from `CONTEXT.md`; types are strict and every message is handled exhaustively; modules are deep, with small interfaces; tests are named in the domain's words; tuning numbers are data, not code. The test is whether the user can read any module cold.

Consequences: V11 becomes the frozen reference for behaviour once its last playtest is in. Prototypes after that answer narrow questions, such as the Foldkit spike or the mobile layout (touch targets, portrait, tooltips without hover), and never the whole game. Mobile is a design question more than a technical one: the wrapper costs little, but hover tooltips and the 1280 × 720 layout do not carry over to a phone.

## Update: Foldkit kept

The spike (2026-09-30) built one encounter screen with its canvas stage in Foldkit on the engine, and it held up: the engine's state-and-action shape fits Foldkit's update, exhaustive matching caught every engine change, and the interface tests run without a DOM. Foldkit stays the interface framework. Its costs are pinned pre-release versions of Foldkit and Effect, and a canvas that needs hand-made hit testing and an HTML layer for accessibility and tooltips. See `.refinement/core-gameplay/foldkit-spike/FINDINGS.md`.
