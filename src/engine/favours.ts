// The Favour catalogue, as data: the reward a skippable round shows and grants for skipping it.

import { drawFraction, type Generator } from './random';
import type { Cycle } from './state';

export type FavourIdentifier =
  | 'alteration'
  | 'actLevel'
  | 'rerolls'
  | 'newDie'
  | 'dieUpgrade'
  | 'claque'
  | 'freeCharm'
  | 'freeRefresh'
  | 'juryRedraw'
  | 'encore';

// What taking a Favour does, which the skip reads.
export type FavourEffect =
  // Opens a choice among this many Alterations drawn at random.
  | { readonly kind: 'alteration'; readonly options: number }
  // Opens a choice among this many acts drawn at random, the chosen one gaining a level.
  | { readonly kind: 'actLevel'; readonly options: number }
  // Adds rerolls to the next encounter played.
  | { readonly kind: 'rerolls'; readonly rerolls: number }
  // A new die of this size joins the pool, through the full-pool rule.
  | { readonly kind: 'newDie'; readonly size: number }
  // Opens a choice of a die to upgrade.
  | { readonly kind: 'dieUpgrade' }
  // Opens a choice to take a Claque into a Sleeve.
  | { readonly kind: 'claque' }
  // One Charm of the next shop costs nothing.
  | { readonly kind: 'freeCharm' }
  // Refreshes cost nothing in the next shop.
  | { readonly kind: 'freeRefresh' }
  // Draws the upcoming Jury's rule again.
  | { readonly kind: 'juryRedraw' }
  // Doubles the next Favour taken.
  | { readonly kind: 'encore' };

export interface Favour {
  readonly id: FavourIdentifier;
  readonly name: string;
  readonly description: string;
  readonly effect: FavourEffect;
  // Whether the Favour only makes sense while the cycle's Jury can still be drawn again, which the Academy cannot.
  readonly needsJury?: true;
}

const favour = (
  id: FavourIdentifier,
  name: string,
  description: string,
  effect: FavourEffect,
  extra: { readonly needsJury?: true } = {},
): Favour => ({ id, name, description, effect, ...extra });

// V11's ten Favours, in its order. No Favour pays bouquets.
export const favourCatalogue: Readonly<Record<FavourIdentifier, Favour>> = {
  alteration: favour('alteration', 'A gift from the wings', 'A free Alteration, chosen from 2.', { kind: 'alteration', options: 2 }),
  actLevel: favour('actLevel', 'A word from a critic', 'An act level, chosen from 3.', { kind: 'actLevel', options: 3 }),
  rerolls: favour('rerolls', 'A patient crowd', '+2 rerolls in the next encounter.', { kind: 'rerolls', rerolls: 2 }),
  newDie: favour('newDie', 'A stagehand joins', 'A permanent D6; with a full pool, it may replace a die.', { kind: 'newDie', size: 6 }),
  dieUpgrade: favour('dieUpgrade', 'The luthier', 'Upgrade a die of your choice.', { kind: 'dieUpgrade' }),
  claque: favour('claque', 'Friends in the stalls', 'A Claque in a Sleeve.', { kind: 'claque' }),
  freeCharm: favour('freeCharm', 'A patron’s credit', 'Next shop: one Charm is free.', { kind: 'freeCharm' }),
  freeRefresh: favour('freeRefresh', 'The props master', 'Next shop: refreshes are free.', { kind: 'freeRefresh' }),
  juryRedraw: favour('juryRedraw', 'A word with the Jury', 'Redraw the upcoming Jury rule (never the Academy).', { kind: 'juryRedraw' }, { needsJury: true }),
  encore: favour('encore', 'An encore of favour', 'The next Favour is doubled.', { kind: 'encore' }),
};

// Draws the Favour a regular round shows, at random and not among those the cycle showed already.
export function drawFavour(
  seen: readonly FavourIdentifier[],
  cycle: Cycle,
  generator: Generator,
): { favour: FavourIdentifier; generator: Generator } {
  const possible = Object.values(favourCatalogue).filter((candidate) => candidate.needsJury === undefined || cycle.jury === 'jury');
  const unseen = possible.filter((candidate) => !seen.includes(candidate.id));
  // A cycle has five regular rounds, fewer than the Favours there are, so this only guards a catalogue that shrinks.
  const drawable = unseen.length > 0 ? unseen : possible;
  const draw = drawFraction(generator);
  const drawn = drawable[Math.floor(draw.fraction * drawable.length)];
  if (drawn === undefined) throw new Error('The Favour catalogue is empty.');
  return { favour: drawn.id, generator: draw.generator };
}
