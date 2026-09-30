// The Charm catalogue as data: V11's Charms with their rarity, price and effect, each a record with the hooks its rules need.

import { shapeOf } from './acts';
import { showingValue } from './dice';
import type { Charm, LineUpInfo } from './charms';

// The most dice of one value the line-up makes an act of.
const longestKind = ({ acts }: LineUpInfo): number =>
  acts.reduce((most, { act }) => {
    const shape = shapeOf(act);
    return shape.shape === 'kind' ? Math.max(most, shape.count) : most;
  }, 0);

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
    id: 'snakeEyes',
    name: 'Snake Eyes',
    rarity: 'common',
    price: 5,
    description: 'Each scored 1: +7 Encore.',
    // Each copy adds 7 Encore for each 1 scored.
    die: ({ die }, copies) => (die.value === 1 ? { encore: 7 * copies } : undefined),
  },
  {
    id: 'pipCounter',
    name: 'Pip Counter',
    rarity: 'common',
    price: 4,
    description: 'Applause equal to all showing values, to the Lead act.',
    // Each copy adds the total again.
    hand: ({ state }, copies) => ({
      applause: state.pool.reduce((total, die) => total + showingValue(die), 0) * copies,
    }),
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
    id: 'bis',
    name: 'Bis',
    rarity: 'uncommon',
    price: 6,
    description: 'Retrigger the first scored die twice.',
    // Each copy retriggers it twice more.
    retrigger: ({ position }, copies) => (position === 0 ? 2 * copies : 0),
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
    id: 'doubleTake',
    name: 'Double Take',
    rarity: 'rare',
    price: 9,
    // The core makes it a rule: copies add nothing.
    description: 'Any even-sized n of a kind also counts as n ÷ 2 Pairs for Ensemble and Pair effects.',
  },
];

// The Charms by id, which a test may extend with a Charm of its own.
export const charmCatalogue = new Map<string, Charm>(CHARMS.map((charm) => [charm.id, charm]));
