---
status: accepted
---

# Crowd requests and a six-turn goal replace opponents

Up to V6, an encounter pitted the player against an opponent announcing intents (Threat, Nullify, Hex) that the player cancelled by allocating matching dice to Breaks. There was no defeat by score: the run ended only when the dice pool was empty, and the player could keep playing under escalation. Playtests raised a snowballing concern (a weakened pool scores less, stays longer, and weakens further), the manual choice of scoring groups and Breaks made turns slow, and the user preferred the tighter structure of Loaded, a Balatro-like dice game.

On 2026-09-26 we replaced the opponent with a Belle Époque crowd. Each encounter has six turns and a goal; failing the goal ends the run, alongside the existing empty-pool defeat. Each turn scores one combination chosen automatically as the highest-scoring arrangement of the roll into figures, and the crowd makes one request per turn (Wish, Heckle, Snub, or Scandal) that the scored combination fulfils or not automatically. Rounds are chosen among Matinée, Soirée, and Gala encounters, with a Jury closing each cycle of five.

We kept intents in spirit rather than dropping them, because the player's reaction to announced demands was the part worth keeping; what went away was the manual Break allocation, since automatic fulfilment keeps turns fast. The fixed turn budget gives every encounter a clock, which the opponent's escalation used to provide. Consequences: Breaks, the Break counter, Clean Break, breaking dice, escalation, and opponent conditions no longer exist; Ovation (a permanent d6 every six fulfilled requests) and Momentum carry dice recovery; V5 and V6 remain historical experiments. The full decision trail is in `.refinement/core-gameplay/loaded-redesign/DECISIONS.md`.

Amended 2026-09-26 (DECISIONS rounds 16 to 20): Ovation is now earned by a clean performance and offers a choice of 6 bouquets, a d6, or two die upgrades, rather than a d6 every six fulfilled requests.
