Source: core-gameplay ([backlog/core-gameplay/specification.md](../../backlog/core-gameplay/specification.md))
Status: draft

# Curios: core gameplay specification for the real build

Written 2026-09-28 from [DECISIONS](loaded-redesign/DECISIONS.md) rounds 1 to 33, [CONTEXT.md](../../CONTEXT.md), [ADR 0001](../../documentation/architecture-decision-record/0001-downgrade-hides-faces-instead-of-discarding-them.md), [ADR 0002](../../documentation/architecture-decision-record/0002-crowd-requests-and-a-six-turn-goal-replace-opponents.md), [ADR 0003](../../documentation/architecture-decision-record/0003-one-typescript-web-build-wrapped-for-mobile-and-desktop.md) and the [V11 findings](v11/FINDINGS.md). It replaces the published specification of 2026-09-18, which describes the pre-redesign game.

[V11](../../prototypes/curios/curios.v11.prototype.html) is the frozen reference for behaviour. Where this document and V11 disagree, this document wins and the difference is a bug in one of them, to be settled by the user. Numbers marked *tuning* are data, not rules: they live in the tuning table and change without a new decision.

## Problem Statement

Curios exists as eleven throwaway prototypes. The latest, V11, plays well: the user's last session ended with "Game works well." But it is a single 4,000-line HTML file. Its rules model mutates one shared state object, its interface redraws with template strings, and nothing is tested except by walking through scripted scenarios in a headless browser. It cannot be wrapped for phones or Steam, it cannot be changed safely, and a new contributor cannot read it cold.

The design itself is scattered. The published specification stops before the redesign; the settled rules live in a 393-line decision ledger where later answers overturn earlier ones, in the glossary, and in the prototype's code. Nobody can build the game from one document.

The player's problem is simpler: the game they have been playtesting only runs as a desktop web page at 1280 × 720, with hover tooltips, and it is not a product they can install.

## Solution

Build Curios as one TypeScript web build, following ADR 0003:

- A **rules engine** in plain TypeScript with no framework and no DOM. It takes a state and an action and returns the next state and the events that happened. It owns every rule in this document, and nothing else does.
- A **balance bot** that plays whole runs through the same engine, headless, to read the effect of tuning changes.
- An **interface** on top of the engine. Foldkit is the candidate, decided by a spike of one encounter screen with its canvas stage. The interface renders state, replays events as animation, and turns player input into actions.
- The static build is wrapped with Capacitor for iOS and Android, and later with Tauri for desktop (Steam).

For the player, the game is V11's game: an 18-round run of dice performances before a Belle Époque crowd, with the same rules, the same Kandinsky look and the same feel, on web and phone.

## User Stories

### Starting and ending a run

1. As a player, I want to start a new run with four D6s, 6 bouquets, Nudge in one Trick slot, no Charms and empty Sleeves, so that every run begins from the same footing.
2. As a player, I want a run seeded, so that a run can be replayed exactly for a bug report or a test.
3. As a player, I want the run to last 18 rounds in three cycles of five regular rounds and a Jury, so that I know how far I am from the end.
4. As a player, I want to see the run as a line of 18 dots with larger Jury dots and the current round marked, so that I can read my progress at a glance.
5. As a player, I want the run to end in defeat when an encounter's goal is not reached in its turns, so that the goal matters.
6. As a player, I want the run to end in defeat when my dice pool is empty, so that losing dice has a final consequence.
7. As a player, I want to keep playing while at least one die remains, so that losing dice short of the last one is a setback and not the end.
8. As a player, I want to win the run by clearing the Academy in round 18, so that the run has a clear finish.
9. As a player, I want a defeat screen that names why the run ended, so that I understand what went wrong.

### Choosing a round

10. As a player, I want each regular round to offer two or three of a Matinée, a Soirée and a Gala, so that I choose my risk.
11. As a player, I want each offered encounter to show its goal, bounty and its six requests by type in turn order, so that I choose knowing what the crowd will ask.
12. As a player, I want a request's full text, bonus, penalty and printed Mastery on hover or long press, so that the choice screen stays readable.
13. As a player, I want to skip a regular round for the Favour it shows, so that I can trade a bounty and a shop for a specific help.
14. As a player, I want Favours drawn at random without repetition within a cycle, so that skipping stays varied.
15. As a player, I want Favours from consecutive skips to stack, and "An encore of favour" to double the next one, so that a skip streak can build.
16. As a player, I want a Favour that needs a choice, such as an Alteration from 2 or an act level from 3, to open its choice at once, so that nothing is left pending.
17. As a player, I want to know that a Favour never pays bouquets, so that I do not skip for money.
18. As a player, I want the Jury of each cycle and its rule shown from the start of that cycle, so that I can prepare for it.
19. As a player, I want the Jury round to offer one encounter that cannot be skipped, so that each cycle ends on a test.
20. As a player, I want Jury rules drawn without repetition in the run, with The Eye and The Tide never in round 6 and the Academy always in round 18, so that the Juries escalate fairly.

### Playing a turn

21. As a player, I want each encounter to give me six turns and six rerolls shared across them, so that I ration rerolls.
22. As a player, I want the dice to roll onto a stage and land at random without overlapping, so that a roll feels physical.
23. As a player, I want to choose dice to reroll while keeping the others, so that I steer toward an act.
24. As a player, I want the dice to slide into one row per act of the previewed line-up, sorted by value, half a second after a roll settles, with the dice outside it gathered aside, so that I see what the roll scores.
25. As a player, I want to turn that sorting off in the settings, so that I can keep the dice where they land.
26. As a player, I want a live preview of the line-up, its acts and the turn's score before I commit, so that I know what committing gives me.
27. As a player, I want to commit to end my rerolls and score the line-up, so that I decide when the turn is good enough.
28. As a player, I want the line-up chosen for me as the arrangement with the highest sum of Applause × Encore over its acts, so that I never have to split dice by hand.
29. As a player, when the chosen line-up misses the turn's request and another arrangement answers it, I want a "Fit the Heckle" button (named after the request's type) that switches to the best arrangement answering it, and "Fit the highest score" to switch back, so that I can trade score for the request.
30. As a player, I want the Fit choice to last for the turn only, so that the next turn starts from the best score again.
31. As a player, I want every die to show numerals, never pips, so that faces up to 12 read the same way.
32. As a player, I want to choose in settings between dice drawn as solids and as flat shapes, so that I pick the look I read best.
33. As a player, I want die sizes written D4, D6, D8, D10 and D12 everywhere, so that sizes read consistently.

### Acts and line-ups

34. As a player, I want a Pair, Three, Four, Five, Six, Seven and Eight of a kind as acts, so that matching values score.
35. As a player, I want Straights of 4, 5, 6, 7 and 8 as acts of their own, with straights past 6 needing faces above 6, so that long runs of values score.
36. As a player, I want a High die to count as an act when a die outside every other act shows a value strictly higher than every other die, so that a lone top die adds to a line-up.
37. As a player, I want a High die alone to be the line-up when no other act is present, so that every roll scores something.
38. As a player, I want a die to belong to at most one act, and same-value dice never to split into two same-value acts, so that four 5s are a Four of a kind and not two Pairs.
39. As a player, I want a straight to be able to take one die of a value that also forms a kind, so that 5 5 5 2 3 4 6 plays a straight and a Pair.
40. As a player, I want at most four acts in a line-up, since the pool never holds more than 8 dice, so that the programme has a fixed size.
41. As a player, I want the programme to show one row per act with its Applause and Encore, and Ensemble and Éclat in a column on their left, so that I see where the score comes from.
42. As a player, I want common line-ups to carry names such as Full house or Two pair, so that the log and Charms can refer to them.

### Scoring

43. As a player, I want the turn's score to be the sum of each act's Applause × Encore, multiplied by the Ensemble and the Éclat, so that more acts and more Éclat pay.
44. As a player, I want an act's Applause to be its base Applause plus each of its dice's face × power plus Applause bonuses, so that bigger dice and higher faces score more.
45. As a player, I want die power to be 0 for a D4, 1 for a D6, 2 for a D8, 3 for a D10 and 4 for a D12, so that upgrading a die raises its worth.
46. As a player, I want a D4 to still join acts and earn bonuses though its face adds no Applause, so that a decayed die is weak but not useless.
47. As a player, I want an act's Encore to be its base Encore plus 2 per streak step plus Encore bonuses, so that repeating an act pays.
48. As a player, I want an act's streak to count the preceding consecutive turns it scored, reset on a turn without it or at a new encounter, so that consistency is rewarded within a performance.
49. As a player, I want the act table to follow one rule, Encore equal to the number of dice and Applause doubling with each die (High die 6 / 1 up to Eight of a kind 768 / 8; Straight of 4 36 / 4 up to Straight of 8 576 / 8), so that bigger acts are worth their rarity. *Tuning.*
50. As a player, I want each act level to add the act's base Applause and Encore again, so that levelling a hard act scales well.
51. As a player, I want the Lead act, the act with the highest Applause × Encore before Charms, to receive hand-wide Applause and Encore bonuses, so that those bonuses land where they count.
52. As a player, I want the committed turn to play out as a cascade: each act's Applause and Encore, then each Charm in slot order, then Ensemble and Éclat, so that I can follow the score as it builds.
53. As a player, I want every count floating over a die or a Charm to read "+8" or "×1.5" without a unit word, coloured yellow for Applause, red for Encore and blue for Éclat, and all the same size, so that the cascade is quick to read.
54. As a player, I want counts that are not scores, such as bouquets, wards and "Muted", to keep their word or icon, with a bouquet count shown as the number and the bouquet icon, so that they are not mistaken for score.
55. As a player, I want floating counts to stay inside the stage, so that none is cut off.
56. As a player, I want the score shown at the bottom left with a goal bar under it filling to the goal, so that I see how far I am.

### Requests

57. As a player, I want the crowd to make one request per turn, fixed when the encounter is drawn, so that I can plan the performance.
58. As a player, I want the six requests shown as a performance line of six dots above the stage, shaped and coloured by type, the current one open with its dice boxes, bonus, penalty and printed Mastery, so that the crowd's demands are always in view.
59. As a player, I want requests written as dice boxes: `[?][?]` for exactly a Pair, `[?][?][+]` for a Pair or more, `|` between parts, a value in place of `?` for a named value, `[↑]` for a High die and `[6↑]` for a High die of 6, so that I read a request at a glance.
60. As a player, I want the line-up to fulfil a request or not automatically, so that I never allocate dice to requests by hand.
61. As a player, I want a Wish to carry a larger bonus and no penalty, so that some requests are pure opportunity.
62. As a player, I want a failed Heckle to decay a die of my choice, or destroy it if it is a D4, so that failing has a cost I can manage.
63. As a player, I want a failed Snub to make the turn's line-up score nothing, so that some requests guard the score itself.
64. As a player, I want a failed Scandal to apply the effect written on it, so that Scandals vary.
65. As a player, I want a Scandal whose effect only touches later turns to carry over to the next encounter when it falls on the last turn, so that it never becomes free.
66. As a player, I want a fulfilled request to pay the bonus it prints for the rest of the encounter (rerolls, −1 Strain on a named Trick I hold, a Parasol, or a free Alteration if a Sleeve is empty), so that answering the crowd helps the rest of the performance.
67. As a player, I want a Strain bonus drawn in its Trick's colour and icon, easing that Trick only, so that I know which Trick it helps.
68. As a player, I want requests to never need more dice than my pool held when they were drawn, so that no request is impossible from the start.
69. As a player, I want requests ranked General, Qualified and Exact, with deeper requests dominating later cycles and harder encounters, so that the crowd grows more demanding.
70. As a player, I want compound requests only from cycle 2, taking the depth of their hardest part, so that the first cycle stays readable.
71. As a player, I want the request mix per encounter to be Matinée 2 Wishes / 2 Heckles / 2 Snubs / 0 Scandals, Soirée 1 / 2 / 2 / 1, Gala and Jury 0 / 2 / 2 / 2, so that harder encounters are riskier. *Tuning.*
72. As a player, I want marks on each request dot (a ring for fulfilled, a star for Mastery, a cross for failed, a Parasol for warded, a dashed ring for at stake) and the words in its tooltip, so that the line explains itself without labels.
73. As a player, I want the current request's symbol to carry a star when Mastery answers it and a Parasol when one will absorb the miss, so that I know before committing whether I am safe.

### Mastery

74. As a player, I want each act to earn a Mastery star every so many scorings in the run, up to three (High die 16, Pair 14, Three 12, Four 10, Five 8, Six 6, Seven 4, Eight 2; Straight of 4 12, of 5 10, of 6 8, of 7 6, of 8 4), so that playing an act builds my standing with the crowd. *Tuning.*
75. As a player, I want each request to print the Mastery that covers it, one or two acts each needing the stars its depth sets (General one, Qualified two, Exact three), so that I know which acts to master.
76. As a player, I want a request covered by Mastery to show as complete when its turn begins, whatever I roll, so that Mastery removes risk.
77. As a player, I want a scoring that brings an act to the needed star to fulfil the request on the spot, so that the star counts from the turn it is earned.
78. As a player, I want Mastery fulfilment to count fully, with bonus and clean performance, and to spend nothing, so that it is a true reward.
79. As a player, I want bought act levels not to count toward Mastery and stars not to add levels, so that the two progressions stay separate.
80. As a player, I want an Etched face to count twice toward its act's Mastery, so that Mastery can be accelerated.

### Wards and protection

81. As a player, I want a Parasol to ward one failed Heckle or Snub, spent automatically and lasting until used, so that I can carry protection.
82. As a player, I want a ward granted by a turn's scoring to ward that same turn's request, so that protection earned in time counts.
83. As a player, I want a Scandal never to be warded, so that Scandals keep their bite.
84. As a player, I want a Claque in a Sleeve that I use before committing to fulfil the turn's request whatever the line-up, paying its bonus, so that I can buy my way past one request.
85. As a player, I want a Claque to be unusable on a turn Mastery already covers, so that I never waste it.

### Reaching the goal: Bow, Curtain call, Ovation

86. As a player, when I reach the goal before the last turn, I want to choose once between a Bow and a Curtain call, so that I decide between safety and glory.
87. As a player, I want a Bow to end the encounter, paying the bounty and 2 bouquets per turn left, so that finishing early pays. *Tuning.*
88. As a player, I want a Bow to carry Word of mouth into the next encounter I play, goal × goal / (4 × score at the Bow), so that bowing close to the goal gives a head start.
89. As a player, I want Word of mouth kept through skipped rounds, so that skipping does not waste it.
90. As a player, I want a Curtain call to commit me to every remaining request with its risks, with no stopping midway, so that the choice is a real commitment.
91. As a player, I want a Curtain call to end with the last request, so that Another Hand's extra turn is not a free roll after the curtain.
92. As a player, if the goal falls on the last request's turn with a turn still left, I want the Bow as my only choice, so that I am not offered an empty Curtain call.
93. As a player, I want failures after the goal to keep their full effect, so that a Curtain call is a risk.
94. As a player, I want an Ovation when all six requests are played and each is fulfilled or warded, offering 6 bouquets, a new D6 or two die upgrades, so that a clean performance has a prize.
95. As a player, I want a performance stopped at the goal never to earn an Ovation, so that Bow and Curtain call stay distinct.
96. As a player, I want a goal reached on the last turn to end the encounter with no Bow pay and no Word of mouth, so that the Bow rewards finishing early only.
97. As a player, I want the Bow or Curtain call choice to open as a band across the middle of the screen, showing what each pays, so that I compare them side by side.

### Dice growth and loss

98. As a player, I want Momentum when every die in the pool scores in the line-up, once per turn, offering a die upgrade or a revival, or 4 bouquets when neither is possible, so that using all my dice pays.
99. As a player, I want an Eager die to count as scoring for Momentum even when left out, so that one weak die does not block Momentum.
100. As a player, I want an upgrade to move one die one step along D4 → D6 → D8 → D10 → D12, reactivating a face it held at that size before or creating a new one otherwise, so that upgrades keep a die's history.
101. As a player, I want a downgrade to hide a die's highest active faces automatically, so that a decayed D6 reads 1 2 3 4 and I never choose faces to drop.
102. As a player, I want hidden faces to keep their traits dormant and get them back on upgrade, so that decay is reversible.
103. As a player, I want a D4 that decays to be removed from the pool, and a revival to return a removed die as a bare D4, so that loss and recovery are clear.
104. As a player, I want new dice to come only from the Ovation, Momentum, the Favours "A stagehand joins" and "The luthier", and The Twins, so that new dice stay rare and powerful.
105. As a player, I want the pool capped at 8 dice, and a die reward with a full pool to let me discard a die of my choice for it or decline, so that no reward is silently lost.
106. As a player, I want a die in any choice (Heckle, Momentum, an upgrade, The Twins, a full pool) to show its showing face and only "D6 → D8", "D4 → destroyed" or "D6" beneath, with all its faces on hover or long press, so that I see the consequence of each pick.

### Face and die traits, Alterations and Sleeves

107. As a player, I want face traits (Gilded, Glass, Bright, Fervent, Wild, Steel, Etched, Sheltering), up to two per face, so that individual faces can be specialised.
108. As a player, I want die traits (Eager, Frugal, Tempered, Weathered, Metronome), up to two per die, so that whole dice can be specialised.
109. As a player, I want a Wild face to count as whatever value the automatic search needs, and to sort by the value it counts as, so that a Wild in a straight sits in its place.
110. As a player, I want face values between 1 and 12, not necessarily consecutive, so that Alterations can reshape dice.
111. As a player, I want two Sleeves, left and right, each holding one Alteration, so that I carry single-use tools into encounters.
112. As a player, I want to use an Alteration during an encounter on the showing faces of chosen dice, so that I can react to a roll.
113. As a player, when an Alteration comes with both Sleeves full, I want to replace one or let it go, so that I stay in control.

### Tricks and Strain

114. As a player, I want two Trick slots, and Tricks only from clearing a Jury, chosen from three, before the cleared screen, so that Tricks are milestones.
115. As a player, I want Nudge, Echo, Exchange and Whistle as Tricks, so that I can bend a roll in different ways.
116. As a player, I want copies of a Trick to stack in one slot, each copy adding one step or one target per use, so that repeated picks strengthen a Trick.
117. As a player, I want a Trick offered with both slots full to replace a stack or be let go, and a copy of a held Trick always to stack, so that Tricks work like Charms.
118. As a player, I want a Trick use to cost nothing at Strain 0 and 2^Strain bouquets otherwise, then raise Strain by one, and each new encounter to lower it by one, so that one use per encounter stays free.
119. As a player, I want Whistle to be the only effect that edits a request, shifting its named values one up or down without wrapping, so that requests stay fixed otherwise.

### Charms

120. As a player, I want up to 6 Charm stacks, triggering in slot order from the top of the column on the left, so that the order I choose changes the score.
121. As a player, I want copies of the same Charm to share a stack, with each Charm's rules saying what copies do, so that duplicates are worth buying.
122. As a player, I want the Charms shown as icons down the left, with names and states in their tooltips and each effect popping to the right of its icon, so that the stage keeps its room.
123. As a player, I want to drag Charms to reorder them in the shop, so that I can tune their order.
124. As a player, when a Charm comes with all slots full, I want to replace a stack, discarding all its copies, or let the new one go, so that slots are a real limit.
125. As a player, I want hand-wide Charms to add to or multiply Éclat in slot order, and die-triggered and act-specific Charms to act on the act concerned, so that the cascade follows one rule.

### Shop and economy

126. As a player, I want bouquets as the run's currency, earned through bounties, Bows, Momentum's fallback, the Ovation, Skip the shop and Charm or trait effects, so that income is legible.
127. As a player, I want bounties of Matinée 6, Soirée 12, Gala 18 and Jury 24, shown before I choose, so that harder encounters pay more. *Tuning.*
128. As a player, I want a shop after each cleared encounter holding at most six wares (2 Charms, 1 Alteration, 1 act level chosen from 3, 1 Spectacle and the cycle's Patronage), so that each visit offers a spread.
129. As a player, I want one ware at random to be the product of the day at half price, marked by its name in yellow with the full price struck through, so that each shop has a deal.
130. As a player, I want prices to be die values or multiples of 6 (4, 6, 8, 10, 12, 18, 24, 30, 36), a scaled price snapping to the nearest, ties up, and a half price snapping down, so that prices read cleanly. *Tuning.*
131. As a player, I want a copy of a Charm I already hold to cost its price times the stack it makes (8, then 16, then 24), and the shop to show the stack buying it would make, such as ×2, so that stacking is a real investment.
132. As a player, I want selling a Charm stack to return half its price per copy, whatever the copies cost, so that selling stays simple.
133. As a player, I want a refresh to cost 2 bouquets, +1 per refresh in the same shop, redrawing the wares and the product of the day but never the Patronage, so that I can dig at a rising cost. *Tuning.*
134. As a player, I want one Patronage offered per cycle, staying on offer until bought or until the Jury, so that permanent upgrades are rare choices.
135. As a player, I want Spectacles applied on purchase, such as The Hermit doubling my bouquets up to +24, or The Twins copying a die I choose exactly, so that some wares act at once.
136. As a player, I want to see my Charms, Tricks and Alterations in the shop, so that I buy knowing what I hold.
137. As a player, I want "Skip the shop" on the cleared screen to go straight to the next round and pay 2 bouquets per full 6 held, at most 12, so that saving is a strategy. *Tuning.*
138. As a player, I want leaving a shop I have seen to pay nothing, so that the skip is a decision made before looking.
139. As a player, I want every choice an encounter leaves (Ovation, the full-pool replacement, a Jury's Trick) to be made before its cleared screen and bill, so that the bill is final.
140. As a player, I want a cleared screen that itemises the bounty, Bow pay and other income, so that I see where my bouquets came from.

### Jury rules and goals

141. As a player, I want goals to rise over the run along one curve, multiplied by the encounter kind (Matinée ×1, Soirée ×1.5, Gala ×2, Jury ×2.5, Academy ×3.75) and a goal scale of 3, so that difficulty ramps predictably. *Tuning.*
142. As a player, I want each Jury rule (The Weight, The Crook, The Miser, The Wall, The Needle, The Eye, The Fog, The Tide, The Flint, The Blank) and the Academy (huge goal, half the rerolls) to change the encounter as written, so that Juries test different builds.
143. As a player, I want a "Muted" mark on a die a rule silences, so that I see why it scores nothing.

### Reading the game

144. As a player, I want every element (die, face, Charm, Trick, Alteration, request, act row, ward, token) to explain itself in a tooltip, with the game's keywords it names defined at its bottom under a rule, so that I learn the rules in play.
145. As a player, I want choices during play to open as a band from the top of the Charms column to just above the score and the programme, leaving the score, programme and Commit in view, so that I never lose the state of the turn.
146. As a player, I want a run log, so that I can check what happened.
147. As a player, I want sounds for rolls, scores and outcomes, respecting reduced motion and a mute setting, so that the game feels alive but stays comfortable.
148. As a player, I want the curtain to open on a new run and fall on a defeat, so that the theatre frames the run.

### Platforms

149. As a web player, I want the game to run from a static page, so that I can play without installing anything.
150. As a phone player, I want the game installed from the App Store or Google Play, playable in the orientation the mobile layout decides, with every hover replaced by a touch equivalent, so that nothing needs a mouse.
151. As a player, I want my run saved between sessions, so that closing the app does not lose it.
152. As a Steam player, I want the same game wrapped for desktop later, so that I can buy it there.

### Designer and developer

153. As the designer, I want every tuning number (goals, scales, bounties, act table, Mastery intervals, request mix, depth mix, prices, refresh cost, Bow pay, skip payout, rerolls, turns) in one data table passed to a run, so that balance changes never touch rules code.
154. As the designer, I want the balance bot to play many seeded runs through the engine and report wins, defeats by round, bouquets earned and spent, Ovations and Mastery answers, so that I read the effect of a tuning change.
155. As the designer, I want the bot to play like a human (chasing the request while it can be met, keeping scoring dice otherwise, buying what raises its mean score), so that its readings mean something.
156. As a developer, I want the engine to return the events of each action in order, so that the interface replays the cascade without recomputing rules.
157. As a developer, I want names in code to come from CONTEXT.md, so that the code reads like the game.
158. As a developer, I want every action and every event handled exhaustively under strict types, so that adding one makes the compiler list what must change.
159. As a developer, I want V11's scripted walkthroughs rewritten as engine scenarios, so that the prototype's verified behaviour carries over.
160. As a developer, I want the content catalogue (Charms, traits, Alterations, Tricks, Jury rules, Scandals, Favours, Spectacles, Patronages, request pools) as data with small effect functions, so that content grows without touching the core.

## Implementation Decisions

### Architecture (ADR 0003)

- **Rules engine**: plain TypeScript, no framework, no DOM, no clock, no global randomness. All randomness comes from a seeded generator held in the state, so a seed and a list of actions reproduce a run exactly.
- **One entry point for play.** The engine exposes starting a run and applying an action. Applying returns the next state and the ordered events it produced. Queries (the line-up preview, legal actions, prices, what Fit would switch to) are pure functions of the state.
- **State is immutable from the outside.** The engine may use structural sharing internally; callers never mutate it.
- **Pending choices are part of the state.** When a rule needs the player (a Heckle's die, Momentum, a die to place, an Ovation, a Trick from a Jury, an Alteration with full Sleeves, a Charm with full slots), the state holds that choice and the only legal actions are its answers. V11 models this as a list of pending items; the real engine keeps the idea and gives each choice a type.
- **Phases**: round choice, encounter (turn: rolled, rerolling, committed), pending choices, Bow or Curtain call, cleared, shop, defeat, victory. Each action is legal only in its phase; an illegal action is rejected with a reason, never half-applied.
- **Events describe what happened in domain words** (a die rolled, an act scored its Applause and Encore, a Charm triggered with its count, a request fulfilled by Mastery, a ward spent, a die decayed, bouquets gained). The interface animates from them; the log is written from them.
- **Tuning is data.** The engine takes a tuning table at run start; defaults equal V11's.
- **Content is data plus small effect functions.** A Charm is a record (id, name, rarity, price, description) and optional hooks by trigger point: on a die scoring, on an act, hand-wide, retrigger, on a request, on encounter end, in the shop. The core calls hooks in slot order and never names a specific Charm, except where the ledger makes a Charm a rule (Mirror copies the Charm to its right; Double Take changes how Pairs are counted).
- **The balance bot** is a separate module that drives the engine through the same interface as the player. It holds no rules of its own.
- **Interface**: chosen by the Foldkit spike (one encounter screen, canvas stage included). It holds only presentation state (animation progress, tooltips, drag, settings) and sends actions. If the spike fails, the engine does not change.
- **Wrappers**: Capacitor for iOS and Android now, Tauri for desktop later, both around the same static build.
- **Persistence**: the run is saved as its seed, tuning and action list, or as a state snapshot; either replays exactly because the engine is deterministic.

The engine's shape, as a sketch (names from CONTEXT.md; the exact types are the implementer's):

```ts
type Step = { state: RunState; events: GameEvent[] } | { rejected: string };

startRun(seed: number, tuning?: Tuning): Step
apply(state: RunState, action: Action): Step

// Actions, one per player decision
type Action =
  | { type: 'chooseEncounter'; index: number } | { type: 'skipRound' }
  | { type: 'reroll'; dice: DieId[] } | { type: 'commit' } | { type: 'fit'; toRequest: boolean }
  | { type: 'useTrick'; slot: number; targets: TrickTargets } | { type: 'useAlteration'; sleeve: number; dice: DieId[] }
  | { type: 'useClaque'; sleeve: number }
  | { type: 'bow' } | { type: 'curtainCall' }
  | { type: 'answer'; choice: PendingAnswer }          // Heckle die, Momentum, die to place, Ovation, Trick, …
  | { type: 'toShop' } | { type: 'skipShop' } | { type: 'buy'; ware: number } | { type: 'sell'; slot: number }
  | { type: 'refresh' } | { type: 'reserve'; ware: number } | { type: 'moveCharm'; from: number; to: number }
  | { type: 'leaveShop' };
```

### Dice (ADR 0001 as amended)

- A die is a face set of physical faces, each with a value 1–12 and up to two face traits, an active flag, and the size at which it appeared; a die has up to two die traits and an index of its showing face.
- Size is the number of active faces: 4, 6, 8, 10 or 12. Power is 0, 1, 2, 3, 4 by size.
- Downgrade deactivates the highest-value active faces down to the new size; no choice. Below D4, the die is removed and kept in a removed list.
- Upgrade reactivates the faces the die held at the new size, if any, with values and traits intact; otherwise it creates new faces.
- Revival returns a removed die as a bare D4, with no memory of its faces.
- The pool holds at most 8 dice. The Twins copies a die exactly (size, faces, dormant faces, traits) and is a normal die afterwards.

### The line-up search

- Enumerate every arrangement of the showing values into acts: straights first, in any number, each taking one die per value; then each value's remaining dice form at most one n of a kind; then a High die if exactly one die holds the top value of the roll and it is outside every act.
- When a value has dice of different strength in a straight, try both the weakest and the strongest die, so the search never loses a better arrangement. Strength ranks power, then face traits, then die traits.
- Wild faces take whatever value maximises the line-up, and report the value they counted as, for sorting.
- Choose the arrangement with the highest sum of Applause × Encore over its acts, before Ensemble and Éclat. Ties favour the arrangement fulfilling the request, then more dice.
- Fit: the best arrangement that fulfils the turn's request, by the same measure, offered only when the chosen one misses the request and such an arrangement exists.
- Rules that mute values (The Weight, The Crook) remove those dice's contribution; muted faces are never Wild.
- Straights past 6 need faces above 6; straights run up to 8 long and values up to 12.

### Scoring cascade

- Per act: base Applause and Encore from the act table × level (a level adds the base again), plus each die's face × power, plus face-trait and die-trait bonuses, plus die-triggered Charms in slot order, with retriggers; plus 2 Encore per streak step.
- Lead act: the act with the highest Applause × Encore before Charms; hand-wide Applause and Encore go to it.
- Then hand-wide Charms in slot order add to or multiply Éclat, starting at 1.
- Score = (Σ Applause × Encore) × Ensemble × Éclat, where Ensemble is the number of acts (Double Take can raise it).
- The request resolves after scoring: fulfilled by the line-up, by Mastery (before the roll or by the star this scoring earns), or by a Claque; else warded by a Parasol (Heckle, Snub); else its penalty applies.
- Every step emits an event carrying its count, so the interface can replay the cascade beat by beat.

### Encounter flow

- An encounter has six turns and six rerolls by default (*tuning*), modified by Charms (Another Hand, Rabbit's Foot), Patronages, Favours, Scandals and Jury rules.
- Requests are drawn at encounter creation, never needing more dice than the pool holds then. Each prints its type, need (parts, or an act-free condition such as "two acts"), depth, printed Mastery, bonus, and for a Scandal its effect.
- After a committed turn and its pending choices: if the goal is reached on the last turn, the encounter is won. If reached earlier and no Curtain call is running, the player chooses Bow or Curtain call; the Curtain call is offered only while a request remains. Under a Curtain call, the encounter is won at the last request's turn. If the goal is not reached, the next turn starts, or the run is lost after the last turn.
- On clearing: the Ovation choice (with the full-pool replacement), then a Jury's Trick choice, then the cleared screen with its bill, then Skip the shop or the shop.
- Streaks, one-per-encounter Charm uses and the Jury rule reset per encounter; Strain drops by one.

### Economy

- Price of a ware = base price × price scale (2), snapped to the nearest of 4, 6, 8, 10, 12, 18, 24, 30, 36, ties up. Product of the day: half, snapped down. A Charm copy: price × the stack it makes, halved for the product of the day. Selling: half the base price per copy.
- Charm rarity weights in the shop: Common 62%, Uncommon 30%, Rare 8% (*tuning*).
- Patronage price 12 (*tuning*).
- Skip the shop pays 2 per full 6 bouquets held, at most 12 (20 with "A savings book").

### Interface layout (from V11, to be adapted for mobile)

- 1280 × 720 desktop layout: run line and bouquets at the top; the performance line of requests above the stage; the Charms column on the far left; the stage in the centre; Tricks, Sleeves, rerolls and wards on the right; the score, goal bar and programme along the bottom; the Commit disc at the bottom right.
- Kandinsky styling: circles, triangles and crossing lines on a cream ground, primary colours with black; geometric SVG glyphs, no emojis. The Belle Époque stays in names and setting.
- Mobile layout, portrait or landscape, and touch replacements for hover are open design work (see Out of Scope).

## Testing Decisions

- **One seam: the rules engine's public interface** (start a run, apply an action, read the state and the events). Confirmed with the user on 2026-09-28. The interface, the bot and the wrappers get no rule tests of their own.
- **A good test states a rule in the domain's words and checks only what the player could observe**: the state after an action (score, pool, requests' results, bouquets, pending choice) and the events emitted. It never reaches into internal helpers, search order or data layout. A refactor that keeps the rules must keep every test green.
- **Tests are named as rules**, such as "a failed Heckle on a D4 removes the die" or "a Curtain call ends with the last request even with Another Hand held".
- **Scenarios fix the dice.** The engine accepts a seed; tests that need exact faces set up a state (pool, forced roll values, Charms, requests) through a test-only fixture builder, as V11's walkthrough fixtures do. The builder lives with the tests, not in the engine's public interface.
- **Prior art**: V11's 22 walkthroughs (in the prototype's notebook) are scenario scripts: a fixture, then actions, with the expected result in their descriptions. Each becomes one or more engine tests. The headless scripts in `/tmp/v10/` checked single rules the same way (a Wild straight, a Strain bonus per Trick, the act table, the shop).
- **What gets tests first**: the line-up search (every act, High die, Wild, straights past 6, ties, Fit), the scoring cascade (the V11 worked examples, Charm order, retriggers, Lead act), requests and Mastery (depth, stars, coverage before the roll and by the star earned), Heckle, Snub, Scandal and wards, Bow, Word of mouth, Curtain call and Ovation, dice upgrade, downgrade, removal and revival, Strain, the shop's prices, stacks, sells, refreshes and Skip the shop, round offers, Favours and Jury rules.
- **Determinism test**: the same seed and actions give the same state and events.
- **The balance bot is not a test.** Its readings have no target win rate; it runs on demand and its reports go to FINDINGS.
- **The interface is verified by the Foldkit spike and by playing it**, not by automated tests.

## Out of Scope

- New rules or content. The real build implements V11 as settled through DECISIONS round 33, answer 31. Changes after this go through the ledger first.
- The mobile layout's design: orientation, touch targets, tooltips without hover, the band and stage sizes on a phone. It needs its own narrow prototype (ADR 0003).
- The Foldkit decision itself. The spike decides it; this specification does not depend on the outcome.
- Steam release, achievements, cloud saves and store pages.
- The traveller's identity and quest, biomes, a story or meta-progression between runs.
- Accounts, online play, leaderboards and analytics.
- Replacing placeholders: The Twins' name, Scandal effects, the request pool per depth and the printed Mastery of act-free requests, four Spectacles, all six Patronages, Coquette and Rave Review, and the Belle Époque naming pass for Charms. They ship as V11 has them until the user replaces them.
- Balance. The defaults are V11's; tuning after the build is a designer's task with the bot.
- Localisation. The game is written in English; text lives in data so a later pass is possible.

## Further Notes

- **Where the rules are.** For any rule, the order of authority is this document, then [DECISIONS](loaded-redesign/DECISIONS.md) (a later answer beats an earlier one), then [CONTEXT.md](../../CONTEXT.md), then V11's behaviour. The content catalogue's exact numbers (each Charm's price and effect, trait effects, Favours, Spectacles, Patronages, Jury rules, Scandals, request pools) are taken from V11's rules model as data; [catalogue.md](loaded-redesign/catalogue.md) holds their origin.
- **The glossary's six-turn wording** ("an encounter has six turns") is the default; Another Hand, The Needle and Jury rules change the count. The engine reads turns from tuning and effects.
- **Balance signal**: the bot wins about 3 to 8 of 200 runs at goal scale 3 after the new act table, against 17 before it; the big kinds lost most of their Encore. The user has not reacted to this. The user plays far better than the bot and called the game's difficulty right at goal scale 3.
- **The last V11 playtest** (round 33, answer 12) has not happened as a separate session; the live play of answers 17 to 31 served as it, and the user named answer 29 the last change before implementation.
- **An earlier draft**, [next/specification-draft.md](next/specification-draft.md), describes the pre-Loaded redesign and is superseded by this one.
- **Next steps**: the Foldkit spike, then the engine test-first through its one seam, then the interface. `/to-tickets` can split this specification into issues under `.refinement/core-gameplay/issues/`.
