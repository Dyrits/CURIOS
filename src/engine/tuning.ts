// The tuning table: every balance number the rules read, passed at run start. Defaults equal V11's.

export type EncounterKind = 'matinee' | 'soiree' | 'gala' | 'jury' | 'academy';

export type ActKind =
  | 'highDie'
  | 'pair'
  | 'threeOfAKind'
  | 'fourOfAKind'
  | 'fiveOfAKind'
  | 'sixOfAKind'
  | 'sevenOfAKind'
  | 'eightOfAKind'
  | 'straightOf4'
  | 'straightOf5'
  | 'straightOf6'
  | 'straightOf7'
  | 'straightOf8';

// An act's base Applause and Encore.
export interface ActValues {
  readonly applause: number;
  readonly encore: number;
}

export interface GoalTuning {
  // The goal curve's anchor points, spread evenly over the run's 18 rounds, before the kind multiplier and the goal scale.
  readonly ante: readonly number[];
  readonly scale: number;
  readonly kindMultiplier: Readonly<Record<EncounterKind, number>>;
}

// Skipping the shop from the cleared screen pays `gain` bouquets for every full `per` held, at most `cap`.
export interface SkipShopTuning {
  readonly gain: number;
  readonly per: number;
  readonly cap: number;
}

// What each trait gives, as far as it gives a number.
export interface TraitTuning {
  // Bouquets a Gilded face pays while it scores.
  readonly gilded: number;
  // What a Bright face adds to its act's Applause.
  readonly bright: number;
  // What a Fervent face adds to its act's Encore.
  readonly fervent: number;
  // What a Glass face multiplies its act's Encore by, and the chance it shatters after scoring.
  readonly glass: number;
  readonly glassShatterChance: number;
  // What a Steel face multiplies the Éclat by while it shows without scoring.
  readonly steel: number;
  // Parasols a Sheltering face grants, once per encounter.
  readonly sheltering: number;
  // Bouquets a Frugal die earns on a turn it does not score.
  readonly frugal: number;
  // What a Tempered die adds to Applause per Trick that targeted it, and a Weathered D4 adds outright.
  readonly tempered: number;
  readonly weathered: number;
  // The steps a Metronome die adds to its act's streak.
  readonly metronome: number;
}

export interface Tuning {
  readonly turns: number;
  readonly rerolls: number;
  readonly startingBouquets: number;
  // The bouquets clearing an encounter of each kind pays.
  readonly bounty: Readonly<Record<EncounterKind, number>>;
  // The chance that a regular round offers two of its three encounters instead of all three.
  readonly twoOffersChance: number;
  readonly skipShop: SkipShopTuning;
  readonly goal: GoalTuning;
  readonly acts: Readonly<Record<ActKind, ActValues>>;
  // The Encore an act gains for each preceding consecutive turn it scored.
  readonly streakEncore: number;
  // The most dice the pool holds.
  readonly poolLimit: number;
  // What Momentum pays when there is no die to upgrade or revive.
  readonly momentumBouquets: number;
  readonly traits: TraitTuning;
}

// One rule makes the act table: Encore equals the number of dice, and Applause doubles with each die.
const act = (applause: number, encore: number): ActValues => ({ applause, encore });

export function defaultTuning(): Tuning {
  return {
    turns: 6,
    rerolls: 6,
    startingBouquets: 6,
    bounty: { matinee: 6, soiree: 12, gala: 18, jury: 24, academy: 0 },
    twoOffersChance: 0.35,
    skipShop: { gain: 2, per: 6, cap: 12 },
    poolLimit: 8,
    momentumBouquets: 4,
    traits: {
      gilded: 1,
      bright: 25,
      fervent: 4,
      glass: 2,
      glassShatterChance: 0.25,
      steel: 1.5,
      sheltering: 1,
      frugal: 1,
      tempered: 2,
      weathered: 4,
      metronome: 1,
    },
    acts: {
      highDie: act(6, 1),
      pair: act(12, 2),
      threeOfAKind: act(24, 3),
      fourOfAKind: act(48, 4),
      fiveOfAKind: act(96, 5),
      sixOfAKind: act(192, 6),
      sevenOfAKind: act(384, 7),
      eightOfAKind: act(768, 8),
      straightOf4: act(36, 4),
      straightOf5: act(72, 5),
      straightOf6: act(144, 6),
      straightOf7: act(288, 7),
      straightOf8: act(576, 8),
    },
    streakEncore: 2,
    goal: {
      ante: [200, 550, 1400, 3500, 7500, 14000, 24000, 36000],
      scale: 3,
      kindMultiplier: { matinee: 1, soiree: 1.5, gala: 2, jury: 2.5, academy: 3.75 },
    },
  };
}
