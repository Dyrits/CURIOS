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
  // The goal curve's anchor points, one every 17/7 rounds, before the kind multiplier and the goal scale.
  readonly ante: readonly number[];
  readonly scale: number;
  readonly kindMultiplier: Readonly<Record<EncounterKind, number>>;
}

export interface Tuning {
  readonly turns: number;
  readonly rerolls: number;
  readonly goal: GoalTuning;
  readonly acts: Readonly<Record<ActKind, ActValues>>;
  // The most dice the pool holds.
  readonly poolLimit: number;
  // What Momentum pays when there is no die to upgrade or revive.
  readonly momentumBouquets: number;
}

// One rule makes the act table: Encore equals the number of dice, and Applause doubles with each die.
const act = (applause: number, encore: number): ActValues => ({ applause, encore });

export function defaultTuning(): Tuning {
  return {
    turns: 6,
    rerolls: 6,
    poolLimit: 8,
    momentumBouquets: 4,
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
    goal: {
      ante: [200, 550, 1400, 3500, 7500, 14000, 24000, 36000],
      scale: 3,
      kindMultiplier: { matinee: 1, soiree: 1.5, gala: 2, jury: 2.5, academy: 3.75 },
    },
  };
}
