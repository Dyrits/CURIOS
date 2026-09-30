// The tuning table: every balance number the rules read, passed at run start. Defaults equal V11's.

import type { RequestType } from './request';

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

// The shop's prices, refreshes and draws.
export interface ShopTuning {
  // Base prices are multiplied by this, then snapped to the nearest price step, ties up.
  readonly priceScale: number;
  readonly priceSteps: readonly number[];
  // A refresh costs this plus a step for each refresh already made in the same shop.
  readonly refreshBase: number;
  readonly refreshStep: number;
  // The base prices of a Patronage, an Alteration and an act level.
  readonly patronagePrice: number;
  readonly alterationPrice: number;
  readonly levelPrice: number;
  // How many acts an act level offers to choose from.
  readonly levelOptions: number;
  // The weights of Common, Uncommon and Rare Charms in a draw.
  readonly rarityWeights: readonly [number, number, number];
  // What Skipping the shop can pay at most with "A savings book".
  readonly savingsBookCap: number;
}

// What the Jury rules change.
export interface JuryTuning {
  // The Weight silences faces up to this value.
  readonly weightUpTo: number;
  // The Miser leaves this many rerolls at most.
  readonly miserRerolls: number;
  // The Needle leaves this many turns.
  readonly needleTurns: number;
  // The Wall multiplies the goal by this.
  readonly wallGoal: number;
  // The Flint multiplies the base Applause and Encore by this, rounding up.
  readonly flintBase: number;
  // The Academy multiplies the rerolls by this, rounding down.
  readonly academyRerolls: number;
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
  readonly shop: ShopTuning;
  readonly jury: JuryTuning;
  readonly goal: GoalTuning;
  readonly acts: Readonly<Record<ActKind, ActValues>>;
  // How many scorings of an act earn it a Mastery star, up to three stars.
  readonly starEvery: Readonly<Record<ActKind, number>>;
  // The Encore an act gains for each preceding consecutive turn it scored.
  readonly streakEncore: number;
  // The most dice the pool holds.
  readonly poolLimit: number;
  // The Charm slots a run starts with, each holding one stack.
  readonly charmSlots: number;
  // What one step of additive Éclat is worth: Charms that add Éclat multiply their bonus by it.
  readonly eclatScale: number;
  // What Momentum pays when there is no die to upgrade or revive.
  readonly momentumBouquets: number;
  // What a Bow pays for each turn left when it ends the encounter.
  readonly bowPerTurn: number;
  // What an Ovation pays when its bouquets are chosen.
  readonly ovationBouquets: number;
  readonly requests: RequestTuning;
  readonly traits: TraitTuning;
}

// One weight for each of General, Qualified and Exact requests.
export type DepthWeights = readonly [number, number, number];

export interface RequestTuning {
  // How many requests of each type an encounter of each kind draws; they make its six turns.
  readonly mix: Readonly<Record<EncounterKind, Readonly<Record<RequestType, number>>>>;
  // The share of General, Qualified and Exact requests in each of the three cycles, before the encounter's lean.
  readonly depthMix: readonly [DepthWeights, DepthWeights, DepthWeights];
  // What each kind of encounter multiplies the depth weights by: a Matinée leans General, a Gala Exact.
  readonly lean: Readonly<Record<EncounterKind, DepthWeights>>;
  // The chance that a request from the second cycle on is compound rather than a single need.
  readonly compoundShare: number;
  // The rerolls a fulfilled request pays when its bonus is rerolls.
  readonly bonusRerolls: { readonly wish: number; readonly other: number };
  // The size of each Scandal's placeholder effect.
  readonly scandals: {
    readonly grumbleRerolls: number;
    readonly whispersEclat: number;
    readonly withdrawnBouquets: number;
    // The goal is multiplied by this and rounded to the nearest ten.
    readonly criticsGoal: number;
  };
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
    jury: { weightUpTo: 2, miserRerolls: 1, needleTurns: 3, wallGoal: 2, flintBase: 0.5, academyRerolls: 0.5 },
    shop: {
      priceScale: 2,
      priceSteps: [4, 6, 8, 10, 12, 18, 24, 30, 36],
      refreshBase: 2,
      refreshStep: 1,
      patronagePrice: 12,
      alterationPrice: 3,
      levelPrice: 4,
      levelOptions: 3,
      rarityWeights: [62, 30, 8],
      savingsBookCap: 20,
    },
    poolLimit: 8,
    charmSlots: 6,
    eclatScale: 1,
    momentumBouquets: 4,
    bowPerTurn: 2,
    ovationBouquets: 6,
    requests: {
      mix: {
        matinee: { wish: 2, heckle: 2, snub: 2, scandal: 0 },
        soiree: { wish: 1, heckle: 2, snub: 2, scandal: 1 },
        gala: { wish: 0, heckle: 2, snub: 2, scandal: 2 },
        jury: { wish: 0, heckle: 2, snub: 2, scandal: 2 },
        academy: { wish: 0, heckle: 2, snub: 2, scandal: 2 },
      },
      depthMix: [
        [0.75, 0.25, 0],
        [0.2, 0.6, 0.2],
        [0, 0.3, 0.7],
      ],
      lean: {
        matinee: [1.5, 1, 0.5],
        soiree: [1, 1, 1],
        gala: [0.5, 1, 1.5],
        jury: [0.5, 1, 1.5],
        academy: [0.3, 1, 1.7],
      },
      compoundShare: 0.3,
      bonusRerolls: { wish: 2, other: 1 },
      scandals: { grumbleRerolls: 2, whispersEclat: 0.5, withdrawnBouquets: 3, criticsGoal: 1.1 },
    },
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
    starEvery: {
      highDie: 16,
      pair: 14,
      threeOfAKind: 12,
      fourOfAKind: 10,
      fiveOfAKind: 8,
      sixOfAKind: 6,
      sevenOfAKind: 4,
      eightOfAKind: 2,
      straightOf4: 12,
      straightOf5: 10,
      straightOf6: 8,
      straightOf7: 6,
      straightOf8: 4,
    },
    streakEncore: 2,
    goal: {
      ante: [200, 550, 1400, 3500, 7500, 14000, 24000, 36000],
      scale: 3,
      kindMultiplier: { matinee: 1, soiree: 1.5, gala: 2, jury: 2.5, academy: 3.75 },
    },
  };
}
