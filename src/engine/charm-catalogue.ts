// The Charm catalogue as data: V11's Charms with their rarity, price and effect, each a record with the hooks its rules need.
// A Charm whose effect needs a rule the engine has not built yet is a record without hooks, marked `awaiting` with what it waits for.

import { shapeOf } from './acts';
import { showingValue } from './dice';
import type { ActInfo, Charm, LineUpInfo } from './charms';

// The most dice of one value the line-up makes an act of.
const longestKind = ({ acts }: LineUpInfo): number =>
  acts.reduce((most, { act }) => {
    const shape = shapeOf(act);
    return shape.shape === 'kind' ? Math.max(most, shape.count) : most;
  }, 0);

const isStraight = ({ act }: ActInfo): boolean => shapeOf(act).shape === 'straight';

const isThreeOfAKind = ({ act }: ActInfo): boolean => {
  const shape = shapeOf(act);
  return shape.shape === 'kind' && shape.count === 3;
};

// Whether the line-up is a lone High die.
const isLoneHighDie = (acts: readonly { readonly act: string }[]): boolean =>
  acts.length > 0 && acts.every(({ act }) => act === 'highDie');

// The dice that score in the line-up.
const scoringDice = ({ acts }: LineUpInfo): number => acts.reduce((total, { dice }) => total + dice.length, 0);

const showingTotal = ({ state }: LineUpInfo): number => state.pool.reduce((total, die) => total + showingValue(die), 0);

// The final turn is the tuning's last, not the one Another Hand adds.
const isFinalTurn = ({ state }: LineUpInfo): boolean => state.encounter.turn === state.tuning.turns;

// Rarity and price are V11's, as its ledger has them.
const CHARMS: readonly Charm[] = [
  {
    id: 'loadedDie',
    name: 'Loaded Die',
    rarity: 'common',
    price: 3,
    description: '+0.5 Éclat.',
    // Each copy adds the same Éclat.
    hand: ({ state }, copies) => ({ eclat: 0.5 * copies * state.tuning.eclatScale }),
  },
  {
    id: 'twinFlame',
    name: 'Twin Flame',
    rarity: 'common',
    price: 4,
    description: '+8 Encore to each Pair.',
    // Each copy adds 8 Encore for each Pair the act counts as.
    act: ({ act }, copies) => (act.pairs > 0 ? { encore: 8 * copies * act.pairs } : undefined),
  },
  {
    id: 'triad',
    name: 'Triad',
    rarity: 'common',
    price: 5,
    description: '+12 Encore to each Three of a kind.',
    // Each copy adds 12 Encore to each Three of a kind.
    act: ({ act }, copies) => (isThreeOfAKind(act) ? { encore: 12 * copies } : undefined),
  },
  {
    id: 'stairwell',
    name: 'Stairwell',
    rarity: 'common',
    price: 5,
    description: '+12 Encore to each Straight.',
    // Each copy adds 12 Encore to each Straight, whatever its length.
    act: ({ act }, copies) => (isStraight(act) ? { encore: 12 * copies } : undefined),
  },
  {
    id: 'doubleDate',
    name: 'Double Date',
    rarity: 'common',
    price: 4,
    description: '+60 Applause to each Pair when the line-up has two or more Pairs.',
    // Each copy adds 60 Applause for each Pair the act counts as, once the line-up counts two Pairs.
    act: ({ lineUp, act }, copies) =>
      lineUp.pairs >= 2 && act.pairs > 0 ? { applause: 60 * copies * act.pairs } : undefined,
  },
  {
    id: 'snakeEyes',
    name: 'Snake Eyes',
    rarity: 'common',
    price: 5,
    description: 'Each scored 1: +7 Encore.',
    // Each copy adds 7 Encore for each 1 scored.
    die: ({ die }, copies) => (die.value === 1 ? { encore: 7 * copies } : undefined),
  },
  {
    id: 'boxcars',
    name: 'Boxcars',
    rarity: 'common',
    price: 5,
    description: 'Each scored 6: +15 Applause.',
    // Each copy adds 15 Applause for each 6 scored.
    die: ({ die }, copies) => (die.value === 6 ? { applause: 15 * copies } : undefined),
  },
  {
    id: 'oddFellow',
    name: 'Odd Fellow',
    rarity: 'common',
    price: 4,
    description: 'Each scored odd value: +11 Applause.',
    // Each copy adds 11 Applause for each odd value scored.
    die: ({ die }, copies) => (die.value % 2 === 1 ? { applause: 11 * copies } : undefined),
  },
  {
    id: 'evenKeel',
    name: 'Even Keel',
    rarity: 'common',
    price: 4,
    description: 'Each scored even value: +3 Encore.',
    // Each copy adds 3 Encore for each even value scored.
    die: ({ die }, copies) => (die.value % 2 === 0 ? { encore: 3 * copies } : undefined),
  },
  {
    id: 'piggyBank',
    name: 'Piggy Bank',
    rarity: 'common',
    price: 5,
    description: '3 bouquets per encounter.',
    // Each copy pays 3.
    encounterEnd: (_context, copies) => ({ bouquets: 3 * copies }),
  },
  {
    id: 'steadyHand',
    name: 'Steady Hand',
    rarity: 'common',
    price: 4,
    description: '+0.1 Éclat per reroll left in the encounter.',
    // Each copy adds 0.1 Éclat for each reroll left.
    hand: ({ state }, copies) => ({ eclat: 0.1 * state.encounter.rerollsLeft * copies * state.tuning.eclatScale }),
  },
  {
    id: 'halfPint',
    name: 'Half Pint',
    rarity: 'common',
    price: 4,
    description: '+1.5 Éclat if 3 or fewer dice score.',
    // Each copy adds 1.5 Éclat.
    hand: (lineUp, copies) =>
      scoringDice(lineUp) <= 3 ? { eclat: 1.5 * copies * lineUp.state.tuning.eclatScale } : undefined,
  },
  {
    id: 'pipCounter',
    name: 'Pip Counter',
    rarity: 'common',
    price: 4,
    description: 'Applause equal to all showing values, to the Lead act.',
    // Each copy adds the total again.
    hand: (lineUp, copies) => ({ applause: showingTotal(lineUp) * copies }),
  },
  {
    id: 'blackjack',
    name: 'Blackjack',
    rarity: 'uncommon',
    price: 6,
    description: '×21 Éclat if all showing values total exactly 21.',
    // Each copy multiplies by 21 again.
    hand: (lineUp, copies) => (showingTotal(lineUp) === 21 ? { eclatMultiplier: 21 ** copies } : undefined),
  },
  {
    id: 'hotStreak',
    name: 'Hot Streak',
    rarity: 'uncommon',
    price: 6,
    description: '+0.25 Éclat per consecutive turn scoring more than a lone High die; resets otherwise.',
    // The stack counts the consecutive turns scoring more than a lone High die; a lone High die ends the streak.
    memory: { initial: 0, afterTurn: ({ acts }, streak) => (isLoneHighDie(acts.map((act) => ({ act }))) ? 0 : streak + 1) },
    // Each copy adds 0.25 Éclat for each turn of the streak, this one included.
    hand: (lineUp, copies, streak) => {
      const turns = isLoneHighDie(lineUp.acts) ? 0 : streak + 1;
      return turns > 0 ? { eclat: 0.25 * turns * copies * lineUp.state.tuning.eclatScale } : undefined;
    },
  },
  {
    id: 'stillWater',
    name: 'Still Water',
    rarity: 'uncommon',
    price: 7,
    description: 'Gains ×0.25 Éclat per turn without a reroll; resets on a reroll.',
    // The stack's ×, from 1: a turn scored without a reroll adds 0.25, and a reroll returns it to 1.
    memory: {
      initial: 1,
      afterTurn: ({ rerolledAny }, multiplier) => (rerolledAny ? multiplier : multiplier + 0.25),
      onReroll: () => 1,
    },
    // Each copy multiplies by the ×, this turn's rise included when no die was rerolled.
    hand: ({ state }, copies, multiplier) => {
      const now = state.encounter.rerolled.length > 0 ? multiplier : multiplier + 0.25;
      return now > 1 ? { eclatMultiplier: now ** copies } : undefined;
    },
  },
  {
    id: 'artisan',
    name: 'Artisan',
    rarity: 'uncommon',
    price: 6,
    description: 'Each scored face with a face trait: +4 Encore.',
    // Each copy adds 4 Encore for each scored die whose showing face has a face trait.
    die: ({ lineUp, die }, copies) => {
      const curio = lineUp.state.pool.find((candidate) => candidate.id === die.die);
      const traits = curio?.faces[curio.showing]?.traits;
      return traits !== undefined && traits.length > 0 ? { encore: 4 * copies } : undefined;
    },
  },
  {
    id: 'crackedDie',
    name: 'Cracked Die',
    rarity: 'uncommon',
    price: 5,
    description: '+2 Éclat; 1 in 5 chance to be destroyed after each encounter.',
    // Each copy adds 2 Éclat and, on its own, has the chance to break.
    hand: ({ state }, copies) => ({ eclat: 2 * copies * state.tuning.eclatScale }),
    breakChance: 0.2,
  },
  {
    id: 'bis',
    name: 'Bis',
    rarity: 'uncommon',
    price: 6,
    description: 'Retrigger the first scored die twice.',
    // Each copy retriggers it twice more.
    retrigger: ({ position }, copies) => (position === 0 ? 2 * copies : 0),
  },
  {
    id: 'grandFinale',
    name: 'Grand Finale',
    rarity: 'uncommon',
    price: 7,
    description: 'Retrigger every scored die on the final turn (turn 6).',
    // Each copy retriggers every die once more.
    retrigger: ({ lineUp }, copies) => (isFinalTurn(lineUp) ? copies : 0),
  },
  {
    id: 'smallWonders',
    name: 'Small Wonders',
    rarity: 'uncommon',
    price: 6,
    description: 'Retrigger each scored 1, 2 and 3.',
    // Each copy retriggers each such die once more.
    retrigger: ({ die }, copies) => (die.value <= 3 ? copies : 0),
  },
  {
    id: 'taxReturn',
    name: 'Tax Return',
    rarity: 'uncommon',
    price: 5,
    description: '1 bouquet per reroll left when the encounter ends.',
    // Each copy pays 1 for each reroll left.
    encounterEnd: ({ state }, copies) => ({ bouquets: state.encounter.rerollsLeft * copies }),
  },
  {
    id: 'rabbitsFoot',
    name: "Rabbit's Foot",
    rarity: 'uncommon',
    price: 6,
    description: '+1 reroll per encounter.',
    // Each copy adds a reroll.
    encounterShape: (copies) => ({ rerolls: copies }),
  },
  {
    id: 'anotherHand',
    name: 'Another Hand',
    rarity: 'rare',
    price: 10,
    description: '+1 regular turn per encounter. A Curtain call still ends with the last request.',
    // Each copy adds a turn.
    encounterShape: (copies) => ({ turns: copies }),
  },
  {
    id: 'lastCall',
    name: 'Last Call',
    rarity: 'uncommon',
    price: 6,
    description: '×3 Éclat on the final turn (turn 6).',
    // Each copy multiplies by 3 again.
    hand: (lineUp, copies) => (isFinalTurn(lineUp) ? { eclatMultiplier: 3 ** copies } : undefined),
  },
  {
    id: 'fortuneTeller',
    name: 'Fortune Teller',
    rarity: 'uncommon',
    price: 6,
    description: '+0.1 Éclat per Alteration used this run.',
    // Each copy adds 0.1 Éclat for each Alteration used; the run's tally counts them.
    hand: ({ state }, copies) => ({ eclat: 0.1 * state.tally.alterationsUsed * copies * state.tuning.eclatScale }),
  },
  {
    id: 'astronomer',
    name: 'Astronomer',
    rarity: 'uncommon',
    price: 7,
    description: '×(1 + 0.1 per act level bought this run) Éclat.',
    // Each copy multiplies by the same again; the run's tally counts the levels bought.
    hand: ({ state }, copies) => ({ eclatMultiplier: (1 + 0.1 * state.tally.levelsBought) ** copies }),
  },
  {
    id: 'straightShooter',
    name: 'Straight Shooter',
    rarity: 'uncommon',
    price: 6,
    description: '×2.5 Éclat if the line-up includes a straight of 5 or more.',
    // Each copy multiplies by 2.5 again.
    hand: ({ acts }, copies) =>
      acts.some(({ act }) => {
        const shape = shapeOf(act);
        return shape.shape === 'straight' && shape.length >= 5;
      })
        ? { eclatMultiplier: 2.5 ** copies }
        : undefined,
  },
  {
    id: 'weightedSoul',
    name: 'Weighted Soul',
    rarity: 'uncommon',
    price: 7,
    description: 'After each roll, a die showing its lowest active face turns to its highest.',
    // Copies add nothing: a die already turned to its highest face does not turn again.
    afterRoll: (die) => {
      const active = die.faces.flatMap((face, index) => (face.active ? [{ index, value: face.value }] : []));
      const lowest = Math.min(...active.map(({ value }) => value));
      const top = Math.max(...active.map(({ value }) => value));
      const highest = active.find(({ value }) => value === top);
      const showing = die.faces[die.showing];
      if (highest === undefined || showing === undefined || showing.value !== lowest || lowest === top) return undefined;
      return { ...die, showing: highest.index };
    },
  },
  {
    id: 'quintessence',
    name: 'Quintessence',
    rarity: 'rare',
    price: 8,
    description: '×3 Éclat if the line-up includes four or more of a kind.',
    // Each copy multiplies by 3 again.
    hand: (lineUp, copies) => (longestKind(lineUp) >= 4 ? { eclatMultiplier: 3 ** copies } : undefined),
  },
  {
    id: 'mirror',
    name: 'Mirror',
    rarity: 'rare',
    price: 10,
    // The core makes it a rule: each copy triggers the Charm to its right once more.
    description: 'Copies the Charm to its right.',
  },
  {
    id: 'snakeCharmer',
    name: 'Snake Charmer',
    rarity: 'rare',
    price: 9,
    // The core makes it a rule: the line-up search counts every face showing 1 as Wild, and copies add nothing.
    description: 'Every face showing 1 is Wild.',
  },
  {
    id: 'houseEdge',
    name: 'House Edge',
    rarity: 'rare',
    price: 8,
    description: 'Gains ×0.2 Éclat per encounter cleared.',
    // The stack counts the encounters cleared while it is held.
    memory: { initial: 0, afterEncounter: (cleared) => cleared + 1 },
    // Each copy multiplies by the same again.
    hand: (_lineUp, copies, cleared) => (cleared > 0 ? { eclatMultiplier: (1 + 0.2 * cleared) ** copies } : undefined),
  },
  {
    id: 'softLanding',
    name: 'Soft Landing',
    rarity: 'common',
    price: 4,
    description: 'A Three of a kind grants 1 Parasol, once per encounter.',
    // Each copy grants a Parasol.
    shelter: ({ acts }, copies) => (acts.includes('threeOfAKind') ? copies : 0),
  },
  {
    id: 'doubleTake',
    name: 'Double Take',
    rarity: 'rare',
    price: 9,
    // The core makes it a rule: copies add nothing.
    description: 'Any even-sized n of a kind also counts as n ÷ 2 Pairs for Ensemble and Pair effects.',
  },
  {
    id: 'polishedEdges',
    name: 'Polished Edges',
    rarity: 'uncommon',
    price: 6,
    description: '+1 Encore to an act for each of its dice rerolled this turn.',
    // Each copy adds 1 Encore for each die of the act rerolled this turn.
    act: ({ lineUp, act }, copies) => {
      const rerolled = act.dice.filter(({ die }) => lineUp.state.encounter.rerolled.includes(die)).length;
      return rerolled > 0 ? { encore: rerolled * copies } : undefined;
    },
  },
  {
    id: 'patientHands',
    name: 'Patient Hands',
    rarity: 'common',
    price: 4,
    description: '1 Parasol if no die was rerolled this turn, once per encounter.',
    // Each copy grants a Parasol.
    shelter: ({ state }, copies) => (state.encounter.rerolled.length === 0 ? copies : 0),
  },
  {
    id: 'sleight',
    name: 'Sleight',
    rarity: 'uncommon',
    price: 6,
    description: 'The first Trick use each encounter does not raise Strain.',
    // The core makes it a rule, as Tricks read it: each copy spares the Strain of one use each encounter.
  },
  {
    id: 'improvisation',
    name: 'Improvisation',
    rarity: 'uncommon',
    price: 6,
    description: 'A die targeted by a Trick this turn doubles its face × power.',
    // The core makes it a rule, as scoring reads it: copies add nothing.
  },
  {
    id: 'emptyChair',
    name: 'Empty Chair',
    rarity: 'uncommon',
    price: 5,
    description: '+2 Encore to every act per removed die.',
    // Each copy adds 2 Encore to every act for each removed die.
    act: ({ lineUp }, copies) =>
      lineUp.state.removed.length > 0 ? { encore: 2 * lineUp.state.removed.length * copies } : undefined,
  },
  {
    id: 'aftercare',
    name: 'Aftercare',
    rarity: 'common',
    price: 4,
    description: 'The first Heckle each encounter that decays a die grants 1 Parasol after it resolves.',
    // Copies add nothing: the Parasol is one.
    afterHeckle: { parasols: 1 },
  },
  {
    id: 'rainyDay',
    name: 'Rainy Day',
    rarity: 'common',
    price: 4,
    description: "Once per encounter, pay 5 bouquets instead of a Heckle's decay.",
    // Copies add nothing: the ransom is paid once.
    ransom: 5,
  },
  {
    id: 'workingCapital',
    name: 'Working Capital',
    rarity: 'uncommon',
    price: 6,
    description: '+0.1 Éclat per 10 bouquets held.',
    // Each copy adds 0.1 Éclat for each full 10 bouquets held.
    hand: ({ state }, copies) => ({ eclat: 0.1 * Math.floor(state.bouquets / 10) * copies * state.tuning.eclatScale }),
  },
  {
    id: 'nestEgg',
    name: 'Nest Egg',
    rarity: 'common',
    price: 4,
    // The core makes it a rule, as the shop reads it: one ware is kept across refreshes, and copies add nothing.
    description: 'Reserve 1 shop offer across refreshes.',
  },
  {
    id: 'repertoire',
    name: 'Repertoire',
    rarity: 'common',
    price: 5,
    description: '1 bouquet per distinct line-up scored this encounter, paid when it ends.',
    // Each copy pays 1 for each distinct line-up, the one that won the encounter included.
    encounterEnd: ({ state }, copies) => ({ bouquets: state.encounter.lineUps.length * copies }),
  },
  {
    id: 'stageDoor',
    name: 'Stage Door',
    rarity: 'uncommon',
    price: 6,
    description: '×(1 + 0.25 per round skipped this run) Éclat.',
    // Each copy multiplies by the same again.
    hand: ({ state }, copies) => ({ eclatMultiplier: (1 + 0.25 * state.tally.roundsSkipped) ** copies }),
  },
  {
    id: 'coquette',
    name: 'Coquette',
    rarity: 'common',
    price: 5,
    // Each copy adds a bouquet to the Bow's pay for each turn left, which the Bow reads from the copies held.
    description: '+1 bouquet for each turn left when you bow.',
  },
  {
    id: 'raveReview',
    name: 'Rave Review',
    rarity: 'uncommon',
    price: 7,
    // Each copy doubles the Word of mouth a Bow carries, which the Bow reads from the copies held.
    description: 'Word of mouth ×2.',
  },
];

// The Charms by id, which a test may extend with a Charm of its own.
export const charmCatalogue = new Map<string, Charm>(CHARMS.map((charm) => [charm.id, charm]));
