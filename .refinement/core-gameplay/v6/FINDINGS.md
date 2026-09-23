# Curios V6 animated performance

Prepared 2026-09-23 on `main`, uncommitted.
The runnable artifact is [curios.v6.prototype.html](../../../prototypes/curios/curios.v6.prototype.html).
The user asked for a very advanced, creative prototype with smooth animation, in one HTML file, starting fresh from earlier prototypes.
V6 was written from the glossary, the confirmed V4-with-per-turn-streaks scoring revision in [V5 FINDINGS](../v5/FINDINGS.md), and [ADR 0001](../../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md); no earlier prototype code was reused.

## What is playable

One offline file with no network, CDN, fonts, or images.
A run is three biomes, each with its own opponent, then a boss, with a shop after each regular encounter.
Each encounter shows a preview card with clearing line, prize line, bounty, prize, escalation mode and cadence, intent mix, and Hex text.
A turn reveals intents as printed dice faces coloured by type, then an initial roll, up to two rerolls of selected dice, and one commitment.
The player drags dice onto intents to Break them, with a magnetic pull toward the slot, or taps an intent (or presses A) to auto-fill it from matching free dice.
The engine lists the best arrangement per set of combination types, net of predicted Nullify, including an all-Singles option, and the player picks one.
Committing plays a cascade: Breaks shatter their tiles and the opponent flinches, each die's face × power flies into a group card, multipliers, streak flames and progression add in, the total pours into a liquid score bar, and Singles pay coins.
Unbroken Threats then ask the player to tap a permanent Curio to downgrade, Momentum offers upgrade, revival, or Trick reset, and breaking dice decay.
After the clearing line the player may move on or take one Overflow turn; leaving pays the bounty and, at the prize line, the prize.
Echo and Whistle work as defined in the glossary, with the free, 2, 4, 6 price sequence per encounter.
Field notes (F) render the full live state after every action: physical and hidden faces, Echo marks, idle streaks, intents and allocations, streaks, progression, Break counter, queued breaking dice, Trick prices, Charms, opponent dice and pattern position, the last commitment's arithmetic, a log, the tuning constants, a seed input, and restart.
`?seed=word` in the URL gives a repeatable run.

### Presentation

Dice are drawn in Canvas as real polyhedra: tetrahedron d4, cube d6, octahedron d8, pentagonal trapezohedron d10, dodecahedron d12.
Each face shows its true printed value, so hidden faces and Echo edits are visible, and d6 faces use pips up to 9.
Colour follows power: grey 0, green 1, blue 2, purple 3, orange 4; breaking dice are pale gold with animated dashed glowing edges and a shimmer.
A roll launches each die with a random spin that decays through a damped spring onto the rolled face, with hops, a shadow, and a settle click.
Every die is one element driven by position and scale springs, so moves between tray, intent slot, and pointer stay continuous.
Opponents are animated SVG creatures that breathe, blink, flap or snap, flinch on each Break, roar and grow on escalation, and cast intents from their body.
The four biomes have three parallax SVG layers following the pointer and a canvas of ambient particles: fireflies, glass glitter, bubbles, and twinkling stars.
Sound is synthesized with WebAudio, created on the first gesture, with a toggle; no audio files are used.
`prefers-reduced-motion` removes tumbling, parallax, ambient particles, and most waits.
Keyboard: R roll or reroll, 1 to 9 select dice or pick a Threat target, A auto-Break, arrow keys cycle plans, Enter commit or confirm, F field notes, M sound, Esc cancel.
Landscape desktop uses a vertical score bar at the right; portrait mobile stacks the stage, a horizontal score bar, plans, tray, and controls.

### Architecture

The first inline script, `curios-model`, is a pure DOM-free model: a seeded mulberry32 generator stored in state, `act(state, action)` returning a new state, and helpers such as `listPlans` and `scoreGroups`.
The second, `curios-view`, is the presentation: renderer, springs, scenery, cascade, input, and Field notes.

## Opponents

| Biome | Opponent | Dice | Escalation | Intent mix | Hex |
| --- | --- | --- | --- | --- | --- |
| Mosslit Hollow | Puddlewick, the Lantern Toad | d6 d6 | Gains a d6 every 3 turns | Threat, Nullify | none |
| Glasswing Dunes | Sillivane, the Glasswing Moth | d6 d6 | Upgrades its smallest die every 2 turns | Threat, Nullify, Hex | Glassfrost: largest permanent Curio frozen next turn |
| Tidebell Grotto | Old Clamour, the Bell-Shell Crab | d6 d6 d6 | Gains a d6 every 4 turns | Nullify-heavy, Threat, Hex | Undertow: one fewer reroll next turn |
| Starfall Orrery (boss) | Nocturne, the Orrery Owl | d6 d6 d6 | Gains a d6 every 3 turns | Threat including runs, Nullify, Hex | Eclipse: two largest permanent Curios frozen next turn |

## Tuning

All values live in `TUNING` and `OPPONENTS` at the top of the model script and are also printed in Field notes.

| Setting | Value |
| --- | --- |
| Starting pool | 4 permanent d6 (faces 1–6) |
| Starting coins | 10 |
| Rerolls per turn | 2 |
| Break counter threshold | 4 |
| Single income per die | 1, 2, 3… for consecutive unused turns, capped at 5 |
| Trick price | free, 2, 4, 6… per encounter |
| Charm stack limit / Trick slots | 12 / 4 |
| Breaking die | d12 with faces 1–12 |
| Shop | two upgrades at 5 and 7, a new d6 Curio at 11, two random Charms at 7 and 9, one missing Trick at 6 |

| Opponent | Clearing line | Prize line | Bounty | Prize |
| --- | ---: | ---: | ---: | --- |
| Puddlewick | 110 | 200 | 8 | A new permanent d6 Curio |
| Sillivane | 240 | 400 | 10 | A random Charm |
| Old Clamour | 380 | 620 | 12 | Upgrade the two smallest Curios |
| Nocturne | 700 | 1100 | 0 | The Starfall distinction |

Charms, each stacking linearly per copy: Whetstone (+3 per scoring d4), Twin Feather (+2 per die in a pair), Jeweller's Loupe (×2 on the highest-value scoring die), Kindling (matching groups score as if streak +1), Tide Clock (+2 extra Straight progression), Coin Moth (+1 per paying Single), Mirror Shard (2 coins per Break).

## Assistant assumptions

These are assistant choices where the rules were open. They are not decisions.

- Assistant assumption: the four opponents, biomes, signature patterns, Hexes, prizes, bounties, lines, and the seven Charms are invented for this prototype.
- Assistant assumption: each regular stage offers one opponent rather than a choice of two.
- Assistant assumption: intent shapes are single, pair, trio, run of three, and two independent faces, rolled from the opponent's dice (faces 1 to die size); a step whose shape does not fit the remaining opponent dice becomes a single of the same type and the pattern still advances.
- Assistant assumption: quantity escalation restarts the signature pattern; quality escalation upgrades the opponent's smallest die by one step, up to d12, and does not restart it.
- Assistant assumption: the escalation countdown starts at the cadence on turn 1 and escalation happens at the start of turns cadence + 1, 2 × cadence + 1, and so on.
- Assistant assumption: frozen dice sit outside the active pool for that turn: they are not rolled, cannot Break or score, are excluded from All-different eligibility and the Momentum requirement, and keep their idle counter.
- Assistant assumption: Freeze targets the largest permanent Curios, lowest id first on ties, chosen when the next turn starts.
- Assistant assumption: on a Nullify floor tie the prototype cancels the lower-scoring group automatically instead of asking the player.
- Assistant assumption: groups canceled by Nullify still count as used dice for Momentum.
- Assistant assumption: a Straight may take one die of a value while the other dice of that value form a matching group; maximal grouping applies among matching groups.
- Assistant assumption: All-different always uses every unallocated active die and is the only group that turn.
- Assistant assumption: a die showing 1 left as a Single earns nothing but still advances its consecutive unused count; Single income is capped at 5 per die.
- Assistant assumption: upgrade reactivates the most recently hidden pair of faces, otherwise prints the next two values above the highest printed value; downgrade ranks faces by printed value, not by an Echo value.
- Assistant assumption: Revival returns a bare d4 with faces 1–4.
- Assistant assumption: a breaking die has faces 1–12, rolls on the turn it arrives (the glossary wins over the older specification draft, which says it does not roll on arrival), decays at the end of every turn it is in the pool by hiding its lowest faces like a downgrade, and is dismissed after its d4 turn.
- Assistant assumption: breaking dice can earn Single income on turns after the one they were won.
- Assistant assumption: several Breaks in one non-clean turn add their full count to the Break counter; reaching 4 awards one breaking die and resets to zero without rollover.
- Assistant assumption: a Clean Break needs at least one revealed intent.
- Assistant assumption: defeat is checked right after Threats, before Momentum, and again after breaking dice decay, following V5.
- Assistant assumption: the single optional Overflow turn follows the V5 revision; reaching the prize line on the clearing turn leaves only collection.
- Assistant assumption: the bounty and prize are paid on leaving; the prize requires the prize line at that moment.
- Assistant assumption: Echo needs a rolled target that is permanent, free, and not frozen; Echo values clear when the encounter ends.
- Assistant assumption: Whistle's range is 1 to the smallest opponent die used by that intent, and it releases dice already allocated to that intent.
- Assistant assumption: Momentum may be skipped, and its Trick reset lists only Tricks whose price is above free.
- Assistant assumption: streaks and Single idle counters reset at every new encounter; progression, the Break counter, and breaking dice persist.

## Verification

- Both inline scripts were extracted and pass `node --check`.
- Model spot checks, run headless in node against the scripts extracted from the HTML file, all pass: two d6 showing 6 give P = 12, n = 2, floor 24, score 24; two d6 showing 3 score 12; three consecutive pair-of-3 turns score 12/20/28; All-different on d6 1, 2, 4, 6 scores 13/27/54/107; a mixed-power Straight 3, 4, 5, 6 on d6, d8, d10, d12 has P = 50 and scores 200; a pair of 5s on d4s scores 0; downgrade hides faces 1–2 (d4 showing 3–6), upgrade restores them, then prints 7–8; All-different is withheld and rejected when a Break-allocated die duplicates a value; two pairs of the same value are rejected; Nullify cancels the pair of 6s and keeps the pair of 2s at 8; a Clean Break leaves the counter unchanged and a d12 breaking die arrives next turn; a Threat on a d4 removes it; Single income pays 3 then 6 for three paying dice.
- 200 seeded node runs with a simple greedy bot finished without exceptions, NaN, or illegal die sizes. The bot won 103 of 200; defeats were 28 at Puddlewick, 58 at Old Clamour, and 11 at Nocturne; median turns to clear were 6, 6, 7, and 6. The bot never buys Tricks and plays poorly, so these numbers bound nothing about human balance.
- Headless Chrome 153 was driven through the DevTools protocol, and screenshots were inspected. A full journey was played through keyboard and button input only, from preview to victory, with no console errors and no NaN or undefined in the page text (reduced motion). Five turns at normal animation speed ran without errors. A drag with real mouse events snapped a die into a Threat slot and allocated it; tapping selected a die for reroll; Whistle moved an intent from 2 to 3 and advanced its price; Echo copied 2 onto a 3 with the face marked. Portrait at 390 × 844 and landscape at 1440 × 900 were inspected in all four biomes.
- Not verified: sound output (headless), measured frame rate, real touch devices, and screen readers.

## Known gaps and observations

- Breaking dice dominate once several arrive: a d12 showing 12 contributes 48, and a boss turn of 484 was observed in a UI run. The Break counter at 4 plus Clean Breaks feeds them quickly while opponents are small.
- Old Clamour is where the bot's runs usually end, because its Nullify-heavy pattern cancels the best group while its slow escalation lengthens the encounter.
- A d4-only pool scores zero base and can spiral; Whetstone is the only counter in this catalogue.
- Not implemented: die and face traits, Block and Aegis, Charm fusion, Double Take and the V5 catalogue, two-opponent stage choices, guided fixtures, and manual Nullify tie choice.
