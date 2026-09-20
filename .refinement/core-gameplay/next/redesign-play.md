# Redesign — decision load, resolution, and run identity

Status: **partly approved, superseded by [redesign-settled.md](redesign-settled.md).** Drafted 2026-09-19 and reviewed in rounds 12 to 17. Read [redesign-settled.md](redesign-settled.md) for the rules; read this for the decision-load argument behind them, which is still the reasoning.

Section by section, as settled:

- **§1 composites** — approved, with the alternative it offers taken as well: the engine finds the partition and offers a shortlist rather than the player constructing one. Multiple scoring groups per turn stay.
- **§2 two Trick slots** — untouched by the review and still a proposal. The coin-ladder reversal it floats was never put to the user and is still open.
- **§3 keep the Momentum pause** — **reversed.** Momentum now resolves at turn end and revival-into-a-pending-attack is deleted. The objection this section raises was that moving Momentum would kill the mid-attack window; single commitment removes that window anyway, so the objection no longer applies.
- **§4 preview the floor** — approved and extended. The floor is also what Nullify targets.
- **§5 starting identities** — untouched and still open, and its arithmetic has moved: d4s now contribute Value but no Force, which changes the Brood.

## The principle

Balatro's feel comes from an asymmetry: the player makes one decision and the engine makes twenty visible ones. Curios currently inverts that. A single turn asks the player to decide which dice to keep, whether to reroll, which dice to reroll, attack or Break, which enemy action to Break, how to partition the selection into groups, whether to run a composite, which Trick to use on which die at which price, which dice to leave idle for income, and then a Momentum menu — after which a preview states the answer before commitment.

Ten decisions in, no surprise out. The cuts below remove the decisions that carry the least meaning per unit of attention, and the presentation changes give the engine back its share of the work.

## 1. Cut composite actions

Two-pair and full-house composites ask the player to solve a partition puzzle every turn for a flat bonus. The puzzle has one right answer, so it is work without a choice.

**Proposal:** remove composite actions and their bonus entirely. Each attack resolves one combination.

Consequences: Companion Knot (C02) loses its effect and is replaced in [redesign-catalogue.md](redesign-catalogue.md); Twinbud's Overflow prize changes with it; Second Wind (C28) loses its trigger and is cut; the "special patterns" section of the specification is removed.

**If composites are kept instead:** have the engine offer the best legal partition as a single button rather than asking the player to construct it. That retains the payoff and removes the solving.

## 2. Two Trick slots, four designed Tricks

Four owned Tricks means four targeting decisions per turn, each with its own escalating price counter to track. The variety is worth keeping; the simultaneous load is not.

**Proposal:** keep all four designs — Nudge, Echo, Exchange, Whistle — but the player owns **two slots**. The starting Trick occupies one; the second is bought, and replacing it is an explicit choice with no refund, exactly like a Charm stack. Which two you carry becomes a build decision instead of a per-turn menu.

**Also proposed, and this one reverses a settled decision:** replace the free → 2 → 4 → 6 → 8 coin ladder with a **flat allowance of two activations per encounter per Trick**, with Momentum granting one additional activation instead of a price reset. Rounds 7, 8 and 9 settled the ladder deliberately, so this needs an explicit reversal, not an inference. The argument for reversing: the ladder requires the player to hold two independent counters and a price curve in mind during a turn that already asks ten questions, and it produces the awkward reset-timing rules the specification still lists as open. The argument against: the ladder creates real tension about when to spend, and money currently has few other uses.

Effects touched either way: Steady Hand, Full Bloom and Encore all manipulate Trick pricing. Under a flat allowance they become "+1 activation" effects, which is weak, so [redesign-catalogue.md](redesign-catalogue.md) keeps only Steady Hand and restates it.

## 3. Keep the Momentum pause, fix its cost in attention

I suggested moving the Momentum choice to the end of the turn. That was wrong and I am withdrawing it: the mid-attack pause is exactly what makes revival-into-a-pending-attack work, and three traits plus a Charm depend on that window.

**Proposal instead:** keep the pause, and make it cheap to answer. The menu remembers the last choice and defaults to it, so a player running an upgrade build presses one key most turns and only stops to think when the situation has changed. The decision stays available; the friction goes.

## 4. Preview the floor, reveal the total

Today the preview shows final damage. Under [Value × Force](redesign-scoring.md) it does not have to.

**Proposal:** while the player is selecting dice, show **Value and Force as two live numbers** with their sources labelled — face values, dice count, powers, current streak. That is the floor, and it is computable, so the player can evaluate a selection without being told the answer.

On commitment, resolve as a cascade: each die's Value lands in turn, then each Force source, then each Charm and trait fires one at a time with its own beat, then the ×Multipliers, then the number. The player knows the floor they committed to and watches the engine build past it. This is where "play your hand and let the magic happen" actually lives, and it is presentation work rather than rules work — but it only becomes possible once the arithmetic is two numbers.

Guard, shields, Aegis and sacrifice resolve after the cascade, as their own beat.

## 5. Starting identities

Every run currently starts with four d6s, Nudge, Soft Landing and 8 coins. That is one archetype, decided before any Charm exists. Three starting pools cost nothing to design and create three archetypes immediately.

The design rule: **a starting pool should make one combination type trivial and another unreachable.**

| Identity | Pool | Start | Shape |
| --- | --- | --- | --- |
| **Meadow Four** | four d6s | Nudge, Soft Landing, 8 coins | The baseline. Every combination type is reachable, none is easy. |
| **The Brood** | six d4s | Nudge, Practice Book, 8 coins | Six bodies, zero power, so Force comes almost entirely from dice count. Large matching groups and the 1–2–3–4 straight are its whole game. All-different is **structurally impossible** — six dice cannot show six distinct values on four faces. |
| **The Keepers** | two d12s | Nudge, Slow Sap, 12 coins | Enormous Force per die, almost no bodies. Wants Break to manufacture dice and Momentum revival to keep them. Straights are unreachable until the pool grows past three. |

Flags on the two new ones, both needing a decision before they are built:

1. **The Brood sacrifices badly.** A d4 is removed outright rather than downgraded, so every sacrifice is permanent loss. Six dice absorb six hits and then the run ends. That may be the correct identity — high body count, no resilience — or it may simply be unfair. It needs a rule or a playtest, not an assumption.
2. **The Keepers trivialise All-different.** All-different requires every die in the pool to show a distinct value; with two dice that fails only on a pair, which is itself a scoring combination. The identity therefore always has a play available. Either accept it as the archetype's strength, or set a minimum pool size for All-different.

Unlocks are not proposed. Consistent with round 3, all three are available from the start of the prototype.

## What is unchanged

The three mechanics that are actually the game's own are untouched by everything above: **the pool is the health bar** (sacrifice, downgrade, permanent loss), **Break is a mirror** (match the announced action to erase it), and **idle dice are the economy** (1, then 2, then 3 on consecutive unused turns). Every cut here exists to make those three legible.
