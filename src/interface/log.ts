// The run log: a line of words for each event the engine tells, written from the events alone.
// An event that only moves the picture, such as the dice's throw, has no line.

import { Option } from "effect";

import { charmByIdentifier, favourCatalogue, type GameEvent, RULES, trickCatalogue } from "../engine";
import { ALTERATION_TEXT, actName, KIND_NAMES, REQUEST_NAMES, SCANDAL_TEXT } from "./text";

const some = Option.some<string>;
const none = Option.none<string>();

const plural = (count: number, word: string): string => `${count} ${word}${count === 1 ? "" : "s"}`;

export const logLine = (event: GameEvent): Option.Option<string> => {
  switch (event.type) {
    case "runStarted":
      return some(`The curtain rises on a run of seed ${event.seed}.`);
    case "roundOffered":
      return some(`Round ${event.round}: ${event.offers.map((offer) => `${KIND_NAMES[offer.kind] ?? offer.kind} (goal ${offer.goal})`).join(", ")} on offer.`);
    case "juryDrawn":
      return some(`The Jury of round ${event.round} will sit under ${RULES[event.rule].name}: ${RULES[event.rule].description}`);
    case "juryRedrawn":
      return some(`The Jury of round ${event.round} now sits under ${RULES[event.to].name}, not ${RULES[event.from].name}.`);
    case "encounterStarted":
      return some(`A performance begins: goal ${event.goal}, ${plural(event.turns, "turn")}, ${plural(event.rerolls, "reroll")}.`);
    case "turnStarted":
      return some(`Turn ${event.turn}.`);
    case "diceRolled":
      return some(`Dice roll: ${event.rolls.map((roll) => roll.value).join(" ")}.`);
    case "rerollSpent":
      return some(`A reroll is spent; ${plural(event.rerollsLeft, "reroll")} left.`);
    case "fitChosen":
      return some(event.toRequest ? "Fit: the line-up answers the request." : "Fit: back to the highest score.");
    case "actScored":
      return some(`${actName(event.act)} of ${event.dice.map((die) => die.value).join(" ")}: Applause ${event.applause} × Encore ${event.encore}.`);
    case "traitTriggered":
      return none;
    case "dieMuted":
      return some(`Die ${event.die} is muted: it adds nothing.`);
    case "glassShattered":
      return some(`A Glass face on die ${event.die} shatters.`);
    case "leadActFound":
      return none;
    case "ensembleCounted":
      return some(`Ensemble × ${event.ensemble}.`);
    case "charmTriggered":
      return some(`${charmByIdentifier(event.charm).name} triggers: ${event.effect} ${event.count}.`);
    case "dieScoredAgain":
      return some(`Die ${event.die} scores again for ${event.applause}.`);
    case "eclatCounted":
      return some(`Éclat × ${event.eclat}.`);
    case "turnScored":
      return some(`The turn scores ${event.score}; the encounter stands at ${event.encounterScore}.`);
    case "requestFulfilled":
      return some(`The ${REQUEST_NAMES[event.request]} is fulfilled${event.via === "mastery" ? " by Mastery" : event.via === "claque" ? " by a Claque" : ""}.`);
    case "requestCovered":
      return some(`Mastery covers the ${REQUEST_NAMES[event.request]} before the roll.`);
    case "starEarned":
      return some(`${actName(event.act)} earns Mastery star ${event.stars}.`);
    case "requestWarded":
      return some(`A Parasol wards the failed ${REQUEST_NAMES[event.request]}.`);
    case "requestFailed":
      return some(`The ${REQUEST_NAMES[event.request]} fails.`);
    case "parasolGained":
      return some(`A Parasol is gained; ${plural(event.parasols, "Parasol")} held.`);
    case "parasolSpent":
      return some(`A Parasol is spent; ${plural(event.parasols, "Parasol")} left.`);
    case "ransomPaid":
      return some(`${charmByIdentifier(event.charm).name}: ${event.bouquets} bouquets paid instead of a decay.`);
    case "trickUsed":
      return some(`${trickCatalogue[event.trick].name} used for ${event.cost} bouquets; Strain ${event.strain}.`);
    case "dieShowsValue":
      return some(`Die ${event.die} now shows ${event.to}.`);
    case "requestWhistled":
      return some("Whistle shifts the values the request names.");
    case "trickGained":
      return some(`${trickCatalogue[event.trick].name} ${event.copies > 1 ? `stacks to ×${event.copies}` : "is learned"}.`);
    case "trickReplaced":
      return some(`${trickCatalogue[event.trick].name} replaces ${trickCatalogue[event.discarded].name}.`);
    case "shopOpened":
      return some("The shop opens.");
    case "wareBought":
      return some(`Bought ${event.id} for ${event.price} bouquets.`);
    case "charmSold":
      return some(`${charmByIdentifier(event.charm).name} sold for ${event.bouquets} bouquets.`);
    case "shopRefreshed":
      return some(`The shop is refreshed for ${event.cost} bouquets.`);
    case "wareReserved":
      return some(event.ware === null ? "A reserved ware is let go." : "A ware is reserved.");
    case "shopLeft":
      return some("The shop closes.");
    case "patronageGained":
      return some(`A Patronage joins the run.`);
    case "rerollsPromised":
      return some(`${plural(event.rerolls, "reroll")} promised to the next encounter.`);
    case "scoringsAdded":
      return some(`+${event.scorings} scorings toward ${actName(event.act)}'s Mastery.`);
    case "strainCleared":
      return some("Every Trick returns to Strain 0.");
    case "rerollsGained":
      return some(`+${plural(event.count, "reroll")}; ${event.rerollsLeft} left.`);
    case "strainEased":
      return some(`${trickCatalogue[event.trick as keyof typeof trickCatalogue]?.name ?? event.trick} eases to Strain ${event.strain}.`);
    case "alterationGained":
      return some(`${ALTERATION_TEXT[event.alteration].name} is gained.`);
    case "lineUpVoided":
      return some("A failed Snub voids the line-up: it scores nothing.");
    case "scandalStruck":
      return some(`Scandal: ${SCANDAL_TEXT[event.scandal].name}, ${SCANDAL_TEXT[event.scandal].description}.`);
    case "rerollsLost":
      return some(`−${plural(event.count, "reroll")}; ${event.rerollsLeft} left.`);
    case "eclatDimmed":
      return some(`Whispers: −${event.amount} Éclat.`);
    case "bouquetsLost":
      return some(`−${event.bouquets} bouquets.`);
    case "goalRaised":
      return some(`The goal rises to ${event.goal}.`);
    case "dieHidden":
      return some(`Die ${event.die} lands hidden.`);
    case "scandalCarried":
      return some(`The Scandal ${SCANDAL_TEXT[event.scandal].name} carries over to the next encounter.`);
    case "momentumTriggered":
      return some("Momentum: every die scored.");
    case "dieUpgraded":
      return some(`Die ${event.die} grows from D${event.from} to D${event.to}.`);
    case "dieDecayed":
      return some(`Die ${event.die} decays from D${event.from} to D${event.to}.`);
    case "dieRemoved":
      return some(`Die ${event.die}, a D4, is destroyed.`);
    case "dieDiscarded":
      return some(`Die ${event.die} is discarded.`);
    case "dieRevived":
      return some(`Die ${event.die} comes back as a D4.`);
    case "dieGained":
      return some(`A D${event.size} joins the pool.`);
    case "rewardDeclined":
      return some("The reward is let go.");
    case "bouquetsGained":
      return some(`+${event.bouquets} bouquets (${event.source}).`);
    case "roundSkipped":
      return some(`Round ${event.round} is skipped for ${favourCatalogue[event.favour].name}.`);
    case "favourGranted":
      return some(`${favourCatalogue[event.favour].name}: ${favourCatalogue[event.favour].description}`);
    case "lineUpAlreadySeen":
      return some(`The Eye: ${event.name} was already scored, so it scores nothing.`);
    case "actLevelLost":
      return some(`The Tide: an act drops to level ${event.level}.`);
    case "alterationTaken":
      return some(`${ALTERATION_TEXT[event.alteration as keyof typeof ALTERATION_TEXT]?.name ?? event.alteration} is taken into a Sleeve.`);
    case "actLeveled":
      return some(`${actName(event.act)} rises to level ${event.level}.`);
    case "charmGained":
      return some(`${charmByIdentifier(event.charm).name} ${event.copies > 1 ? `stacks to ×${event.copies}` : "is gained"}.`);
    case "charmReplaced":
      return some(`${charmByIdentifier(event.charm).name} replaces ${charmByIdentifier(event.discarded).name}.`);
    case "charmLetGo":
      return some(`${charmByIdentifier(event.charm).name} is let go.`);
    case "charmMoved":
      return some("A Charm moves to another slot.");
    case "charmBroke":
      return some(`${charmByIdentifier(event.charm).name} breaks.`);
    case "dieTurned":
      return some(`${charmByIdentifier(event.charm).name} turns die ${event.die} from ${event.from} to ${event.to}.`);
    case "alterationUsed":
      return some(`${ALTERATION_TEXT[event.alteration].name} is used.`);
    case "claqueUsed":
      return some("The Claque applauds on cue.");
    case "sleeveFilled":
      return some("A Sleeve is filled.");
    case "sleeveItemDiscarded":
      return none;
    case "encounterWon":
      return some(`The performance is won: ${event.score} against a goal of ${event.goal}.`);
    case "bowOffered":
      return some(
        `The goal is reached: a Bow pays ${event.pay} bouquets and Word of mouth ${event.wordOfMouth}${event.canCurtain ? ", or a Curtain call" : ""}.`,
      );
    case "bowed":
      return some(`Bow on turn ${event.turn}, with ${plural(event.turnsLeft, "turn")} left.`);
    case "curtainCalled":
      return some(`Curtain call: the requests are played through turn ${event.lastTurn}.`);
    case "wordOfMouthCarried":
      return some(`Word of mouth carries ${event.score} into the next encounter.`);
    case "wordOfMouthLanded":
      return some(`Word of mouth starts this encounter at ${event.score}.`);
    case "ovationEarned":
      return some("Ovation: every request answered.");
    case "encounterLost":
      return some(`The goal of ${event.goal} is missed with ${event.score}.`);
    case "runWon":
      return some("The Academy applauds: the run is won.");
    case "defeat":
      return some(`Defeat: ${event.reason === "goalMissed" ? "the goal was not reached" : "the dice pool is empty"}.`);
  }
};
