# Guidelines

Judgement calls for review and refactoring. Formatting, import order, quotes and anything else a tool can check belong in the tool: [`tsconfig.json`](tsconfig.json) for types, Biome once adopted for style.
Vocabulary comes from [`CONTEXT.md`](CONTEXT.md); decisions from [`documentation/architecture-decision-record/`](documentation/architecture-decision-record/).

## Naming

- **Name with the glossary's words, written in full.** A reader finds the concept again by its `CONTEXT.md` term. A concept without a term gets one in `CONTEXT.md` first. Theme words may change later; the glossary is the single place to rename them.
- **Write names out in full; spell no contraction or abbreviation.** `CharmIdentifier`, `DieIdentifier`, `Encounter`, not `CharmId`, `DieId`, `Enc`. `id` is the one short form allowed, in a variable or property name (`charm.id`). A full name is searched, read and spoken without a decoder.
- **One word per level; nest to add precision.** `user.id`, not `userId`; `run.act.name`, not `runActName`. Short local names (`i`) are fine inside a few lines.
- **Group functions by the type they act on, with one action word.** `charm.price`, `shop.refresh`, not `getCharmPrice`, `doShopRefresh`. The action word is dropped when the noun alone says it.
- **Write names that are not shown to the player in PascalCase; shown strings in Sentence case.** This covers ids, enum members, Message names and literal unions. A string reaching the screen reads as a sentence; an identifier reads as a name.

## Types

- **Give every closed set of cases a union or a brand.** `CharmIdentifier`, `DieIdentifier`, `Ware`: the compiler then rejects a wrong identifier where a `string` would pass it.
- **Hold a value that depends on a case in an object keyed by that case, and index it in place.** The compiler demands one entry for every case in the union.

  ```ts
  type Rarity = 'Common' | 'Uncommon' | 'Rare'

  // Adding 'Legendary' to Rarity fails to compile until this object has an entry for it.
  const price = { Common: 3, Uncommon: 5, Rare: 8 }[charm.rarity]
  ```

  A table used in several places is named in the plural and typed `Record<Union, Value>`: `const prices: Record<Rarity, number> = { … }`, then `prices[charm.rarity]`.

  A `switch` or an `if` chain over the same union compiles without the new case and quietly returns `undefined` or a default. Keep the lookup for values; a case that runs different code takes a function per entry, `Record<Rarity, (charm: Charm) => Charm>`. Open-ended data, such as keys read at runtime, is the exception: there is no union to be exhaustive over.
- **Model the type; leave `any`, `as` and `@ts-ignore` out.** A cast that cannot be avoided carries a comment giving its reason.
- **Declare data `readonly`.** State, events and catalogues are replaced, never mutated in place.
- **Declare a type in the module that owns the concept.** There is no shared types file.

## Structure

- **Point dependencies inward, at the engine.** `src/engine` is the core, plain data and pure functions that return a new state and its events. It knows nothing of Foldkit, the Effect runtime, the DOM or the bot. `src/interface` and `tools` depend on it; it never depends on them. This is the functional-core, imperative-shell shape that Effect and Foldkit both ask for: the shell turns a Message into a call to the core and its result into a Command, and the core stays testable with no setup.
- **Hand the engine what it needs from outside as an argument.** The seeded `Generator`, the `Tuning` table and the current state arrive as parameters, never reached for through a global, so a test passes its own. A capability that needs a runtime (storage, sound, time) belongs to the interface as a Command; if the engine ever needs one, declare it as a service (`Context.Service`) the shell provides through a `Layer`, never an import.
- **Expose the engine through one module, `src/engine/index.ts`.** Callers import from it and nothing deeper; a new export joins the engine contract test. This keeps the engine's interface small and its internals free to change.
- **The interface asks the engine for rules.** Prices, slots and round layout are read from the engine, never recomputed on screen.
- **One concept per file, named for it, with its kind as a suffix:** `taking-favours.service.ts`, `charm.type.ts`, `charm.utility.ts`, `charm.utility.test.ts`. The suffix says what the file holds (`.type.ts`, `.service.ts`, `.utility.ts`, `.test.ts`), so a reader and a search find the right file. Split a file that changes for two reasons.
- **Keep gameplay numbers in data.** Prices, costs and thresholds live in the tuning table or the catalogues, not as literals in logic.
- **Keep functions short and flat.** Early returns over nesting; a function that needs a section comment is two functions.
- **Extract a helper at the second real use**, not for a need that has not shown up.

## Purity and effects

- **Keep `update`, the engine and `view` deterministic.** Randomness comes through the seeded `Generator`; storage, sound, timers and measuring the DOM happen in Commands and subscriptions.
- **Route every interaction through a named Message** handled in `update`; a view handler never touches the Model.
- **Build a view from small named functions of the Model** (`trickView`, `sleeveView`), never a long inline template.
- **Use `Option` for absence and Schema for Model and Message shapes.** Follow the official Effect and Foldkit recommendations; the vendored [`foldkit` skill](.agents/skills/foldkit/SKILL.md) is the reference. Move to the newest Effect 4 release only when the installed Foldkit accepts it.

## Errors

- **Reject with a typed reason.** A failure the player can reach is a typed rejection with its text in `REJECTION_TEXT`; an impossible state is made unrepresentable in the type. Throwing is the last resort, and where it is needed it goes through Effect's failure channel.

## Comments and text

- **Open each file with one comment line naming what it holds**, and put one sentence above each non-trivial function saying what it is, in domain words. The code shows how; the comment says what and why.
- **Break a comment line only at the end of a sentence.**
- **Delete code that has been commented out.**
- **Keep shown text in tables** (`REJECTION_TEXT`, `ALTERATION_TEXT`), so wording is edited in one place.
- **Write prose in British spelling and plain words**, and run it through the `unslop` skill before it lands: handoffs, specifications, documentation.

## Tests

- **Test through the public interface.** Engine tests call `apply` and the exports of `src/engine/index.ts`; interface tests dispatch Messages. Helpers are covered by that, never imported directly.
- **Name a test by what happens**: `sends the chosen die to Nudge and lets the engine charge it`.
- **Prefix a mock with `$`.** `$generator`, `$storage`: the sign says the value stands in for a real one. A dataset, which is real data a test feeds in, takes no `$`.
- **Build state with the shared fixtures** (`tests/engine/fixture.ts`, `tests/interface/support.ts`), not by hand.
- **Start a fix or a behaviour change with a failing test.**

## Dead code and scope

- **Delete code nothing calls in the change that orphans it, with the tests that only exercised it.** A test of a dead path keeps the old behaviour alive. Code awaiting a caller in the same series of commits is the exception.
- **Change only what the task needs.** A rename or a reformat is its own commit.

## Process

- **Commit directly on `main`, small, with a message saying what changed.** `.agents/skills` is committed: it carries the Foldkit skills.
- **Pin dependencies exactly, and add one only with the user's word.**
- **Deploy the latest build when committing.** The workflow for it is still to be set.
