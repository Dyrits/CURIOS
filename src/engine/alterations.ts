// The Alterations: single-use items that reshape the showing faces of chosen dice.

import { HIGHEST_VALUE, LOWEST_VALUE, changeShowingFace, showingValue } from './dice';
import type { Curio } from './state';
import { withTrait, type FaceTraitIdentifier } from './traits';

export type AlterationIdentifier =
  | 'gilder'
  | 'glazier'
  | 'azure'
  | 'ember'
  | 'wildcard'
  | 'anvil'
  | 'emboss'
  | 'file'
  | 'transfer'
  | 'etcher'
  | 'awning';

interface AlterationRule {
  // How many dice it is used on.
  readonly dice: { readonly min: number; readonly max: number };
  // The chosen dice, in the order they were chosen, after the Alteration.
  readonly change: (dice: readonly Curio[]) => readonly Curio[];
}

// Gives a trait to the showing face of up to `most` dice.
const grants = (trait: FaceTraitIdentifier, most: number): AlterationRule => ({
  dice: { min: 1, max: most },
  change: (dice) => dice.map((die) => changeShowingFace(die, (face) => ({ ...face, traits: withTrait(face.traits, trait) }))),
});

// Moves the showing face of up to 2 dice by a step, never outside the values a face may hold.
const shifts = (step: 1 | -1): AlterationRule => ({
  dice: { min: 1, max: 2 },
  change: (dice) =>
    dice.map((die) =>
      changeShowingFace(die, (face) => ({ ...face, value: Math.min(HIGHEST_VALUE, Math.max(LOWEST_VALUE, face.value + step)) })),
    ),
});

export const ALTERATIONS: Readonly<Record<AlterationIdentifier, AlterationRule>> = {
  gilder: grants('gilded', 2),
  glazier: grants('glass', 1),
  azure: grants('bright', 2),
  ember: grants('fervent', 2),
  wildcard: grants('wild', 1),
  anvil: grants('steel', 1),
  emboss: shifts(1),
  file: shifts(-1),
  // The first die's showing face takes the value the second die shows.
  transfer: {
    dice: { min: 2, max: 2 },
    change: ([first, second]) =>
      first === undefined || second === undefined
        ? []
        : [changeShowingFace(first, (face) => ({ ...face, value: showingValue(second) })), second],
  },
  etcher: grants('etched', 1),
  awning: grants('sheltering', 1),
};

// Every Alteration, in catalogue order: the pool Favours and Wishes draw from, in which the Claque never is.
export const ALTERATION_IDS = Object.keys(ALTERATIONS) as readonly AlterationIdentifier[];

// How many dice an Alteration is used on, at least and at most.
export const alterationDice = (id: AlterationIdentifier): { readonly min: number; readonly max: number } => ALTERATIONS[id].dice;
