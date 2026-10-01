// The names line-ups carry, for the log and for Charms.

import type { ActKind } from "./tuning";

export const ACT_NAMES: Readonly<Record<ActKind, string>> = {
  highDie: "High die",
  pair: "Pair",
  threeOfAKind: "Three of a kind",
  fourOfAKind: "Four of a kind",
  fiveOfAKind: "Five of a kind",
  sixOfAKind: "Six of a kind",
  sevenOfAKind: "Seven of a kind",
  eightOfAKind: "Eight of a kind",
  straightOf4: "Straight of 4",
  straightOf5: "Straight of 5",
  straightOf6: "Straight of 6",
  straightOf7: "Straight of 7",
  straightOf8: "Straight of 8",
};

// Common sets carry invented names, keyed by their acts in alphabetical order.
const COMMON_NAMES: Readonly<Record<string, string>> = {
  "pair+pair": "Two pair",
  "pair+threeOfAKind": "Full house",
  "threeOfAKind+threeOfAKind": "Two triples",
  "pair+pair+pair": "Three pairs",
  "pair+pair+pair+pair": "Four pairs",
  "fourOfAKind+pair": "Four and a Pair",
  "pair+straightOf4": "Straight with a Pair",
  "pair+straightOf5": "Long straight with a Pair",
};

// A High die is named after the rest of the line-up; other sets without an invented name are named after their acts.
export function lineUpName(acts: readonly ActKind[]): string {
  const rest = acts.filter((act) => act !== "highDie");
  if (rest.length === 0) return acts.length === 0 ? "" : ACT_NAMES.highDie;
  if (rest.length < acts.length) return `${lineUpName(rest)} and ${ACT_NAMES.highDie}`;
  const invented = COMMON_NAMES[[...acts].sort().join("+")];
  return invented ?? acts.map((act) => ACT_NAMES[act]).join(" and ");
}
