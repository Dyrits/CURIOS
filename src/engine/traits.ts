// Traits: what a face or a die can carry, how many, and the effects they name.

import { showingFace } from './dice';
import type { Curio, DieIdentifier, Encounter, Face } from './state';

// A property attached to one physical face of a die.
export type FaceTraitIdentifier = 'gilded' | 'glass' | 'bright' | 'fervent' | 'wild' | 'steel' | 'etched' | 'sheltering';

// A property attached to an entire die.
export type DieTraitIdentifier = 'eager' | 'frugal' | 'tempered' | 'weathered' | 'metronome';

export type TraitIdentifier = FaceTraitIdentifier | DieTraitIdentifier;

// A face and a die each carry at most two traits.
const MAX_TRAITS = 2;

// The traits after gaining one: a trait already carried stays as it is, and a third pushes out the oldest.
export function withTrait<T extends TraitIdentifier>(traits: readonly T[], trait: T): readonly T[] {
  if (traits.includes(trait)) return traits;
  return [...traits, trait].slice(-MAX_TRAITS);
}

// What a trait did to the turn, in the count the cascade tells.
export type TraitEffectValue =
  | { readonly applause: number }
  | { readonly encore: number }
  | { readonly encoreTimes: number }
  | { readonly eclatTimes: number }
  | { readonly streak: number }
  | { readonly bouquets: number }
  | { readonly parasols: number };

export interface TraitEffect {
  readonly trait: TraitIdentifier;
  readonly die: DieIdentifier;
  // The position among the line-up's acts of the act the effect builds, when it builds one.
  readonly act?: number;
  readonly effect: TraitEffectValue;
}

// A rule silences some face values for the encounter, and a muted face adds nothing and is never Wild.
export const isMuted = (encounter: Encounter, face: Face): boolean => encounter.mutedValues?.includes(face.value) ?? false;

export const carriesDieTrait = (die: Curio, trait: DieTraitIdentifier): boolean => die.traits.includes(trait);

// The face traits of the face a die shows, which are the only ones in play; a muted face has none.
// The Blank disables face traits for the whole encounter.
export function activeFaceTraits(encounter: Encounter, die: Curio): readonly FaceTraitIdentifier[] {
  const face = showingFace(die);
  return encounter.rule === 'blank' || isMuted(encounter, face) ? [] : face.traits;
}

export const isWild = (encounter: Encounter, die: Curio): boolean => activeFaceTraits(encounter, die).includes('wild');
