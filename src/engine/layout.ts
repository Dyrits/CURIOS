// The layout of a run: eighteen rounds in three cycles of six, each cycle closing on a Jury.

export const ROUNDS = 18;
export const CYCLE_LENGTH = 6;
// The round that closes the first cycle.
export const FIRST_JURY_ROUND = CYCLE_LENGTH;
// The cycle a round belongs to, counted from 1, and the round that closes it.
export const cycleNumberOf = (round: number): number => Math.ceil(round / CYCLE_LENGTH);
export const juryRoundOf = (round: number): number => cycleNumberOf(round) * CYCLE_LENGTH;
